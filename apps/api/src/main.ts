import { createNestApp } from './app.factory.js';
import { getApiEnv } from './config/env.js';

async function bootstrap() {
  const env = getApiEnv();
  const app = await createNestApp();
  await app.listen(env.API_PORT, '0.0.0.0');
  console.info(`[safarnama-api] Listening on http://0.0.0.0:${env.API_PORT}/api/v1/health`);
  console.info(`[safarnama-api] OpenAPI docs at http://0.0.0.0:${env.API_PORT}/api/docs`);
}

bootstrap().catch((err) => {
  console.error('[safarnama-api] Fatal startup error:', err);
  process.exit(1);
});
