import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { recommendationKinds } from './recommendation-categories';

const coverPath = z.string().regex(/^\/(?![\/\\])[^\\\s]+$/, 'Use a root-relative path to an image in public/').optional();

const writings = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writings' }),
  schema: z.object({
    title: z.string(),
    cover: coverPath,
    dek: z.string(),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    readingTime: z.string(),
    series: z.string().optional(),
    seriesStatus: z.enum(['ongoing', 'completed']).optional(),
    chapter: z.number().int().positive().optional(),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    accent: z.enum(['blue', 'violet', 'amber', 'green']).default('blue')
  })
});

const recommendations = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/recommendations' }),
  schema: z.object({
    title: z.string(),
    cover: z.union([coverPath.unwrap(), z.url({ protocol: /^https$/ })]).optional(),
    coverAlt: z.string().optional(),
    creator: z.string().optional(),
    kind: z.enum(recommendationKinds),
    note: z.string().optional(),
    url: z.url(),
    trailer: z.url().optional(),
    added: z.coerce.date(),
    mood: z.array(z.string()).default([]),
    favorite: z.boolean().default(false),
    accent: z.enum(['blue', 'violet', 'amber', 'green', 'rose']).default('blue')
  })
});

const storyValues = z.record(
  z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/),
  z.union([z.boolean(), z.string()])
);

const interactiveScenes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/interactive' }),
  schema: z.object({
    title: z.string(),
    story: z.object({
      dek: z.string(),
      published: z.coerce.date(),
      cover: coverPath,
      tags: z.array(z.string()).default([]),
      initial: storyValues.default({})
    }).optional(),
    choices: z.array(z.object({
      label: z.string().min(1),
      to: z.string(),
      when: storyValues.optional(),
      set: storyValues.optional()
    })).default([])
  })
});

export const collections = { writings, recommendations, interactiveScenes };
