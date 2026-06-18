"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Shield, Heart, Zap } from "lucide-react";

export default function WhoWeAreSection() {
  return (
    <section className="relative bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 py-32 overflow-hidden border-y border-metallic-gold">
      <div className="absolute inset-0 -z-10">
        <Image
          src="/images/trust/IMG_6080.webp"
          alt=""
          fill
          className="object-cover opacity-20 grayscale"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/80 via-zinc-950/70 to-zinc-950/90" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-primary font-semibold mb-4 tracking-widest uppercase text-sm">
            Who We Are
          </p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-wide">
            The Ferrari of <span className="text-primary">Home Loans</span>
          </h2>
          <p className="text-zinc-100 text-xl max-w-3xl mx-auto leading-relaxed">
            We're not your typical mortgage company. We believe <span className="font-bold text-primary">Trust Is A Luxury Everyone Deserves</span>—and we've built our entire business around that principle.
          </p>
        </div>

        {/* Three Pillars */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <motion.div
            className="relative bg-zinc-800/50 border border-metallic-gold rounded-xl p-8 text-center group hover:bg-zinc-800/70 transition-all"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Ferrari-Fast</h3>
            <p className="text-zinc-300 leading-relaxed">
              Average 21-day closings vs. industry standard 30-45 days. We move at the speed of your dreams.
            </p>
          </motion.div>

          <motion.div
            className="relative bg-zinc-800/50 border border-metallic-gold rounded-xl p-8 text-center group hover:bg-zinc-800/70 transition-all"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-green-500 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">White Glove Service</h3>
            <p className="text-zinc-300 leading-relaxed">
              Personalized, boutique experience. We educate, guide, and support you through every step—not just process paperwork.
            </p>
          </motion.div>

          <motion.div
            className="relative bg-zinc-800/50 border border-metallic-gold rounded-xl p-8 text-center group hover:bg-zinc-800/70 transition-all"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-purple-500 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Trust First</h3>
            <p className="text-zinc-300 leading-relaxed">
              15-minute response guarantee, 24/7 availability, and transparent communication. You're never left wondering what's happening.
            </p>
          </motion.div>
        </div>

        {/* Mission Statement */}
        <motion.div
          className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border border-primary/30 rounded-xl p-8 text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
        >
          <p className="text-zinc-100 text-lg leading-relaxed max-w-4xl mx-auto">
            Just like a Ferrari isn't about showing off—it's about <strong className="text-white">precision engineering, exceptional performance, and an unforgettable experience</strong>—Enzo Maldini delivers premium service that's accessible to everyone. Whether you're buying your first $300K home or a $2M investment property, you get the same level of care and expertise.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
