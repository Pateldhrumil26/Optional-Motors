import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';

import { env } from '@/config/env';
import routes from '@/routes/index';
import {
  errorConverter,
  errorHandler,
} from '@/shared/middleware/error.middleware';
import { notFoundHandler } from '@/shared/middleware/validate.middleware';
import { responseMiddleware } from '@/shared/utils/response';

const app = express();
app.set('etag', false);

const normalizeOrigin = (value: string) => value.trim().replace(/\/+$/, '');
const allowedCorsOrigins = new Set(
  [...env.CORS_ORIGIN, env.FRONTEND_URL]
    .map(normalizeOrigin)
    .filter(Boolean),
);

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        env.NODE_ENV === 'development' ||
        allowedCorsOrigins.has(normalizeOrigin(origin))
      ) {
        callback(null, true);
        return;
      }
      callback(new Error('Origin is not allowed by CORS policy'));
    },
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Accept',
    ],
  }),
);

app.use(helmet());
app.use(compression());

if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined'));
}

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: env.NODE_ENV === 'production' ? 300 : 2000,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

app.use(cookieParser());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ limit: '15mb', extended: true }));

app.use(responseMiddleware);

app.get('/', (_req, res) => {
  res.json({ success: true, message: 'Optional Motors API is running' });
});

app.use(env.API_PREFIX, routes);

app.use(notFoundHandler);
app.use(errorConverter);
app.use(errorHandler);

export default app;
