"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle, X, TrendingDown, Clock, DollarSign } from "lucide-react";

export default function WhatWeDoSection() {
  const painPoints = [
    {
      problem: "Slow closings (45+ days)",
      solution: "21-day average closings",
      icon: Clock,
    },
    {
      problem: "Hidden fees and surprises",
      solution: "100% transparent pricing",
      icon: DollarSign,
    },
    {
      problem: "Unresponsive loan officers",
      solution: "15-minute response guarantee",
      icon: CheckCircle,
    },
    {
      problem: "Complex, confusing process",
      solution: "Step-by-step guidance & education",
      icon: TrendingDown,
    },
  ];

  return (
    <section className="relative bg-gradient-to-b from-zinc-900 via-zinc-950 to-zinc-900 py-32 overflow-hidden border-y border-metallic-gold">
      <div className="absolute inset-0 -z-10">
        <Image
          src="/images/context/IMG_6074.webp"
          alt=""
          fill
          className="object-cover opacity-15 grayscale"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-900/90 via-zinc-950/95 to-zinc-900/90" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-primary font-semibold mb-4 tracking-widest uppercase text-sm">
            What We Do
          </p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-wide">
            We Solve <span className="text-primary">Real Problems</span>
          </h2>
          <p className="text-zinc-100 text-xl max-w-3xl mx-auto leading-relaxed">
            The mortgage industry has trained you to expect delays, confusion, and stress. We've built a better way.
          </p>
        </div>

        {/* Pain Points vs Solutions */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {painPoints.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={i}
                className="relative bg-zinc-800/50 border border-zinc-700 rounded-xl overflow-hidden group hover:border-primary/50 transition-all"
                initial={{ opacity: 0, x: i % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="grid grid-cols-2 divide-x divide-zinc-700">
                  {/* Problem */}
                  <div className="p-6 bg-red-900/10">
                    <div className="flex items-center gap-3 mb-3">
                      <X className="w-6 h-6 text-red-400" />
                      <span className="text-red-300 font-semibold text-sm uppercase">Problem</span>
                    </div>
                    <p className="text-zinc-300">{item.problem}</p>
                  </div>
                  {/* Solution */}
                  <div className="p-6 bg-green-900/10 group-hover:bg-green-900/20 transition-colors">
                    <div className="flex items-center gap-3 mb-3">
                      <Icon className="w-6 h-6 text-primary" />
                      <span className="text-primary font-semibold text-sm uppercase">Solution</span>
                    </div>
                    <p className="text-white font-medium">{item.solution}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Key Message Box */}
        <motion.div
          className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border-2 border-primary/30 rounded-xl p-10 text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Premium Service <span className="text-primary">≠</span> Premium Rates
          </h3>
          <p className="text-zinc-100 text-lg leading-relaxed max-w-3xl mx-auto mb-4">
            <strong className="text-white">Luxury isn't reserved for the rich and famous.</strong> We compete on service and expertise—not by charging more. Our access to 100+ lenders means we find you competitive rates while providing white-glove service.
          </p>
          <p className="text-zinc-300 text-base leading-relaxed max-w-3xl mx-auto mb-8">
            Whether you're a first-time buyer with 3% down or an investor with a million-dollar portfolio, you get the same premium experience. Fast closings. Transparent pricing. Expert guidance. That's the Enzo difference.
          </p>

          {/* Support link */}
          <div className="flex justify-center mt-8">
            <Link
              href="tel:+19495220606"
              className="text-xs text-zinc-300 hover:text-primary transition-colors"
            >
              Questions? Call (949) 522-0606
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
