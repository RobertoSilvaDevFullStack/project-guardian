import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@guardian/types'],
};

export default nextConfig;
