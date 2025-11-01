const NEXT_CONFIG = `
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Enable React 19 features
  reactStrictMode: true,
  
  // Enable experimental features for Next.js 16
  experimental: {
    // Async Request APIs
    dynamicIO: true,
  },
  
  // WebSocket support
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push({
        'better-sqlite3': 'commonjs better-sqlite3',
        'ws': 'commonjs ws',
      });
    }
    return config;
  },
};

export default nextConfig;
`;