import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Play, BookOpen, CheckCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Mortgage 101 | First-Time Homebuyer Guide & Educational Resources | Enzo Maldini",
  description: "Learn everything you need to know about mortgages with our comprehensive Mortgage 101 guide. Videos, checklists, and educational resources for first-time homebuyers and experienced buyers alike.",
  keywords: [
    "mortgage 101",
    "first-time homebuyer guide",
    "mortgage education",
    "home buying guide",
    "mortgage basics",
    "how to get a mortgage",
  ],
};

const videoTopics = [
  {
    title: "Understanding Mortgage Types",
    description: "Learn the differences between FHA, VA, conventional, and jumbo loans",
    duration: "5:30",
    thumbnail: "/images/hero/IMG_6054.webp",
  },
  {
    title: "First-Time Buyer Checklist",
    description: "Step-by-step guide for first-time homebuyers",
    duration: "8:15",
    thumbnail: "/images/hero/IMG_6055.webp",
  },
  {
    title: "Credit Score & Mortgages",
    description: "How your credit score affects your mortgage rate",
    duration: "6:45",
    thumbnail: "/images/hero/IMG_6062.webp",
  },
  {
    title: "Down Payment Strategies",
    description: "Creative ways to save for your down payment",
    duration: "7:20",
    thumbnail: "/images/hero/IMG_6089.webp",
  },
];

const checklistItems = [
  "Get pre-approved before house hunting",
  "Check your credit score and report",
  "Save for down payment and closing costs",
  "Gather required documents (W-2s, tax returns, bank statements)",
  "Research loan programs (FHA, VA, conventional)",
  "Compare rates from multiple lenders",
  "Understand your debt-to-income ratio",
  "Get a home inspection",
  "Review all loan documents carefully",
  "Plan for moving and closing day",
];

export default function Mortgage101Page() {
  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero */}
      <section className="py-24 px-6 bg-gradient-to-b from-zinc-950 to-zinc-900">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/20 border border-primary/30 rounded-full mb-6">
            <BookOpen className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-wide">
            Mortgage <span className="text-primary">101</span>
          </h1>
          <p className="text-xl md:text-2xl text-zinc-300 mb-8 leading-relaxed">
            Everything you need to know about mortgages, from first-time buyer basics to advanced strategies. Education-first content to help you make informed decisions.
          </p>
        </div>
      </section>

      {/* Video Library */}
      <section className="py-16 px-6 bg-zinc-900">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8 text-center uppercase tracking-wide">
            Video Library
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {videoTopics.map((video, i) => (
              <div
                key={i}
                className="bg-zinc-800 border border-zinc-700 rounded-xl overflow-hidden hover:border-primary transition-colors card-interactive"
              >
                <div className="relative aspect-video bg-zinc-900">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 bg-primary/90 rounded-full flex items-center justify-center hover:bg-primary transition-colors cursor-pointer">
                      <Play className="w-8 h-8 text-white ml-1" fill="white" />
                    </div>
                  </div>
                  <div className="absolute bottom-3 right-3 bg-black/70 text-white text-xs px-2 py-1 rounded">
                    {video.duration}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-2">{video.title}</h3>
                  <p className="text-zinc-400">{video.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* First-Time Buyer Checklist */}
      <section className="py-16 px-6 bg-zinc-950">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8 text-center uppercase tracking-wide">
            First-Time Homebuyer Checklist
          </h2>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8">
            <ul className="space-y-4">
              {checklistItems.map((item, i) => (
                <li key={i} className="flex items-start gap-4">
                  <CheckCircle className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-zinc-300 text-lg">{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 pt-8 border-t border-zinc-800">
              <Link
                href="/contact"
                className="btn-luxury inline-flex items-center gap-2 px-8 py-4"
              >
                Get Your Free Pre-Approval <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Educational Articles */}
      <section className="py-16 px-6 bg-zinc-900">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8 text-center uppercase tracking-wide">
            Educational Resources
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Understanding Your Credit Score",
                description: "How credit scores work and how to improve yours",
                href: "/tools/resources",
              },
              {
                title: "Down Payment Assistance Programs",
                description: "State and local programs to help with your down payment",
                href: "/tools/down-payment",
              },
              {
                title: "Mortgage Rate Trends",
                description: "Understanding how rates change and when to lock",
                href: "/tools/rates",
              },
            ].map((resource, i) => (
              <Link
                key={i}
                href={resource.href}
                className="bg-zinc-800 border border-zinc-700 rounded-xl p-6 hover:border-primary transition-colors card-interactive"
              >
                <h3 className="text-xl font-bold text-white mb-2">{resource.title}</h3>
                <p className="text-zinc-400 mb-4">{resource.description}</p>
                <span className="text-primary text-sm font-semibold flex items-center gap-2">
                  Learn More <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
