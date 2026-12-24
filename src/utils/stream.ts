import { StreamKind } from '../types/tv';

export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractYouTubeEmbedUrl(raw: string): string | null {
  if (!isSafeHttpUrl(raw)) return null;
  try {
    const parsed = new URL(raw.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host !== 'youtube.com' && host !== 'm.youtube.com' && host !== 'youtu.be' && host !== 'youtube-nocookie.com') {
      return null;
    }

    let videoId: string | null = null;
    const listId = parsed.searchParams.get('list');

    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] ?? null;
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] ?? null;
    } else if (parsed.pathname.startsWith('/live/')) {
      videoId = parsed.pathname.split('/live/')[1]?.split('/')[0] ?? null;
    } else if (parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0] ?? null;
    } else if (parsed.pathname === '/watch') {
      videoId = parsed.searchParams.get('v');
    }

    if (videoId && /^[A-Za-z0-9_-]{6,20}$/.test(videoId)) {
      const params = new URLSearchParams({
        autoplay: '1',
        rel: '0',
        modestbranding: '1',
        playsinline: '1',
        hl: 'tr',
      });
      if (listId && /^[A-Za-z0-9_-]{6,64}$/.test(listId)) {
        params.set('list', listId);
      }
      return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
    }

    if (listId && /^[A-Za-z0-9_-]{6,64}$/.test(listId)) {
      const params = new URLSearchParams({
        listType: 'playlist',
        list: listId,
        autoplay: '1',
        rel: '0',
        modestbranding: '1',
        hl: 'tr',
      });
      return `https://www.youtube-nocookie.com/embed/videoseries?${params.toString()}`;
    }

    return null;
  } catch {
    return null;
  }
}

export function detectStreamType(url: string): StreamKind {
  const trimmed = url.trim().toLowerCase();
  if (extractYouTubeEmbedUrl(url)) {
    return 'youtube';
  }
  if (trimmed.includes('.m3u8') || trimmed.includes('m3u')) {
    return 'hls';
  }
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(trimmed)) {
    return 'video';
  }
  return 'hls';
}

export function getStreamTypeLabel(type: StreamKind): string {
  switch (type) {
    case 'youtube':
      return 'YouTube';
    case 'video':
      return 'Video';
    case 'hls':
    default:
      return 'Canlı Yayın';
  }
}

export function makeShortName(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return 'TV';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0] ?? ''}${words[1][0] ?? ''}`.toLocaleUpperCase('tr-TR');
  }
  return cleaned.slice(0, 2).toLocaleUpperCase('tr-TR');
}
