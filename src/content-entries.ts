import { getCollection, type CollectionEntry } from 'astro:content';

const files = {
  writings: Object.keys(import.meta.glob('./content/writings/**/*.{md,mdx}')),
  interactiveScenes: Object.keys(import.meta.glob('./content/interactive/**/*.{md,mdx}')),
  recommendations: Object.keys(import.meta.glob('./content/recommendations/**/*.md'))
};

type Collection = keyof typeof files;

export function getEntries<C extends Collection>(
  collection: C,
  filter?: (entry: CollectionEntry<C>) => boolean
): Promise<CollectionEntry<C>[]> {
  // Astro warns when an empty glob has no collection record in its content store.
  return files[collection].length ? getCollection(collection, filter) : Promise.resolve([]);
}
