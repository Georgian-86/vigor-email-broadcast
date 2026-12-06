import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev-mode route indicator overlaps the sidebar footer in screenshots.
  devIndicators: false,
  // Dev only: e2e specs write screenshots under e2e/; without this each one triggers a recompile,
  // and a request landing mid-recompile intermittently fails ("Unexpected end of JSON input").
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        ...config.watchOptions,
        ignored: ["**/node_modules/**", "**/.git/**", "**/.next/**", "**/e2e/__screenshots__/**", "**/test-results/**"],
      };
    }
    return config;
  },
  // Import sends the file as base64 (about 4/3 of the 3 MB cap) in a server action. Vercel rejects
  // function request bodies over 4.5 MB, so a higher limit here would never be reached.
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
};

export default nextConfig;
