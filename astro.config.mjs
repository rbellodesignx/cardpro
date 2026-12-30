import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://vuc.cl',
  output: 'server',
  devToolbar: {
    enabled: false,
  },
  adapter: cloudflare(),
});
