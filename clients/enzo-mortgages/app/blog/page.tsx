"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { blogPosts } from "../data/blog-posts";
import VideoSection from "../components/VideoSection";
import type { Video } from "../data/videos";

export default function BlogPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const featuredPost = blogPosts.find(post => post.featured);
  const regularPosts = blogPosts.filter(post => !post.featured);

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

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero Section - Matching Refinance/Non-QM Style */}
      <section className="relative min-h-[80vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/context/IMG_6096.webp"
            alt="Mortgage insights and expert advice"
            fill
            className="object-cover grayscale opacity-40"
            priority 
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/90 to-zinc-950/70" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/50" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-24">
          <p className="text-primary font-semibold mb-4 tracking-widest uppercase text-lg">Mortgage Insights</p>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 uppercase tracking-wide">
            Expert Advice & <span className="gradient-text">Market Updates</span>
          </h1>
          <p className="text-xl md:text-2xl text-zinc-300 max-w-2xl mb-10 leading-relaxed">
            Stay informed with the latest mortgage insights, home buying tips, and real estate trends from Orange County's trusted lending experts.
          </p>
        </div>
      </section>

      {/* Featured: Meet Enzo Section */}
      <section className="relative py-24 px-6 bg-zinc-900 border-t border-primary/30 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/hero/IMG_6062.webp"
            alt="Enzo - Your trusted mortgage loan officer"
            fill
            className="object-cover grayscale opacity-10" 
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-900 via-transparent to-zinc-900" />
        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative h-96 rounded-2xl overflow-hidden border border-zinc-700">
              <Image
                src="/images/hero/IMG_6062.webp"
                alt="Enzo - Your trusted mortgage loan officer in Orange County"
                fill
                className="object-cover object-top"
              />
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
                Meet <span className="text-emerald-300">Enzo</span>
              </h2>
              <p className="text-zinc-300 text-lg leading-relaxed mb-6">
                Get to know your trusted mortgage loan officer. With 2,000+ families served and 500+ five-star reviews, Enzo has built a reputation for transparency, speed, and exceptional results.
              </p>
              <p className="text-zinc-400 leading-relaxed mb-6">
                Based in Orange County, Enzo specializes in helping homebuyers and homeowners navigate the mortgage process with confidence. Whether you're buying your first home, refinancing, or exploring investment properties, you'll work directly with Enzo from start to finish.
              </p>
              <p className="text-zinc-400 leading-relaxed mb-8">
                No call centers. No middlemen. Just honest guidance, clear communication, and results that exceed expectations.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold rounded hover:bg-primary/90 transition-colors"
                >
                  Learn More About Enzo <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-transparent border border-zinc-600 text-white font-semibold rounded hover:bg-zinc-800 transition-colors"
                >
                  Get In Touch
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Post */}
      {featuredPost && (
        <section className="py-16 px-6 bg-zinc-950 border-t border-primary/30">
          <div className="max-w-6xl mx-auto">
            <div className="bg-white border border-zinc-200 p-8 md:p-12 rounded-lg shadow-md">
              <span className="inline-block px-4 py-1 bg-primary text-white text-xs font-bold uppercase tracking-wide rounded mb-4">
                Featured
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 mb-4">
                {featuredPost.title}
              </h2>
              <p className="text-zinc-600 text-lg mb-6 leading-relaxed">
                {featuredPost.excerpt}
              </p>
              <div className="flex items-center gap-6 text-zinc-500 text-sm mb-6">
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {featuredPost.date}
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {featuredPost.readTime}
                </span>
                <span className="text-primary font-semibold">{featuredPost.category}</span>
              </div>
              <Link
                href={`/blog/${featuredPost.slug}`}
                className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white font-semibold rounded hover:bg-primary/90 transition-colors"
              >
                Read Full Article <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Video Section */}
      {videos.length > 0 && (
        <VideoSection
          videos={videos}
          title="Featured Videos"
          description="Watch and learn from Enzo's expert insights on mortgages, home buying, and real estate trends."
          maxVideos={3}
          className="bg-zinc-950 border-y border-metallic-gold"
        />
      )}

      {/* Blog Grid */}
      <section className="py-16 px-6 bg-zinc-900 border-t border-primary/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-12 uppercase tracking-wide">
            Latest Articles
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {regularPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group bg-white border border-zinc-200 rounded-lg overflow-hidden hover:border-primary/50 transition-all hover-card-grow shadow-sm hover:shadow-md"
              >
                <div className="p-6">
                  <span className="inline-block px-3 py-1 bg-zinc-100 text-primary text-xs font-semibold uppercase tracking-wide rounded mb-4">
                    {post.category}
                  </span>
                  <h3 className="text-xl font-bold text-zinc-900 mb-3 group-hover:text-primary transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-zinc-600 text-sm mb-4 leading-relaxed">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center gap-4 text-zinc-500 text-xs mb-4">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {post.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {post.readTime}
                    </span>
                  </div>
                  <span className="inline-flex items-center text-primary text-sm font-medium group-hover:translate-x-2 transition-transform">
                    Read More <ArrowRight className="w-4 h-4 ml-2" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-zinc-950 border-t border-primary/30">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
            Ready to Get Started?
          </h2>
          <p className="text-zinc-400 mb-8 max-w-2xl mx-auto">
            Have questions about mortgages? Our team is here to provide personalized guidance for your unique situation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/apply"
              className="inline-flex items-center justify-center gap-2 px-10 py-4 bg-primary text-black font-semibold rounded hover:bg-primary/90 transition-colors"
              data-testid="button-blog-apply"
            >
              Get My Quote <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/tools/book"
              className="inline-flex items-center justify-center border border-zinc-600 bg-transparent px-10 py-4 font-medium text-white transition-all hover:bg-zinc-800 rounded"
              data-testid="button-blog-book"
            >
              Schedule a Call
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
