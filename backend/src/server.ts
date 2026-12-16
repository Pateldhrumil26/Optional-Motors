import http from 'http';
import app from '@/app';
import { connectDatabase, disconnectDatabase } from '@/config/database';
import { env } from '@/config/env';
import { logger } from '@/config/logger';
import { runSeeders } from '@/seeders/index';

let server: http.Server | undefined;

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();
    await runSeeders();

    server = app.listen(env.PORT, () => {
      logger.info(
        `Optional Motors API listening on http://localhost:${env.PORT}${env.API_PREFIX} (${env.NODE_ENV})`,
      );
    });
  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
};

const shutdown = async (signal: string) => {
  logger.info(`Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  } else {
    await disconnectDatabase();
    process.exit(0);
  }
};

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));

void startServer();
