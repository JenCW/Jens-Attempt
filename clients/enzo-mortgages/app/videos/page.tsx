import type { Metadata } from "next";
import Link from "next/link";
import { Play, Calendar, ArrowRight } from "lucide-react";
import { promises as fs } from "fs";
import path from "path";

export const metadata: Metadata = {
  title: "Daily Mortgage Tips & Videos | Enzo Maldini",
  description: "Watch Enzo's daily mortgage tips, market updates, and home buying advice. New videos every day from Orange County's trusted mortgage expert.",
};

interface Video {
  id: string;
  title: string;
  description: string;
  filename: string;
  date: string;
  category: string;
}

async function getVideos(): Promise<Video[]> {
  try {
    const filePath = path.join(process.cwd(), "public", "data", "videos.json");
    const fileContents = await fs.readFile(filePath, "utf8");
    const videos = JSON.parse(fileContents);
    // Sort by date, newest first
    return videos.sort((a: Video, b: Video) => new Date(b.date).getTime() - new Date(a.date).getTime());
  } catch (error) {
    console.error("Error loading videos:", error);
    return [];
  }
}

export default async function VideosPage() {
  const videos = await getVideos();

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero Section */}
      <section className="py-20 px-6 bg-gradient-to-b from-black to-zinc-900">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-primary font-semibold mb-4 tracking-widest uppercase">Daily Videos</p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-wide">
            Mortgage Tips & Market Updates
          </h1>
          <p className="text-xl text-zinc-300 max-w-2xl mx-auto">
            Fresh mortgage advice every day from Enzo. Get the latest market updates, loan tips, and home buying strategies.
          </p>
        </div>
      </section>

      {/* Videos Grid */}
      <section className="py-16 px-6 bg-zinc-900 border-t border-primary/30">
        <div className="max-w-7xl mx-auto">
          {videos.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-zinc-400 text-lg">No videos yet. Check back soon for daily mortgage tips!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {videos.map((video) => (
                <div
                  key={video.id}
                  className="group bg-zinc-800/50 border border-zinc-700 rounded-lg overflow-hidden hover:border-primary/50 transition-all hover-card-grow"
                >
                  {/* Video Player */}
                  <div className="relative aspect-video bg-zinc-800">
                    <video
                      controls
                      className="w-full h-full object-cover"
                      preload="metadata"
                    >
                      <source src={`/videos/clientvids/${video.filename}`} type="video/mp4" />
                      <source src={`/videos/clientvids/${video.filename}`} type="video/quicktime" />
                      Your browser does not support the video tag.
                    </video>
                    <div className="absolute top-3 left-3">
                      <span className="inline-block px-3 py-1 bg-primary text-black text-xs font-semibold uppercase tracking-wide rounded">
                        {video.category}
                      </span>
                    </div>
                  </div>

                  {/* Video Info */}
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-zinc-500 text-xs mb-3">
                      <Calendar className="w-3 h-3" />
                      {new Date(video.date).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-primary transition-colors">
                      {video.title}
                    </h3>
                    <p className="text-zinc-400 text-sm leading-relaxed">
                      {video.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-zinc-950 border-t border-primary/30">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
            Ready to Get Started?
          </h2>
          <p className="text-zinc-400 mb-8 max-w-2xl mx-auto">
            Have questions about mortgages? Let's talk about your specific situation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/apply"
              className="inline-flex items-center justify-center gap-2 px-10 py-4 bg-primary text-black font-semibold rounded hover:bg-primary/90 transition-colors"
            >
              Get My Quote <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/tools/book"
              className="inline-flex items-center justify-center border border-zinc-600 bg-transparent px-10 py-4 font-medium text-white transition-all hover:bg-zinc-800 rounded"
            >
              Schedule a Call
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
