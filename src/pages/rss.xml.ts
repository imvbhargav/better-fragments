import { getCollection } from 'astro:content';
import { interactiveStories } from '../interactive-stories';

export async function GET({ site }: { site: URL }) {
  const writings = (await getCollection('writings')).map(({ id, data }) => ({
    ...data,
    href: `/writings/${id}/`
  }));
  const stories = interactiveStories(await getCollection('interactiveScenes')).map(({ opening, metadata, href }) => ({
    ...metadata,
    title: opening.data.title,
    href
  }));
  const posts = [...writings, ...stories].sort((a, b) => +b.published - +a.published);
  const escape = (value: string) => value.replace(/[<>&'"]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[c]!));
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Between Fragments</title><description>An archive of writings and recommendations.</description><link>${site}</link>${posts.map(post => {
    const url = escape(new URL(post.href, site).href);
    return `<item><title>${escape(post.title)}</title><description>${escape(post.dek)}</description><link>${url}</link><guid>${url}</guid><pubDate>${post.published.toUTCString()}</pubDate></item>`;
  }).join('')}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml' } });
}
