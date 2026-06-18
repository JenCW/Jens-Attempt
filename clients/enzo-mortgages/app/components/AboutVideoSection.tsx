"use client";

import { useState, useEffect } from "react";
import VideoSection from "./VideoSection";
import type { Video } from "../data/videos";

export default function AboutVideoSection() {
  const [videos, setVideos] = useState<Video[]>([]);

  useEffect(() => {
    // Load videos from JSON file
    fetch('/data/videos.json')
      .then(res => res.json())
      .then(data => setVideos(data))
      .catch(err => {
        console.error('Error loading videos:', err);
        setVideos([]);
      });
  }, []);

  if (videos.length === 0) {
    return null;
  }

  return (
    <VideoSection
      videos={videos}
      title="Watch & Learn"
      description="Get to know Enzo and learn about mortgages through our video content."
      maxVideos={1}
      className="bg-zinc-50 border-y border-metallic-gold"
      variant="light"
    />
  );
}
