import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      {
        source: "/blog/how-to-invoice-for-services",
        destination: "/blog/how-to-write-invoice-for-services",
        permanent: true, // මේක 301 Redirect එකක් කියන එකයි
      },
    ];
  },
};

export default nextConfig;
