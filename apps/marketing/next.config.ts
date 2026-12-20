import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@armillary/schema", "@armillary/ui"],
};

export default nextConfig;
