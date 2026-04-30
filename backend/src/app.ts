import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { router } from './routes';
import { errorHandler, notFound } from './middleware/error';
import { env } from './config/env';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());

  app.get('/health', (_request, response) => {
    response.json({ ok: true });
  });

  app.use('/api', router);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
