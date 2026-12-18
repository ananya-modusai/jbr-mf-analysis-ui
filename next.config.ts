import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: { position: "bottom-right" },
  experimental: {
    // Versions change on purpose, with the whole set tested together, and not because a tool suggested it.
    agentUpgrade: false,
  },
};

export default nextConfig;
