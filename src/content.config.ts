import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const games = defineCollection({
  loader: file('./src/data/games.json'),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    description: z.string(),
    longDescription: z.string(),
    image: z.string(),
    genre: z.string(),
    platforms: z.array(z.string()),
    status: z.enum(['Disponible', 'En desarrollo']),
    releaseYear: z.number().int(),
    features: z.array(z.string()),
    theme: z.enum(['aqua', 'violet', 'sunset', 'rose']),
  }),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    tag: z.string(),
    excerpt: z.string(),
    game: reference('games').optional(),
    featured: z.boolean().default(false),
  }),
});

export const collections = { games, posts };
