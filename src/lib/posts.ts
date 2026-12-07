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

/** Path parts for /YYYY/MM/slug/, using the post's local date. */
export function pathParts(post: Post) {
  const d = post.data.date;
  return {
    year: String(d.getFullYear()),
    month: String(d.getMonth() + 1).padStart(2, '0'),
    slug: post.data.wpSlug,
  };
}

export function hrefFor(post: Post): string {
  const { year, month, slug } = pathParts(post);
  return url(`/${year}/${month}/${slug}/`);
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}
