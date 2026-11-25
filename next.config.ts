import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  experimental: { cpus: 2 },
  webpack(config) {
    // Phaser's browser bundle avoids compiling its optional Node renderer.
    config.resolve.alias.phaser = 'phaser/dist/phaser.js';
    return config;
  },
};
export default config;
