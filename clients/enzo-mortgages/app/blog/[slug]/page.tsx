import Link from "next/link";
import Image from "next/image";
import { Calendar, Clock, ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blogPostsRecord } from "../../data/blog-posts";

// Use the centralized blog posts data
const blogPosts = blogPostsRecord;
type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = Object.keys(blogPosts).map((slug) => ({
    slug,
  }));
  
  // Ensure all blog post slugs are generated
  if (slugs.length === 0) {
    console.warn('No blog posts found for static generation');
  }
  
  return slugs;
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts[slug];
  
  if (!post) {
    return {
      title: "Post Not Found",
    };
  }

  return {
    title: `${post.title} | Enzo Maldini Blog`,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = blogPosts[slug];

  if (!post) {
    notFound();
  }

  // Get related posts (same category, excluding current)
  const relatedPosts = Object.entries(blogPosts)
    .filter(([postSlug, p]) => p.category === post.category && postSlug !== slug)
    .slice(0, 3)
    .map(([postSlug, p]) => ({ ...p, slug: postSlug }));

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={post.image}
            alt={post.title}
            fill
            className="object-cover object-top grayscale opacity-40"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/90 to-zinc-950/70" />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/50" />
        </div>
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 py-24">
          <Link 
            href="/blog" 
            className="inline-flex items-center text-[#d4af37]/80 hover:text-[#d4af37] mb-6 text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Blog
          </Link>
          <span className="inline-block px-4 py-1 bg-primary/20 text-primary text-xs font-bold uppercase tracking-wide rounded mb-4">
            {post.category}
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-wide">
            {post.title}
          </h1>
          <div className="flex items-center gap-6 text-zinc-300 text-sm">
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {post.date}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              {post.readTime}
            </span>
          </div>
        </div>
      </section>

      {/* Article Content */}
      <article className="py-16 px-6 bg-zinc-900">
        <div className="max-w-4xl mx-auto">
          <div className="bg-zinc-50 rounded-lg p-8 md:p-12 shadow-lg">
            <div className="prose prose-lg max-w-none">
              {post.content.split('\n\n').map((section, idx) => {
                const trimmed = section.trim();
                if (!trimmed) return null;
                
                // Headings
                if (trimmed.startsWith('## ')) {
                  return (
                    <h2 key={idx} className="text-2xl md:text-3xl font-bold text-zinc-900 uppercase tracking-wide mt-12 mb-6">
                      {trimmed.substring(3)}
                    </h2>
                  );
                }
                if (trimmed.startsWith('### ')) {
                  return (
                    <h3 key={idx} className="text-xl md:text-2xl font-bold text-zinc-900 uppercase tracking-wide mt-8 mb-4">
                      {trimmed.substring(4)}
                    </h3>
                  );
                }
                
                // Lists
                if (trimmed.includes('\n- ') || trimmed.includes('\n* ')) {
                  const lines = trimmed.split('\n');
                  const listItems = lines.filter(line => line.trim().startsWith('- ') || line.trim().startsWith('* '));
                  if (listItems.length > 0) {
                    return (
                      <ul key={idx} className="list-disc list-inside space-y-3 mb-6 text-zinc-700">
                        {listItems.map((item, itemIdx) => {
                          const content = item.replace(/^[-*]\s+/, '');
                          // Handle bold text and links in list items
                          const parts = content.split(/(\*\*.*?\*\*|\[.*?\]\(.*?\))/g);
                          return (
                            <li key={itemIdx} className="leading-relaxed">
                              {parts.map((part, partIdx) => {
                                if (part.startsWith('**') && part.endsWith('**')) {
                                  return <strong key={partIdx} className="text-zinc-900">{part.slice(2, -2)}</strong>;
                                }
                                // Handle markdown links [text](url)
                                const linkMatch = part.match(/\[([^\]]+)\]\(([^)]+)\)/);
                                if (linkMatch) {
                                  return (
                                    <Link key={partIdx} href={linkMatch[2]} className="text-primary hover:text-primary/80 underline font-medium transition-colors">
                                      {linkMatch[1]}
                                    </Link>
                                  );
                                }
                                return <span key={partIdx}>{part}</span>;
                              })}
                            </li>
                          );
                        })}
                      </ul>
                    );
                  }
                }
                
                // Regular paragraphs - handle bold and links
                const linkRegex = /(\[([^\]]+)\]\(([^)]+)\))/g;
                const parts = trimmed.split(/(\*\*.*?\*\*|\[.*?\]\(.*?\))/g);
                return (
                  <p key={idx} className="text-zinc-700 leading-relaxed mb-6">
                    {parts.map((part, partIdx) => {
                      if (part.startsWith('**') && part.endsWith('**')) {
                        return <strong key={partIdx} className="text-zinc-900 font-semibold">{part.slice(2, -2)}</strong>;
                      }
                      // Handle markdown links [text](url)
                      const linkMatch = part.match(/\[([^\]]+)\]\(([^)]+)\)/);
                      if (linkMatch) {
                        return (
                          <Link key={partIdx} href={linkMatch[2]} className="text-primary hover:text-primary/80 underline font-medium transition-colors">
                            {linkMatch[1]}
                          </Link>
                        );
                      }
                      return <span key={partIdx}>{part}</span>;
                    })}
                  </p>
                );
              })}
            </div>
          </div>
        </div>
      </article>

      {/* CTA Section */}
      <section className="py-16 px-6 bg-zinc-950 border-t border-primary/30">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 uppercase tracking-wide">
            Ready to Take the Next Step?
          </h2>
          <p className="text-zinc-400 mb-8 max-w-2xl mx-auto">
            Have questions about mortgages? Our team is here to provide personalized guidance for your unique situation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/apply"
              className="inline-flex items-center justify-center gap-2 px-10 py-4 bg-primary text-black font-semibold rounded hover:bg-primary/90 transition-colors"
            >
              Get My Quote <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center border border-zinc-600 bg-transparent px-10 py-4 font-medium text-white transition-all hover:bg-zinc-800 rounded"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="py-16 px-6 bg-zinc-900 border-t border-primary/30">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-white mb-12 uppercase tracking-wide">
              Related Articles
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {relatedPosts.map((relatedPost) => (
                <Link
                  key={relatedPost.slug}
                  href={`/blog/${relatedPost.slug}`}
                  className="group bg-zinc-50 border border-zinc-200 rounded-lg overflow-hidden hover:border-primary/50 transition-all hover:shadow-lg"
                >
                  <div className="p-6">
                    <span className="inline-block px-3 py-1 bg-zinc-100 text-primary text-xs font-semibold uppercase tracking-wide rounded mb-4">
                      {relatedPost.category}
                    </span>
                    <h3 className="text-xl font-bold text-zinc-900 mb-3 group-hover:text-primary transition-colors">
                      {relatedPost.title}
                    </h3>
                    <p className="text-zinc-600 text-sm mb-4 leading-relaxed line-clamp-3">
                      {relatedPost.excerpt}
                    </p>
                    <span className="inline-flex items-center text-primary text-sm font-medium group-hover:translate-x-2 transition-transform">
                      Read More <ArrowRight className="w-4 h-4 ml-2" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
