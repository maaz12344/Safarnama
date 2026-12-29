import { SafarnamaApiClient } from '@safarnama/api-client';
import { getInternalApiUrl, getPublicEnv } from './env';

export function createBrowserApiClient(): SafarnamaApiClient {
  const env = getPublicEnv();
  return new SafarnamaApiClient({
    baseUrl: env.NEXT_PUBLIC_API_BASE_URL,
  });
}

export function createServerApiClient(): SafarnamaApiClient {
  return new SafarnamaApiClient({
    baseUrl: `${getInternalApiUrl()}/api/v1`,
  });
}
