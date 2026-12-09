import type { CollectionEntry } from 'astro:content';
import { youtubeThumbnail } from './media';
import type { writingSeries } from './story';

export const brandPortrait = '/images/brand-portrait.webp';
export const shareCardDimensions = { width: 1200, height: 700 };

export interface SharePreview {
  title: string;
  description: string;
  label: string;
  credits?: string;
  cover?: string;
  href?: string;
  published?: Date;
  modified?: Date;
  article?: boolean;
}

export const sitePreview: SharePreview = {
  title: 'Between Fragments',
  description: 'An archive of writings and recommendations.',
  label: 'Writings and recommendations'
};

export function shorten(value: string, limit: number) {
  const text = value.replace(/\s+/g, ' ').trim();
  if (text.length <= limit) return text;
  const clipped = text.slice(0, limit - 1);
  const boundary = clipped.lastIndexOf(' ');
  return `${boundary > limit * .7 ? clipped.slice(0, boundary) : clipped}…`;
}

function openingExcerpt(body: string | undefined) {
  return body?.split(/\n\s*\n/).map((paragraph) => paragraph.trim())
    .find((paragraph) => paragraph && !/^(?:#|<|import |export |!\[)/.test(paragraph))
    ?.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '');
}

export function writingPreview({ data, body }: CollectionEntry<'writings'>, seriesCover?: string): SharePreview {
  const label = data.series
    ? [data.series, data.chapter && `Chapter ${data.chapter}`].filter(Boolean).join(' · ')
    : 'Writing';

  return {
    title: data.title,
    description: shorten(data.series ? openingExcerpt(body) || data.dek : data.dek, 160),
    label,
    cover: data.cover ?? seriesCover,
    published: data.published,
    modified: data.updated,
    article: true
  };
}

export function recommendationPreview({ data, body }: CollectionEntry<'recommendations'>): SharePreview {
  const fallback = [data.kind, data.creator, 'Recommended on Between Fragments'].filter(Boolean).join(' · ');
  const { links = [] } = data;
  return {
    title: data.title,
    description: shorten(data.note || openingExcerpt(body) || fallback, 160),
    label: data.kind,
    credits: data.creator,
    cover: data.cover ?? [data.url, ...links.map(({ url }) => url), data.trailer]
      .map(youtubeThumbnail).find(Boolean),
    published: data.added,
    article: true
  };
}

export function seriesPreview(series: ReturnType<typeof writingSeries>[number]): SharePreview {
  return {
    title: series.title,
    description: shorten(series.synopsis || `Read the chapters of ${series.title} on Between Fragments.`, 160),
    label: `Series · ${series.chapters.length} ${series.chapters.length === 1 ? 'chapter' : 'chapters'}`,
    cover: series.cover
  };
}
