import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  redirects: async () => [
    { source: "/contact", destination: "/#contact", permanent: true },
    { source: "/projects/zephyr-kubescape", destination: "/#open-source", permanent: true },
  ],
};

export default nextConfig;
