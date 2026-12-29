import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: ['@safarnama/shared-types', '@safarnama/validation', '@safarnama/api-client'],
  async rewrites() {
    const rawApiUrl = process.env.INTERNAL_API_URL || 'http://127.0.0.1:4000';
    const internalApiUrl =
      rawApiUrl.startsWith('http://') || rawApiUrl.startsWith('https://')
        ? rawApiUrl
        : `https://${rawApiUrl}`;
    return [
      {
        source: '/api/v1/:path*',
        destination: `${internalApiUrl}/api/v1/:path*`,
      },
      {
        source: '/api/docs',
        destination: `${internalApiUrl}/api/docs`,
      },
      {
        source: '/api/docs/:path*',
        destination: `${internalApiUrl}/api/docs/:path*`,
      },
    ];
  },
};

export default nextConfig;
