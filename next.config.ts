import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allow optimized local images from the public folder
    unoptimized: false,
    remotePatterns: [],
    // Allow data URLs for camera captures
    dangerouslyAllowSVG: false,
  },
};

export default nextConfig;
