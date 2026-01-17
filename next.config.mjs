/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  // 生产构建时忽略 ESLint 错误
  eslint: {
    ignoreDuringBuilds: true,
  },
  // 生产构建时忽略 TypeScript 错误（可选）
  typescript: {
    ignoreBuildErrors: false,
  },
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
