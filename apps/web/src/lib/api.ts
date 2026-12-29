import { SafarnamaApiClient } from '@safarnama/api-client';
import { getPublicEnv } from './env';

export function createBrowserApiClient(): SafarnamaApiClient {
  const env = getPublicEnv();
  return new SafarnamaApiClient({
    baseUrl: env.NEXT_PUBLIC_API_BASE_URL,
  });
}

export function createServerApiClient(): SafarnamaApiClient {
  const base = process.env.INTERNAL_API_URL || 'http://127.0.0.1:4000';
  return new SafarnamaApiClient({
    baseUrl: `${base.replace(/\/$/, '')}/api/v1`,
  });
}
