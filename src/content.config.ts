import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string().optional(),
    archived: z.boolean().default(false),
    lang: z.enum(['en', 'sv']).default('en'),
    /** Last part of the URL. Keeps the WordPress slug for imported posts. */
    wpSlug: z.string(),
    oldUrl: z.string().url().optional(),
  }),
});

export const collections = { posts };
