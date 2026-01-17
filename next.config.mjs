/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  experimental: {
    // 启用 App Router 的服务端组件优化
    serverActions: {
      bodySizeLimit: '5mb',
    },
  },
};

export default nextConfig;
