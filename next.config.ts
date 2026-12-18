import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // 매물 목록과 문의 페이지는 첫 화면으로 합쳤다. 예전에 공유된 주소는 첫 화면으로 보낸다(검색 조건 ?deal=… 은 그대로 따라간다).
  async redirects() {
    return [
      { source: "/:locale(ko|en)/listings", destination: "/:locale", permanent: false },
      { source: "/:locale(ko|en)/contact", destination: "/:locale", permanent: false },
    ];
  },
  experimental: {
    // 사진 한 장(최대 10MB)을 server action으로 올리기 위해
    serverActions: { bodySizeLimit: "11mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
