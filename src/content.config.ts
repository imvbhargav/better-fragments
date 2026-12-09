import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { optionalGlob } from './content-loader';
import { recommendationKinds } from './recommendation-categories';

const coverPath = z.string().regex(/^\/(?![\/\\])[^\\\s]+$/, 'Use a root-relative path to an image in public/').optional();
const hexColor = z.string().regex(/^#(?:[\da-f]{3}|[\da-f]{6})$/i, 'Use a hex color such as "#f7b9ca"');
const accentFields = {
  accentColor: hexColor.optional(),
  accent: z.union([
    hexColor,
    z.enum(['blue', 'violet', 'amber', 'green', 'rose', 'pink'])
      .transform((name) => `var(--${name === 'pink' ? 'rose' : name})`)
  ]).optional()
};

const writings = defineCollection({
  loader: optionalGlob({ pattern: '**/*.{md,mdx}', base: './src/content/writings' }),
  schema: z.object({
    title: z.string(),
    cover: coverPath,
    dek: z.string(),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    readingTime: z.string(),
    series: z.string().optional(),
    seriesSynopsis: z.string().trim().min(1).optional(),
    seriesStatus: z.enum(['ongoing', 'completed']).optional(),
    chapter: z.number().int().positive().optional(),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    pinned: z.boolean().default(false),
    ...accentFields
  })
});

const recommendationUrl = z.url({ protocol: /^https?$/ });

const recommendations = defineCollection({
  loader: optionalGlob({ pattern: '**/*.md', base: './src/content/recommendations' }),
  schema: z.object({
    title: z.string(),
    cover: z.union([coverPath.unwrap(), z.url({ protocol: /^https$/ })]).optional(),
    coverAlt: z.string().optional(),
    creator: z.string().optional(),
    kind: z.enum(recommendationKinds),
    note: z.string().optional(),
    url: recommendationUrl.optional(),
    urlLabel: z.string().trim().min(1).default('Visit source'),
    links: z.array(z.object({
      label: z.string().trim().min(1),
      url: recommendationUrl
    })).default([]),
    trailer: recommendationUrl.optional(),
    added: z.coerce.date(),
    mood: z.array(z.string()).default([]),
    favorite: z.boolean().default(false),
    pinned: z.boolean().default(false),
    ...accentFields
  }).refine(({ url, links }) => url || links.length > 0, {
    message: 'Provide a source URL or at least one labeled link',
    path: ['links']
  })
});

const storyValues = z.record(
  z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/),
  z.union([z.boolean(), z.string()])
);

const interactiveScenes = defineCollection({
  loader: optionalGlob({ pattern: '**/*.{md,mdx}', base: './src/content/interactive' }),
  schema: z.object({
    title: z.string(),
    story: z.object({
      dek: z.string(),
      published: z.coerce.date(),
      cover: coverPath,
      tags: z.array(z.string()).default([]),
      pinned: z.boolean().default(false),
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
