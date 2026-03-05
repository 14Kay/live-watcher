import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    unoptimized: true,
  },
  // Rewrites 配置：将 /api/proxy/* 请求在服务端代理到目标平台 API
  // next dev 和 Vercel 部署时均生效，无 CORS 限制
  async rewrites() {
    return [
      {
        source: "/api/proxy/bilibili/:path*",
        destination: "https://api.live.bilibili.com/:path*",
      },
      {
        source: "/api/proxy/douyu/:path*",
        destination: "https://open.douyucdn.cn/:path*",
      },
      {
        source: "/api/proxy/huya/:path*",
        destination: "https://mp.huya.com/:path*",
      },
      {
        source: "/api/proxy/douyin/:path*",
        destination: "https://live.douyin.com/:path*",
      },
    ]
  },
}

export default nextConfig
