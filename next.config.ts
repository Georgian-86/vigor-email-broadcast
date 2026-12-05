import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev-mode route indicator overlaps the sidebar footer in screenshots.
  devIndicators: false,
  // Import sends the file as base64 (about 4/3 of the 5 MB cap) in a server action.
  experimental: { serverActions: { bodySizeLimit: "8mb" } },
};

export default nextConfig;
