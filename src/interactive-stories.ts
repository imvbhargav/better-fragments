import type { CollectionEntry } from 'astro:content';

type Scene = CollectionEntry<'interactiveScenes'>;
export type StoryValues = Record<string, boolean | string>;

export function storyHref(story: string, scene = 'start') {
  const base = `/writings/interactive/${story}/`;
  return scene === 'start' ? base : `${base}${scene}/`;
}

export function interactiveStories(entries: Scene[]) {
  const stories = new Map<string, Map<string, Scene>>();
  for (const entry of entries) {
    const [story, scene] = entry.id.split('/');
    if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(entry.id)) {
      throw new Error(`Interactive scene "${entry.id}" must be in a story folder with a lowercase URL slug.`);
    }
    if ((scene === 'start') !== Boolean(entry.data.story)) {
      throw new Error(`Interactive scene "${entry.id}": story metadata is required on start and belongs there only.`);
    }
    const scenes = stories.get(story) ?? new Map<string, Scene>();
    scenes.set(scene, entry);
    stories.set(story, scenes);
  }

  return Array.from(stories, ([id, scenes]) => {
    const opening = scenes.get('start');
    if (!opening?.data.story) throw new Error(`Interactive story "${id}" is missing its start scene.`);
    for (const entry of scenes.values()) {
      for (const choice of entry.data.choices) {
        if (!scenes.has(choice.to)) {
          throw new Error(`Interactive scene "${entry.id}": choice "${choice.label}" leads to missing scene "${choice.to}".`);
        }
      }
    }
    return { id, opening, metadata: opening.data.story, scenes, href: storyHref(id) };
  });
}
