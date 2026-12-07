import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getMain, hrefFor } from '../lib/posts';

export async function GET(context: APIContext) {
  const posts = await getMain();
  return rss({
    title: 'Axel Krottler',
    description: 'How I think about work, structure and getting things done.',
    site: new URL(import.meta.env.BASE_URL, context.site).href,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.summary,
      link: new URL(hrefFor(post), context.site).href,
    })),
  });
}
