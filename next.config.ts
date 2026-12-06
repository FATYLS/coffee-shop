import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The GSAP/Lenis shell is imperative; strict-mode double effects would replay the intro in dev.
  reactStrictMode: false,
};

export default nextConfig;
