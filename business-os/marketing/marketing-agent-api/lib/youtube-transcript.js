// YouTube transcript fetcher — uses the `youtube-transcript` npm package.
// Takes a URL (or bare video ID), returns full transcript text.

import { YoutubeTranscript } from 'youtube-transcript/dist/youtube-transcript.esm.js';

function extractVideoId(input) {
  if (!input) return null;
  // Already a bare ID.
  if (/^[A-Za-z0-9_-]{10,12}$/.test(input)) return input;
  try {
    const u = new URL(input);
    if (u.hostname.includes('youtu.be')) {
      return u.pathname.slice(1).split('/')[0] || null;
    }
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname === '/watch') return u.searchParams.get('v');
      const shortsMatch = u.pathname.match(/^\/shorts\/([^/]+)/);
      if (shortsMatch) return shortsMatch[1];
      const embedMatch = u.pathname.match(/^\/embed\/([^/]+)/);
      if (embedMatch) return embedMatch[1];
    }
  } catch {
    return null;
  }
  return null;
}

export async function fetchYoutubeTranscript(urlOrId) {
  const videoId = extractVideoId(urlOrId);
  if (!videoId) throw new Error(`Could not extract a YouTube video ID from: ${urlOrId}`);

  const segments = await YoutubeTranscript.fetchTranscript(videoId);
  if (!segments || segments.length === 0) {
    throw new Error('No transcript available for this video (none uploaded, disabled, or region-locked).');
  }

  const text = segments.map((s) => s.text).join(' ').replace(/\s+/g, ' ').trim();
  return { videoId, text, segmentCount: segments.length };
}
