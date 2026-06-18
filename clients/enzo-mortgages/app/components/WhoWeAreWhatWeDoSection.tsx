"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Heart, CheckCircle, Clock } from "lucide-react";

export default function WhoWeAreWhatWeDoSection() {
  return (
    <section className="relative bg-gradient-to-b from-zinc-900 via-zinc-800 to-zinc-900 py-16 overflow-hidden border-y border-metallic-gold">
      <div className="absolute inset-0 -z-10">
        <Image
          src="/images/trust/IMG_6080.webp"
          alt=""
          fill
          className="object-cover opacity-15 grayscale"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-900/80 via-zinc-900/90 to-zinc-900/80" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-8">
          <p className="text-primary font-semibold mb-2 tracking-widest uppercase text-xs">
            Who We Are & What We Do
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3 uppercase tracking-wide">
            The Ferrari of <span className="text-primary">Home Loans</span>
          </h2>
          <p className="text-zinc-100 text-base max-w-3xl mx-auto leading-relaxed">
            We believe <span className="font-bold text-primary">Trust Is A Luxury Everyone Deserves</span>. Premium service ≠ premium rates. Fast 21-day closings, white-glove service, and competitive rates—accessible to everyone.
          </p>
        </div>

        {/* Combined Cards - 3 pillars with key benefits */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <motion.div
            className="relative bg-zinc-800/50 border border-metallic-gold rounded-xl p-5 text-center group hover:bg-zinc-800/70 transition-all"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-blue-500 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">21-Day Closings</h3>
            <p className="text-zinc-300 text-xs leading-relaxed">
              Ferrari-fast vs. industry 30-45 days. We move at the speed of your dreams.
            </p>
          </motion.div>

          <motion.div
            className="relative bg-zinc-800/50 border border-metallic-gold rounded-xl p-5 text-center group hover:bg-zinc-800/70 transition-all"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-500 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">White Glove Service</h3>
            <p className="text-zinc-300 text-xs leading-relaxed">
              15-minute response guarantee, 24/7 availability, transparent communication.
            </p>
          </motion.div>

          <motion.div
            className="relative bg-zinc-800/50 border border-metallic-gold rounded-xl p-5 text-center group hover:bg-zinc-800/70 transition-all"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-purple-500 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Competitive Rates</h3>
            <p className="text-zinc-300 text-xs leading-relaxed">
              Access to 100+ lenders. Premium service ≠ premium rates. You get both.
            </p>
          </motion.div>
        </div>

        {/* Support link */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
        >
          <Link
            href="tel:+19495220606"
            className="text-xs text-zinc-300 hover:text-primary transition-colors"
          >
            Questions? Call (949) 522-0606
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
