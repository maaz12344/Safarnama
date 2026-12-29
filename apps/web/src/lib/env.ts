import { z } from 'zod';

const PublicEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default('Safarnama'),
  NEXT_PUBLIC_API_BASE_URL: z.string().min(1).default('/api/v1'),
  NEXT_PUBLIC_DEFAULT_LOCALE: z.enum(['en', 'hi']).default('en'),
});

export function getPublicEnv() {
  return PublicEnvSchema.parse({
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
    NEXT_PUBLIC_DEFAULT_LOCALE: process.env.NEXT_PUBLIC_DEFAULT_LOCALE,
  });
}

const ServerEnvSchema = PublicEnvSchema.extend({
  INTERNAL_API_URL: z.string().url().default('http://127.0.0.1:4000'),
});

export function getInternalApiUrl(): string {
  const rawInternalUrl = process.env.INTERNAL_API_URL || 'http://127.0.0.1:4000';
  const normalized =
    rawInternalUrl.startsWith('http://') || rawInternalUrl.startsWith('https://')
      ? rawInternalUrl
      : `https://${rawInternalUrl}`;
  return normalized.replace(/\/$/, '');
}

export function getServerEnv() {
  return ServerEnvSchema.parse({
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
    NEXT_PUBLIC_DEFAULT_LOCALE: process.env.NEXT_PUBLIC_DEFAULT_LOCALE,
    INTERNAL_API_URL: getInternalApiUrl(),
  });
}
