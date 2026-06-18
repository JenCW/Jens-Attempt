"use client";

import { motion } from "framer-motion";

interface HouseBuildAnimationProps {
  onAnimationComplete?: () => void;
}

/**
 * Classy house building animation for buying page
 * Shows a house being constructed step by step with elegant transitions
 */
export default function HouseBuildAnimation({
  onAnimationComplete
}: HouseBuildAnimationProps) {
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-zinc-900 to-zinc-950 rounded-lg overflow-hidden p-12">
      <div className="relative w-64 h-64 flex items-center justify-center">

        {/* Foundation - appears first */}
        <motion.div
          className="absolute bottom-20 left-1/2 -translate-x-1/2 w-48 h-3 bg-zinc-600 rounded"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />

        {/* Walls - build up from foundation */}
        <motion.div
          className="absolute bottom-20 left-1/2 -translate-x-1/2 w-40 h-24 border border-primary/30/80 bg-zinc-800/50 rounded-sm"
          initial={{ scaleY: 0, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4, ease: "easeOut" }}
          style={{ originY: 1 }}
        />

        {/* Door - appears after walls */}
        <motion.div
          className="absolute bottom-20 left-1/2 -translate-x-1/2 w-8 h-14 bg-zinc-700 border border-primary/30/60 rounded-t"
          initial={{ scaleY: 0, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.9, ease: "easeOut" }}
          style={{ originY: 1 }}
        />

        {/* Door knob */}
        <motion.div
          className="absolute bottom-26 left-1/2 translate-x-1 w-1.5 h-1.5 bg-primary rounded-full"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.2, delay: 1.2 }}
        />

        {/* Windows - appear after walls */}
        <motion.div
          className="absolute bottom-32 left-1/2 -translate-x-16 w-10 h-10 bg-zinc-900 border border-primary/30/60 rounded grid grid-cols-2 gap-0.5 p-0.5"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, delay: 1.0, ease: "backOut" }}
        >
          <div className="bg-primary/20" />
          <div className="bg-primary/20" />
          <div className="bg-primary/20" />
          <div className="bg-primary/20" />
        </motion.div>

        <motion.div
          className="absolute bottom-32 left-1/2 translate-x-6 w-10 h-10 bg-zinc-900 border border-primary/30/60 rounded grid grid-cols-2 gap-0.5 p-0.5"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, delay: 1.1, ease: "backOut" }}
        >
          <div className="bg-primary/20" />
          <div className="bg-primary/20" />
          <div className="bg-primary/20" />
          <div className="bg-primary/20" />
        </motion.div>

        {/* Roof - appears last */}
        <motion.div
          className="absolute bottom-44 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[100px] border-l-transparent border-r-[100px] border-r-transparent border-b-[50px] border-b-primary/80"
          initial={{ scaleY: 0, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 1.3, ease: "easeOut" }}
          style={{ originY: 1 }}
        />

        {/* Chimney - final touch */}
        <motion.div
          className="absolute bottom-48 left-1/2 translate-x-8 w-6 h-12 bg-zinc-700 border border-primary/30/60 rounded-t"
          initial={{ scaleY: 0, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 1 }}
          transition={{ duration: 0.3, delay: 1.6, ease: "easeOut" }}
          style={{ originY: 1 }}
        />

        {/* Smoke from chimney - playful touch */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute bottom-60 left-1/2 translate-x-9 w-3 h-3 bg-zinc-500/40 rounded-full"
            initial={{ y: 0, opacity: 0, scale: 0.5 }}
            animate={{
              y: -20 - (i * 10),
              opacity: [0, 0.6, 0],
              scale: [0.5, 1, 1.2]
            }}
            transition={{
              duration: 1.5,
              delay: 1.9 + (i * 0.3),
              ease: "easeOut"
            }}
          />
        ))}

        {/* Message - appears after house is complete */}
        <motion.div
          className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 2.0 }}
          onAnimationComplete={() => {
            setTimeout(() => {
              onAnimationComplete?.();
            }, 600);
          }}
        >
          <p className="text-zinc-300 text-base font-semibold tracking-wide whitespace-nowrap">
            Building Your Dream Home
          </p>
          <motion.div
            className="h-0.5 w-32 bg-primary mx-auto mt-2"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, delay: 2.3 }}
          />
        </motion.div>
      </div>

      {/* Subtle glow effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-radial from-primary/5 via-transparent to-transparent"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5, delay: 0.5 }}
      />
    </div>
  );
}
