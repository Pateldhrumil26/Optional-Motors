import { spawn, type ChildProcess } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';

function isPortOpen(port: number, host = '127.0.0.1'): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    const done = (open: boolean) => {
      socket.destroy();
      resolve(open);
    };
    socket.setTimeout(500);
    socket.once('connect', () => done(true));
    socket.once('timeout', () => done(false));
    socket.once('error', () => done(false));
  });
}

function autoStartBackendPlugin(): Plugin {
  let backendProc: ChildProcess | null = null;

  return {
    name: 'auto-start-backend',
    apply: 'serve',
    async configureServer(server) {
      const alreadyRunning = await isPortOpen(4000);
      if (alreadyRunning || backendProc) return;

      const backendDir = path.resolve(__dirname, '../backend');
      console.log('[vite] Backend not detected on port 4000 — starting backend dev server...');
      backendProc = spawn('npm', ['run', 'dev'], {
        cwd: backendDir,
        shell: true,
        stdio: 'inherit',
      });

      const stopBackend = () => {
        if (backendProc && !backendProc.killed) {
          backendProc.kill();
          backendProc = null;
        }
      };

      server.httpServer?.once('close', stopBackend);
      process.once('exit', stopBackend);
    },
  };
}

export default defineConfig({
  plugins: [tsconfigPaths(), tailwindcss(), viteReact(), autoStartBackendPlugin()],
  server: {
    host: true,
    port: 5174,
    proxy: {
      '/api/v1': {
        target: 'http://127.0.0.1:4000',
        changeOrigin: true,
        configure(proxy) {
          proxy.on('error', (_err, _req, res) => {
            if ('writeHead' in res && !res.headersSent) {
              res.writeHead(503, { 'Content-Type': 'application/json' });
              res.end(
                JSON.stringify({
                  success: false,
                  message: 'Service is starting up. Please try again in a moment.',
                }),
              );
            }
          });
        },
      },
    },
  },
});
