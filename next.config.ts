import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: "/Users/himanshumaurya/Documents/portfolio_himan",
  },
  // The site is now a single page; old routes jump to their section.
  async redirects() {
    return [
      { source: "/brain", destination: "/#skills", permanent: false },
      { source: "/work", destination: "/#experience", permanent: false },
      { source: "/armory", destination: "/#freelance", permanent: false },
      { source: "/connection", destination: "/#contact", permanent: false },
    ];
  },
};

export default nextConfig;
