import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["@electric-sql/pglite", "sharp"],
  async redirects() {
    return [{ source: "/polls", destination: "/submit", permanent: false }];
  },
};

export default nextConfig;
