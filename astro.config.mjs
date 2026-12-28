import { defineConfig } from 'astro/config';
import sentry from '@sentry/astro/integration';
import spotlightjs from '@spotlightjs/astro';

export default defineConfig({
  site: 'https://vb4r.com',
  // Enables source annotations in dev: every element carries
  // data-astro-source-file + data-astro-source-loc for DevTools.
  devToolbar: { enabled: true },
  integrations: [sentry(), spotlightjs()],
});
