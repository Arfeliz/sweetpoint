import { pathToFileURL } from 'node:url';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';

export function startServer(): void {
  const env = loadEnv();
  const app = createApp(env);

  app.listen(env.PORT, () => {
    console.log(`sweetpoint-backend listening on http://localhost:${env.PORT}`);
  });
}

const entryArg = process.argv[1];
if (entryArg !== undefined && import.meta.url === pathToFileURL(entryArg).href) {
  startServer();
}
