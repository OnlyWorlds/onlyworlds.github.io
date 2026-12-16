import { defineCollection } from 'astro:content';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
  // Starlight's own interface words, where the site changes one (src/content/i18n/en.json: the 404 page's text).
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
};
