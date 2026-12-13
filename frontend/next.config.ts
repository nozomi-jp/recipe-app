import type { NextConfig } from "next";

// 裏側（Rails）の住所。開発中は Docker の Rails（パソコンの 3001 番）
const apiUrl = process.env.API_URL ?? "http://localhost:3001";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  // 画面の /api/... への問い合わせを、裏側（Rails）に転送する
  // こうすると、ブラウザから見ると同じ住所なので、別の住所への問い合わせの制限（CORS）を気にしなくてよい
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
