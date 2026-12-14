import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // let the dev server's scripts and hot reload load on my phone over tailscale
  allowedDevOrigins: ["100.89.210.38", "guyonpc.tadpole-kanyu.ts.net", "guyonpc"],
};

export default nextConfig;
