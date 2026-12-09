const youtubeHosts = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com']);

function youtubeVideoId(source?: string): string | undefined {
  if (!source) return;
  const url = new URL(source);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return;

  const [, path, segment] = url.pathname.split('/');
  let video: string | null | undefined;
  if (url.hostname === 'youtu.be') {
    video = path;
  } else if (youtubeHosts.has(url.hostname)) {
    if (path === 'watch') video = url.searchParams.get('v');
    else if (path === 'shorts' || path === 'live' || path === 'embed') video = segment;
  }

  if (video && /^[\w-]{11}$/.test(video)) {
    return video;
  }
}

export function youtubeEmbed(source?: string) {
  const video = youtubeVideoId(source);
  return video ? `https://www.youtube-nocookie.com/embed/${video}` : undefined;
}

export function youtubeThumbnail(source?: string) {
  const video = youtubeVideoId(source);
  return video ? `https://i.ytimg.com/vi/${video}/hqdefault.jpg` : undefined;
}
