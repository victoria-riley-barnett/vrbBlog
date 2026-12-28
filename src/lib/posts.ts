import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export function postSlug(post: Post) {
  return post.id.replace(/\.mdx?$/, '');
}

export function postDate(post: Post) {
  return new Date(post.data.date);
}

export function postTitle(post: Post) {
  return post.data.title;
}

export function toDate(value: string | Date) {
  return new Date(value);
}

export function formatDate(value: string | Date) {
  return toDate(value).toISOString().slice(0, 10);
}

export function slugify(text: string) {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function postTags(post: Post) {
  return (post.data.tags ?? []).map((tag) => ({ name: tag, slug: slugify(tag) }));
}

export async function getPosts() {
  const posts = await getCollection('posts');
  const slugs = new Set<string>();
  for (const post of posts) {
    const slug = postSlug(post);
    if (slugs.has(slug)) throw new Error(`Duplicate post slug: ${slug}`);
    slugs.add(slug);
    if (!post.data.title) throw new Error(`Post ${slug} needs a title.`);
    if (Number.isNaN(postDate(post).valueOf())) throw new Error(`Invalid date for post: ${slug}`);
  }
  return posts.sort(
    (a, b) => postDate(b).valueOf() - postDate(a).valueOf() || postSlug(a).localeCompare(postSlug(b))
  );
}
