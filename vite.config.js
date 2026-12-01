import { defineConfig } from 'vite';
import { publicAssetBase } from './tools/public-asset-base.mjs';

export default defineConfig({
  base: process.env.PUBLIC_BASE_PATH || '/',
  plugins: [publicAssetBase()],
});
