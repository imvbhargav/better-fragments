import type { CollectionEntry } from 'astro:content';

export function chapterTransition(id: string, part: 'title' | 'cover') {
  return `chapter-${part}-${id.replaceAll('/', '-')}`;
}

export function writingCard({ id, data }: CollectionEntry<'writings'>, seriesCover?: string) {
  const cover = data.cover ?? seriesCover;
  return {
    title: data.title,
    kind: 'Article',
    details: data.readingTime,
    chapter: data.chapter,
    thumbnail: cover,
    largeCover: Boolean(cover),
    titleTransition: chapterTransition(id, 'title'),
    coverTransition: chapterTransition(id, 'cover'),
    href: `/writings/${id}/`,
    date: +(data.updated ?? data.published)
  };
}

export function writingSeries(entries: CollectionEntry<'writings'>[]) {
  const groups = new Map<string, CollectionEntry<'writings'>[]>();
  for (const entry of entries) {
    const title = entry.data.series;
    if (!title) continue;
    const group = groups.get(title) ?? [];
    group.push(entry);
    groups.set(title, group);
  }

  return Array.from(groups, ([title, chapters]) => {
    const slug = title.normalize('NFKC').trim().toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}]+/gu, '-').replace(/^-|-$/g, '');
    const id = encodeURIComponent(slug || title);
    chapters.sort((a, b) => (a.data.chapter ?? Infinity) - (b.data.chapter ?? Infinity) || +a.data.published - +b.data.published);
    return {
      id,
      title,
      href: `/writings/series/${id}/`,
      cover: chapters.find(({ data }) => data.cover)?.data.cover,
      synopsis: chapters.find(({ data }) => data.seriesSynopsis)?.data.seriesSynopsis ?? chapters[0].data.dek,
      chapters,
      status: chapters.find(({ data }) => data.seriesStatus)?.data.seriesStatus ?? 'ongoing',
      pinned: chapters.some(({ data }) => data.pinned),
      updated: Math.max(...chapters.map(({ data }) => +(data.updated ?? data.published)))
    };
  });
}

export const seriesStatusLabel = { ongoing: 'Ongoing', completed: 'Completed' } as const;

export function seriesTransition(id: string, part: 'title' | 'cover') {
  return `series-${part}-${id.replace(/[^a-z0-9-]/gi, '-')}`;
}

export function recommendationTransition(id: string) {
  return `recommendation-title-${id.replaceAll('/', '-')}`;
}
