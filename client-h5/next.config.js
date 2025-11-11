/** @type {import('next').NextConfig} */
const nextConfig = {
  // 启用严格模式
  reactStrictMode: true,
  
  // 优化包导入
  experimental: {
    optimizePackageImports: ['@arco-design/web-react'],
  },
  
  // 图片优化配置
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  
  // 环境变量
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
  },
  
  // 输出配置（用于Docker部署）
  output: 'standalone',
  
  // Webpack配置
  webpack: (config) => {
    // 添加自定义配置
    return config;
  },
};

module.exports = nextConfig;
