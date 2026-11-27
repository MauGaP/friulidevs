import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Magazine. Un archivo Markdown por artículo e idioma:
 *   src/content/magazine/it/<slug>.md  ·  src/content/magazine/en/<slug>.md
 * Dos archivos con el mismo <slug> en idiomas distintos son traducciones uno del otro.
 */
const magazine = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/magazine' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      category: z.string(),
      pubDate: z.coerce.date(),
      cover: image(),
      coverAlt: z.string(),
      lang: z.enum(['it', 'en']),
      draft: z.boolean().default(false),
    }),
});

export const collections = { magazine };
