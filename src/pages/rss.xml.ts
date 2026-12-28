import type { APIRoute } from 'astro';
import { getPosts, postDate, postSlug, postTitle } from '../lib/posts';

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://vb4r.com');
  const posts = await getPosts();
  const items = posts
    .map((post) => {
      const href = new URL(`/writing/${postSlug(post)}/`, base).toString();
      return [
        '    <item>',
        `      <title>${escape(postTitle(post))}</title>`,
        `      <link>${href}</link>`,
        `      <guid>${href}</guid>`,
        `      <pubDate>${postDate(post).toUTCString()}</pubDate>`,
        post.data.description ? `      <description>${escape(post.data.description)}</description>` : '',
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n');
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '  <channel>',
    '    <title>Victoria Barnett</title>',
    `    <link>${new URL('/', base).toString()}</link>`,
    '    <description>Writing by Victoria Barnett.</description>',
    items,
    '  </channel>',
    '</rss>',
    '',
  ]
    .filter(Boolean)
    .join('\n');
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
