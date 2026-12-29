import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://cardpro.rbellodesign.workers.dev',
  output: 'server',
  devToolbar: {
    enabled: false,
  },
  adapter: cloudflare(),
});
