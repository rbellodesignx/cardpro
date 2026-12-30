import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://vuc.cl',
  output: 'server',
  devToolbar: {
    enabled: false,
  },
  adapter: cloudflare(),
  vite: {
    define: {
      __BUILD_ADMIN_PASSWORD__: JSON.stringify(process.env.ADMIN_PASSWORD ?? ''),
      __BUILD_SESSION_SECRET__: JSON.stringify(process.env.SESSION_SECRET ?? ''),
    },
  },
});
