import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";
const basePath = isGithubPages ? "/donut-house" : "";
const assetPrefix = isGithubPages ? "/donut-house/" : "";

const nextConfig: NextConfig = {
  basePath,
  assetPrefix,
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  turbopack: {},
};

export default nextConfig;
