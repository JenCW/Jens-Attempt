"use client";

import { motion } from "framer-motion";

interface VeteranSaluteIllustrationProps {
  onAnimationComplete?: () => void;
}

/**
 * Classy, respectful animation for VA loan page
 * Shows American flag with subtle wave and "Thank you for your service" message
 */
export default function VeteranSaluteIllustration({
  onAnimationComplete
}: VeteranSaluteIllustrationProps) {
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-zinc-900 to-zinc-950 rounded-lg overflow-hidden">
      {/* Stars background - subtle */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.1 }}
        transition={{ duration: 1 }}
      >
        <div className="absolute top-4 left-8 w-1 h-1 bg-white rounded-full opacity-60" />
        <div className="absolute top-12 right-16 w-1 h-1 bg-white rounded-full opacity-40" />
        <div className="absolute bottom-20 left-16 w-1 h-1 bg-white rounded-full opacity-50" />
        <div className="absolute top-24 left-1/3 w-1 h-1 bg-white rounded-full opacity-30" />
        <div className="absolute bottom-32 right-1/4 w-1 h-1 bg-white rounded-full opacity-40" />
      </motion.div>

      {/* American flag colors - abstract, respectful */}
      <div className="relative flex flex-col items-center justify-center space-y-8 px-8">

        {/* Flag stripes - subtle animation */}
        <motion.div
          className="flex flex-col gap-2 w-48"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {[...Array(7)].map((_, i) => (
            <motion.div
              key={i}
              className={`h-2 rounded ${i % 2 === 0 ? 'bg-red-700' : 'bg-white'}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: 0.4,
                delay: 0.3 + (i * 0.1),
                ease: "easeOut"
              }}
              style={{ originX: 0 }}
            />
          ))}
        </motion.div>

        {/* Blue field with stars */}
        <motion.div
          className="absolute top-12 left-1/2 -translate-x-1/2 w-20 h-16 bg-blue-800 rounded flex items-center justify-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <div className="grid grid-cols-3 gap-2">
            {[...Array(9)].map((_, i) => (
              <motion.div
                key={i}
                className="w-1.5 h-1.5 bg-white rounded-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 + (i * 0.05) }}
              />
            ))}
          </div>
        </motion.div>

        {/* Thank you message - fades in after flag */}
        <motion.div
          className="mt-12 text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          onAnimationComplete={() => {
            // Call parent callback after full animation
            setTimeout(() => {
              onAnimationComplete?.();
            }, 800);
          }}
        >
          <p className="text-zinc-300 text-lg font-semibold tracking-wide mb-2">
            Thank You for Your Service
          </p>
          <motion.div
            className="h-0.5 w-24 bg-primary mx-auto"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 1.5 }}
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
