"use client";

import { CheckCircle, DollarSign, Users, Shield, TrendingDown, Heart, Home, Building2 } from "lucide-react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";

export default function PremiumAccessibilitySection() {
  const cardVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.9 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        delay: i * 0.1,
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1],
      },
    }),
    hover: {
      scale: 1.05,
      y: -12,
      transition: {
        duration: 0.3,
        ease: "easeOut",
      },
    },
  };

  const statVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: 0.4 + i * 0.1,
        duration: 0.5,
        type: "spring",
        stiffness: 200,
      },
    }),
    hover: {
      scale: 1.1,
      rotate: [0, -2, 2, -2, 0],
      transition: {
        duration: 0.4,
      },
    },
  };

  return (
    <div className="relative max-w-6xl mx-auto px-6 py-8 overflow-hidden" data-testid="section-premium-accessibility">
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
        <div className="text-center mb-12">
          <p className="text-primary font-semibold mb-2 tracking-widest uppercase text-sm">
            Premium Service, Not Premium Rates
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 uppercase tracking-wide">
            Luxury Experience, <span className="text-primary">Accessible to Everyone</span>
          </h2>
          <p className="text-zinc-100 text-lg max-w-3xl mx-auto">
            <span className="hero-title-white">The Ferrari of Home Loans</span> means exceptional service, speed, and expertise—not higher rates or exclusivity. We serve first-time buyers, veterans, investors, and everyone in between with the same premium experience.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Premium Service Benefits */}
          <motion.div
            className="relative bg-gradient-to-br from-primary/20 via-primary/10 to-blue-500/20 border border-metallic-gold rounded-xl p-8 shadow-lg transition-all overflow-hidden group cursor-pointer"
            style={{
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}
            variants={cardVariants}
            initial="hidden"
            whileInView="visible"
            whileHover="hover"
            viewport={{ once: true, margin: "-100px" }}
            custom={0}
          >
            {/* Animated gradient overlay */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/2 to-transparent opacity-0 group-hover:opacity-100"
              animate={{
                x: ["-100%", "100%"],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatDelay: 3,
                ease: "linear"
              }}
            />
            {/* Shimmer effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/1 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            {/* Hover shadow enhancement */}
            <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" style={{
              boxShadow: '0 4px 8px rgba(0,0,0,0.15)'
            }} />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <motion.div
                  className="w-12 h-12 bg-gradient-to-br from-primary to-blue-500 rounded-lg flex items-center justify-center shadow-lg"
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <Shield className="w-6 h-6 text-white" />
                </motion.div>
                <h3 className="text-2xl font-bold text-white">What "Premium" Means</h3>
              </div>
            <ul className="space-y-4">
              {[
                "Faster closings (average 21 days vs. industry 30-45)",
                "24/7 availability—we're here when you need us",
                "Access to 100+ lenders for the best rates",
                "Transparent communication every step",
                "Expert guidance from application to closing",
                "No hidden fees or surprises",
              ].map((item, i) => (
                <motion.li
                  key={i}
                  className="flex items-start gap-3"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.05 }}
                >
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-zinc-100">{item}</span>
                </motion.li>
              ))}
            </ul>
            </div>
          </motion.div>

          {/* Accessibility & Affordability */}
          <motion.div
            className="relative bg-gradient-to-br from-emerald-500/20 via-green-500/10 to-primary/20 border border-metallic-gold rounded-xl p-8 shadow-lg transition-all overflow-hidden group cursor-pointer"
            variants={cardVariants}
            initial="hidden"
            whileInView="visible"
            whileHover="hover"
            viewport={{ once: true, margin: "-100px" }}
            custom={1}
            onHoverStart={() => {}}
            onHoverEnd={() => {}}
          >
            {/* Animated gradient overlay */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/2 to-transparent opacity-0 group-hover:opacity-100"
              animate={{
                x: ["-100%", "100%"],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatDelay: 3,
                ease: "linear"
              }}
            />
            {/* Shimmer effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/1 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            {/* Hover shadow enhancement */}
            <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" style={{
              boxShadow: '0 4px 8px rgba(0,0,0,0.15)'
            }} />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <motion.div
                  className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-500 rounded-lg flex items-center justify-center shadow-lg"
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <Heart className="w-6 h-6 text-white" />
                </motion.div>
                <h3 className="text-2xl font-bold text-white">Accessible to All</h3>
              </div>
            <ul className="space-y-4">
              {[
                "First-time buyers: 3% down programs available",
                "FHA loans: 3.5% down, credit scores as low as 580",
                "VA loans: Zero down for veterans",
                "Bank statement loans for self-employed",
                "Down payment assistance programs",
                "Same premium service, regardless of loan size",
              ].map((item, i) => (
                <motion.li
                  key={i}
                  className="flex items-start gap-3"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.05 }}
                >
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-zinc-100">{item}</span>
                </motion.li>
              ))}
            </ul>
            </div>
          </motion.div>
        </div>

        {/* Key Message Box */}
        <motion.div
          className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border border-primary/30/20 rounded-xl p-8 mb-8"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <div className="flex items-start gap-4">
            <motion.div
              whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.1 }}
              transition={{ duration: 0.5 }}
            >
              <DollarSign className="w-8 h-8 text-primary flex-shrink-0" />
            </motion.div>
            <div>
              <h3 className="text-xl font-bold text-white mb-3">
                Premium Service Doesn't Mean Premium Rates
              </h3>
              <p className="text-zinc-100 mb-4 leading-relaxed">
                We compete on <strong>service and expertise</strong>, not by charging more. Our access to 100+ lenders means we can find you competitive rates while providing white-glove service. Whether you're buying your first $300K home or a $2M investment property, you get the same premium experience.
              </p>
              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-primary" />
                  <span className="text-zinc-300 font-semibold">Competitive Rates</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  <span className="text-zinc-300 font-semibold">All Loan Types</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary" />
                  <span className="text-zinc-100 font-semibold">Same Premium Service</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Client Diversity Stats with Images */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { 
              value: "40%", 
              label: "First-Time Buyers", 
              icon: Home,
              image: "/images/context/IMG_6083.webp",
              alt: "First-time homebuyers celebrating their new home"
            },
            { 
              value: "25%", 
              label: "Veterans (VA Loans)", 
              icon: Shield,
              image: "/images/hero/IMG_6062.webp",
              alt: "Veterans using VA loan benefits"
            },
            { 
              value: "20%", 
              label: "Self-Employed", 
              icon: Users,
              image: "/images/trust/IMG_6080.webp",
              alt: "Self-employed professionals getting approved for mortgages"
            },
            { 
              value: "15%", 
              label: "Investors", 
              icon: Building2,
              image: "/images/context/IMG_6096.webp",
              alt: "Real estate investors building portfolios"
            },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={i}
                className="relative bg-zinc-800/50 border-2 rounded-lg overflow-hidden transition-all group shadow-lg w-full"
                variants={statVariants}
                initial="hidden"
                whileInView="visible"
                whileHover="hover"
                viewport={{ once: true }}
                custom={i}
                style={{
                  borderColor: '#d4af37',
                  borderWidth: '2px',
                  borderStyle: 'solid'
                }}
              >
                {/* Background Image */}
                <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Image
                    src={stat.image}
                    alt={stat.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                </div>
                {/* Animated background gradient */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 opacity-0 group-hover:opacity-100"
                  animate={{
                    backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
                <div className="relative z-10 p-6 text-center">
                  <motion.div
                    whileHover={{ scale: 1.2, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Icon className="w-8 h-8 text-primary mx-auto mb-3 drop-shadow-sm" />
                  </motion.div>
                <motion.div
                  className="text-3xl font-bold text-white mb-1"
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5 + i * 0.1, type: "spring", stiffness: 200 }}
                >
                  {stat.value}
                </motion.div>
                <div className="text-zinc-100 text-sm">{stat.label}</div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="text-center">
          <p className="text-zinc-100 mb-6 text-lg">
            Ready to experience premium service with competitive rates?
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/contact"
              className="btn-luxury inline-flex items-center gap-2 px-8 py-4"
            >
              Talk to Enzo <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/services/buying/first-time"
              className="inline-flex items-center gap-2 px-8 py-4 bg-transparent border-2 border-zinc-600 text-zinc-100 font-semibold rounded hover:border-primary hover:text-primary transition-colors"
            >
              First-Time Buyer Guide
            </Link>
          </div>
        </div>
    </div>
  );
}
