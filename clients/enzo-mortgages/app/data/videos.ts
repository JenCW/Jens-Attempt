// Video data structure for managing all videos
// This file can be extended to fetch from API or import from JSON

export interface Video {
  id: string;
  title: string;
  description: string;
  filename: string;
  date: string;
  category: string;
  thumbnail?: string;
  featured?: boolean;
}

// Function to load videos from JSON file
export async function getVideos(): Promise<Video[]> {
  try {
    const response = await fetch('/data/videos.json');
    if (!response.ok) {
      console.warn('Failed to load videos.json, returning empty array');
      return [];
    }
    const videos = await response.json();
    return videos as Video[];
  } catch (error) {
    console.error('Error loading videos:', error);
    return [];
  }
}

// For server-side rendering, we can import directly
export async function getVideosSSR(): Promise<Video[]> {
  try {
    // In Next.js, we can read the file directly
    const fs = require('fs');
    const path = require('path');
    const filePath = path.join(process.cwd(), 'public', 'data', 'videos.json');
    const fileContents = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(fileContents) as Video[];
  } catch (error) {
    console.error('Error loading videos SSR:', error);
    return [];
  }
}

// Helper functions
export function getFeaturedVideos(videos: Video[]): Video[] {
  return videos.filter(video => video.featured);
}

export function getVideosByCategory(videos: Video[], category: string): Video[] {
  return videos.filter(video => video.category === category);
}

export function getLatestVideos(videos: Video[], count: number = 3): Video[] {
  return [...videos]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, count);
}
