import cors from 'cors';
import express, { type Express } from 'express';
import { loadEnv, type EnvConfig } from './config/env.js';
import { healthRouter } from './routes/health.routes.js';

export function createApp(env: EnvConfig = loadEnv()): Express {
  const app = express();

  app.use(
    cors({
      origin: env.CORS_ORIGIN,
    }),
  );
  app.use(express.json());
  app.use(healthRouter);

  return app;
}
