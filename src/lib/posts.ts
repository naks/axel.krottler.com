import { getCollection, type CollectionEntry } from 'astro:content';
import { url } from './url';

export type Post = CollectionEntry<'posts'>;

const byDateDesc = (a: Post, b: Post) => b.data.date.valueOf() - a.data.date.valueOf();

export async function getMain(): Promise<Post[]> {
  return (await getCollection('posts', (p) => !p.data.archived)).sort(byDateDesc);
}

export async function getArchived(): Promise<Post[]> {
  return (await getCollection('posts', (p) => p.data.archived)).sort(byDateDesc);
}

// Post dates are Stockholm wall-clock times without an offset, which Astro reads as UTC.
// Always read them back with UTC getters so the build machine's time zone never matters.

/** Path parts for /YYYY/MM/slug/. */
export function pathParts(post: Post) {
  const d = post.data.date;
  return {
    year: String(d.getUTCFullYear()),
    month: String(d.getUTCMonth() + 1).padStart(2, '0'),
    slug: post.data.wpSlug,
  };
}

export function hrefFor(post: Post): string {
  const { year, month, slug } = pathParts(post);
  return url(`/${year}/${month}/${slug}/`);
}

export const yearOf = (post: Post) => post.data.date.getUTCFullYear();

export function formatDate(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
