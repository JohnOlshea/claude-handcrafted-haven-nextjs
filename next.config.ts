import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allows image uploads through Server Actions (default limit is 1MB)
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
};

export default nextConfig;
