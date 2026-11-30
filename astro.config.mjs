import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { clausewitz } from './src/lib/shiki-clausewitz.ts';

export default defineConfig({
  site: 'https://vb4r.com',
  devToolbar: { enabled: false },
  markdown: {
    shikiConfig: { themes: { light: 'catppuccin-latte', dark: 'catppuccin-mocha' }, langs: [clausewitz] },
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
  },
  integrations: [mdx(), sitemap({
    filter: (page) => {
      const { pathname } = new URL(page);
      return pathname === '/' || pathname.startsWith('/blog/') || pathname.startsWith('/projects/');
    },
  })],
});
