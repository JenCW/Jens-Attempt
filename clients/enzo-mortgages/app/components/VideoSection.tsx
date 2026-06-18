"use client";

import { useState } from "react";
import Image from "next/image";
import { Play, Calendar } from "lucide-react";
import { VideoModal } from "./VideoModal";

interface Video {
  id: string;
  title: string;
  description: string;
  filename: string;
  date: string;
  category: string;
  thumbnail?: string;
}

interface VideoSectionProps {
  videos: Video[];
  title?: string;
  description?: string;
  maxVideos?: number;
  showAll?: boolean;
  className?: string;
  variant?: "dark" | "light";
}

export default function VideoSection({
  videos,
  title = "Featured Videos",
  description,
  maxVideos,
  showAll = false,
  className = "",
  variant = "dark",
}: VideoSectionProps) {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const displayVideos = maxVideos ? videos.slice(0, maxVideos) : videos;

  const handleVideoClick = (video: Video) => {
    setSelectedVideo(video);
    setIsModalOpen(true);
  };

  const getVideoPath = (filename: string) => {
    // Support both /videos/ and /videos/clientvids/ paths
    if (filename.startsWith("/")) {
      return filename;
    }
    
    // Always prefer .mp4 over .MOV for better browser compatibility
    const baseName = filename.replace(/\.[^/.]+$/, "");
    
    // Return mp4 path (IMG_6181.mp4 exists in /videos/)
    return `/videos/${baseName}.mp4`;
  };

  const getThumbnailPath = (video: Video) => {
    if (video.thumbnail) {
      return video.thumbnail;
    }
    // Try to find a matching thumbnail image
    const baseName = video.filename.replace(/\.[^/.]+$/, "");
    return `/images/videos/${baseName}.webp`;
  };

  if (!videos || videos.length === 0) {
    return null;
  }

  return (
    <>
      <section className={`py-16 px-6 ${className}`}>
        <div className="max-w-7xl mx-auto">
          {title && (
            <div className="text-center mb-12">
              <h2 className={`text-3xl md:text-4xl font-bold mb-4 uppercase tracking-wide ${variant === "light" ? "text-zinc-900" : "text-white"}`}>
                {title}
              </h2>
              {description && (
                <p className={`text-lg max-w-2xl mx-auto ${variant === "light" ? "text-zinc-600" : "text-zinc-400"}`}>
                  {description}
                </p>
              )}
            </div>
          )}

          <div className={`grid ${displayVideos.length === 1 ? 'grid-cols-1 max-w-4xl mx-auto' : displayVideos.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'} gap-6`}>
            {displayVideos.map((video) => (
              <div
                key={video.id}
                className={`group relative border border-metallic-gold rounded-xl overflow-hidden hover:shadow-[0_0_30px_rgba(212,175,55,0.3)] transition-all duration-500 cursor-pointer ${variant === "light" ? "bg-white" : "bg-zinc-900"}`}
                onClick={() => handleVideoClick(video)}
              >
                {/* Thumbnail/Poster */}
                <div className="relative aspect-video bg-zinc-800 overflow-hidden">
                  <Image
                    src={getThumbnailPath(video)}
                    alt={video.title}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      // Fallback to a placeholder if thumbnail doesn't exist
                      const target = e.target as HTMLImageElement;
                      target.src = "/images/hero/IMG_6062.webp";
                    }}
                  />
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                  
                  {/* Play Button */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 bg-primary/90 rounded-full flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all duration-300 shadow-lg">
                      <Play className="w-10 h-10 text-white ml-1" fill="currentColor" />
                    </div>
                  </div>

                  {/* Category Badge */}
                  <div className="absolute top-4 left-4">
                    <span className="inline-block px-3 py-1 bg-primary/90 text-white text-xs font-semibold uppercase tracking-wide rounded">
                      {video.category}
                    </span>
                  </div>
                </div>

                {/* Video Info */}
                <div className="p-6">
                  <h3 className={`text-xl font-bold mb-2 group-hover:text-primary transition-colors ${variant === "light" ? "text-zinc-900" : "text-white"}`}>
                    {video.title}
                  </h3>
                  {video.description && (
                    <p className={`text-sm mb-4 line-clamp-2 ${variant === "light" ? "text-zinc-600" : "text-zinc-400"}`}>
                      {video.description}
                    </p>
                  )}
                  <div className={`flex items-center gap-2 text-xs ${variant === "light" ? "text-zinc-500" : "text-zinc-500"}`}>
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(video.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {showAll && videos.length > displayVideos.length && (
            <div className="text-center mt-8">
              <p className={`text-sm ${variant === "light" ? "text-zinc-600" : "text-zinc-400"}`}>
                Showing {displayVideos.length} of {videos.length} videos
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Video Modal */}
      {selectedVideo && (
        <VideoModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedVideo(null);
          }}
          videoSrc={getVideoPath(selectedVideo.filename)}
        />
      )}
    </>
  );
}
