import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://resume-prasanthkr.vercel.app',
  // Public pages are prerendered; admin and API routes opt out with `prerender = false`.
  output: 'static',
  adapter: vercel(),
  integrations: [sitemap({ filter: (page) => !page.includes('/admin') })],
  redirects: { '/admin/cover-letter': '/admin' },
  build: {
    inlineStylesheets: 'auto',
  },
});
