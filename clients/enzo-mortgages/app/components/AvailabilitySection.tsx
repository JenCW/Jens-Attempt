"use client";

import { Phone, Clock, MessageCircle, Headphones, CheckCircle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function AvailabilitySection() {
  return (
    <div className="relative w-full max-w-7xl mx-auto px-6" data-testid="section-availability">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content Side */}
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 px-4 py-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
              </span>
              <span className="text-primary font-semibold text-sm uppercase tracking-wider">Available Now</span>
            </div>

            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white uppercase tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              <span className="text-primary drop-shadow-[0_0_10px_rgba(47,169,159,0.5)]">Live Person</span> <span className="text-white">24/7</span>
            </h2>

            <p className="text-xl text-zinc-100 leading-relaxed">
              When you call, you'll always speak to a real person — not a machine, not a voicemail. 
              Get any questions about the mortgage process answered day or night. Need to speak directly 
              with Enzo? Schedule a callback within 15 minutes, 7am–9pm daily.
            </p>

            {/* Key Features */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-4 p-4 bg-zinc-900/80 backdrop-blur-sm border border-primary/30/30 shadow-lg">
                <div className="flex-shrink-0 w-12 h-12 bg-primary/20 border border-primary/30 flex items-center justify-center">
                  <Headphones className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-white uppercase tracking-wide">Always A Live Person</h3>
                  <p className="text-zinc-200 text-sm">Never a machine — speak to someone real</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-zinc-900/80 backdrop-blur-sm border border-primary/30/30 shadow-lg">
                <div className="flex-shrink-0 w-12 h-12 bg-primary/20 border border-primary/30 flex items-center justify-center">
                  <Phone className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-white uppercase tracking-wide">15-Min Callback</h3>
                  <p className="text-zinc-200 text-sm">Enzo calls you back 7am–9pm daily</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-zinc-900/80 backdrop-blur-sm border border-primary/30/30 shadow-lg">
                <div className="flex-shrink-0 w-12 h-12 bg-primary/20 border border-primary/30 flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-white uppercase tracking-wide">Text or Call</h3>
                  <p className="text-zinc-200 text-sm">Reach us however you prefer</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-zinc-900/80 backdrop-blur-sm border border-primary/30/30 shadow-lg">
                <div className="flex-shrink-0 w-12 h-12 bg-primary/20 border border-primary/30 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-white uppercase tracking-wide">Nights & Weekends</h3>
                  <p className="text-zinc-200 text-sm">2am Sunday? We're still here</p>
                </div>
              </div>
            </div>

            {/* Promise List */}
            <div className="space-y-3 pt-4">
              {[
                "Always a live person — never voicemail or hold music",
                "Any mortgage question answered, any time day or night",
                "Enzo callback within 15 minutes, 7am–9pm daily",
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-zinc-100">{item}</span>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="tel:+19495220606" className="btn-luxury inline-flex items-center gap-2 px-8 py-4" data-testid="button-talk-to-enzo-phone">
                <Phone className="w-5 h-5" />
                Talk to Enzo
              </Link>
            </div>
          </div>

          {/* Image Side - Enzo with parallax zoom and blur effects */}
          <div className="relative hidden lg:block">
            {/* Background image layer - fades backwards */}
            <motion.div
              className="absolute inset-0 -z-10"
              initial={{ scale: 1, opacity: 0.4 }}
              animate={{ scale: 0.9, opacity: 0.2 }}
              transition={{ duration: 8, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
            >
              <Image
                src="/images/hero/IMG_6054.webp"
                alt=""
                fill
                className="object-cover grayscale blur-sm"
                style={{ objectPosition: 'center top' }}
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </motion.div>

            {/* Close-up image - comes closer with blur background */}
            <motion.div
              className="relative aspect-[4/5] overflow-hidden border border-primary/30/30 shadow-2xl group"
              initial={{ scale: 1 }}
              animate={{ scale: 1.05 }}
              transition={{ duration: 6, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
            >
              {/* Blurred background layer */}
              <div className="absolute inset-0 z-0">
                <Image
                  src="/images/hero/IMG_6054.webp"
                  alt=""
                  fill
                  className="object-cover blur-md scale-110"
                  style={{ objectPosition: 'center top' }}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
              
              {/* Sharp foreground image - face focused */}
              <motion.div
                className="absolute inset-0 z-10"
                initial={{ scale: 1 }}
                animate={{ scale: 1.1 }}
                transition={{ duration: 8, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
              >
                <Image
                  src="/images/hero/IMG_6054.webp"
                  alt="Enzo - Available 24/7"
                  fill
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                  style={{ objectPosition: 'center top' }}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </motion.div>
              
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent z-20" />
              
              {/* Floating Badge */}
              <div className="absolute bottom-6 left-6 right-6 bg-zinc-900/95 backdrop-blur-md border border-primary/30/40 shadow-lg z-30 p-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-primary/20 border border-primary/30/50 flex items-center justify-center shadow-[0_0_15px_rgba(47,169,159,0.3)]">
                    <Phone className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-lg drop-shadow-lg">Talk to Enzo</p>
                    <p className="text-primary font-semibold drop-shadow-[0_0_8px_rgba(47,169,159,0.5)]">(949) 522-0606</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Decorative Elements */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-primary/10 border border-primary/20" />
            <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-primary/5 border border-primary/10" />
          </div>
        </div>
      </div>
  );
}
