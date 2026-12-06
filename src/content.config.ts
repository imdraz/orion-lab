import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    // Una fecha vacía en el frontmatter (null) se trata como "sin fecha", no como 1970.
    pubDate: z.preprocess((v) => (v == null || v === '' ? undefined : v), z.coerce.date().optional()),
    category: z.enum(['laboratorios', 'investigacion', 'herramientas', 'notas']),
    draft: z.boolean().default(false),
  }),
});

export const collections = { articles };
