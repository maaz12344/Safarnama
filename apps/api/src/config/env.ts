import { z } from 'zod';

const ApiEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  CORS_ORIGIN: z.string().min(1).default('http://localhost:3000'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  DATABASE_URL: z
    .string()
    .url()
    .default('postgresql://postgres:postgres@localhost:5432/safarnama'),
  MAP_PROVIDER: z.enum(['maplibre-osm', 'mapbox', 'none']).default('maplibre-osm'),
  MAP_STYLE_URL: z.string().optional().default(''),
  ROUTING_PROVIDER: z.enum(['osrm', 'openrouteservice', 'mapbox', 'none']).default('none'),
  ROUTING_API_KEY: z.string().optional().default(''),
  STORAGE_PROVIDER: z.enum(['r2', 's3', 'none']).default('r2'),
  STORAGE_BUCKET: z.string().default('safarnama-media'),
  STORAGE_ENDPOINT: z.string().optional().default(''),
  STORAGE_PUBLIC_CDN_URL: z.string().optional().default(''),
  AI_PROVIDER: z.enum(['none', 'gemini', 'openai']).default('none'),
  CMS_API_TOKEN: z.string().optional().default(''),
});

export type ApiEnv = z.infer<typeof ApiEnvSchema>;

let cachedEnv: ApiEnv | null = null;

export function getApiEnv(source: Record<string, string | undefined> = process.env): ApiEnv {
  if (source === process.env && cachedEnv) {
    return cachedEnv;
  }
  const parsed = ApiEnvSchema.parse(source);
  if (source === process.env) {
    cachedEnv = parsed;
  }
  return parsed;
}

export function resetApiEnvCache(): void {
  cachedEnv = null;
}
