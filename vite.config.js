import { defineConfig } from 'vite';
import { publicAssetBase } from './tools/public-asset-base.mjs';
import { omitHostedVideoCopies } from './tools/hosted-video-build.mjs';

export default defineConfig({
  base: process.env.PUBLIC_BASE_PATH || '/',
  plugins: [publicAssetBase(), omitHostedVideoCopies()],
});
