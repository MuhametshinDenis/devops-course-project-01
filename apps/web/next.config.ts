import dotenv from "dotenv";
import type { NextConfig } from "next";
import path from "node:path";

dotenv.config({
  path: path.resolve(process.cwd(), "../../.env"),
});

const nextConfig: NextConfig = {
  async rewrites() {
    const api = process.env.API_URL ?? "http://localhost:8000";

    return ["/auth/:path*", "/me", "/init", "/products/:path*"].map((path) => ({
      source: `/api${path}`,
      destination: `${api.replace(/\/$/, "")}${path}`,
    }));
  },
  output: process.env.NEXT_STANDALONE === "1" ? "standalone" : undefined,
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
};

export default nextConfig;
