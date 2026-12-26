import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Photos are served straight from /public behind the login (the built-in
    // optimizer can't pass the login cookie). They're already resized to ≤1600px.
    unoptimized: true,
  },
  transpilePackages: ["three"],
};

export default nextConfig;
