"use client";

import { motion } from "framer-motion";

interface CashOutAnimationProps {
  equityAmount?: number; // Optional equity amount to display
  onAnimationComplete?: () => void;
}

/**
 * Elegant cash-out animation showing equity being unlocked from home
 * Dollar signs float up from house icon and collect into a stack
 */
export default function CashOutAnimation({
  equityAmount = 250,
  onAnimationComplete
}: CashOutAnimationProps) {
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-zinc-900 to-zinc-950 rounded-lg overflow-hidden p-12">
      <div className="relative w-full h-64 flex items-center justify-center">

        {/* House icon - stays in place */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-10">
          {/* House base */}
          <motion.div
            className="w-24 h-20 border-3 border-primary/60 bg-zinc-800/80 rounded-sm relative"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            {/* Door */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-10 bg-zinc-700 border border-primary/30/40 rounded-t" />

            {/* Windows */}
            <div className="absolute top-3 left-3 w-5 h-5 bg-primary/20 border border-primary/40 rounded" />
            <div className="absolute top-3 right-3 w-5 h-5 bg-primary/20 border border-primary/40 rounded" />
          </motion.div>

          {/* Roof */}
          <motion.div
            className="absolute -top-6 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[55px] border-l-transparent border-r-[55px] border-r-transparent border-b-[30px] border-b-primary/70"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease: "easeOut" }}
          />
        </div>

        {/* Dollar signs floating up from house */}
        {[
          { delay: 0.8, x: -30, curve: -20 },
          { delay: 1.0, x: 0, curve: 0 },
          { delay: 1.2, x: 30, curve: 20 },
          { delay: 1.4, x: -15, curve: -10 },
          { delay: 1.6, x: 15, curve: 10 }
        ].map((config, i) => (
          <motion.div
            key={i}
            className="absolute text-primary text-2xl font-bold"
            style={{
              left: `calc(50% + ${config.x}px)`,
              bottom: "80px"
            }}
            initial={{ opacity: 0, y: 0, scale: 0.5 }}
            animate={{
              opacity: [0, 1, 1, 0],
              y: [0, -100, -180, -200],
              x: [0, config.curve, config.curve, config.curve],
              scale: [0.5, 1, 0.8, 0.6]
            }}
            transition={{
              duration: 2,
              delay: config.delay,
              ease: "easeOut"
            }}
          >
            $
          </motion.div>
        ))}

        {/* Collection point - piggy bank/stack icon at top */}
        <motion.div
          className="absolute top-8 left-1/2 -translate-x-1/2"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 1.8, ease: "backOut" }}
        >
          {/* Stack of bills representation */}
          <div className="relative">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-16 h-10 bg-primary/30 border border-primary/30 rounded absolute"
                style={{
                  top: `${i * -4}px`,
                  left: `${i * 2}px`,
                  zIndex: 3 - i
                }}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 0.8 - (i * 0.2) }}
                transition={{
                  duration: 0.3,
                  delay: 2.0 + (i * 0.1),
                  ease: "easeOut"
                }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary text-xs font-bold">
                  $
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Glow effect when dollars collect */}
        <motion.div
          className="absolute top-8 left-1/2 -translate-x-1/2 w-32 h-32 bg-primary/20 rounded-full blur-2xl"
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: [0, 1.5, 1],
            opacity: [0, 0.6, 0.2]
          }}
          transition={{
            duration: 1,
            delay: 2.2,
            ease: "easeOut"
          }}
        />

        {/* Equity amount text */}
        <motion.div
          className="absolute -bottom-12 left-1/2 -translate-x-1/2 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 2.5 }}
        >
          <motion.p
            className="text-2xl font-bold text-primary mb-1"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.4, delay: 2.7 }}
          >
            ${equityAmount}K+
          </motion.p>
          <p className="text-zinc-300 text-sm font-semibold tracking-wide">
            Unlocking Your Equity
          </p>
          <motion.div
            className="h-0.5 w-32 bg-primary mx-auto mt-2"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, delay: 2.9 }}
            onAnimationComplete={() => {
              setTimeout(() => {
                onAnimationComplete?.();
              }, 400);
            }}
          />
        </motion.div>

        {/* Arrow showing flow from house to stack */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          transition={{ duration: 0.5, delay: 1.5 }}
        >
          <svg width="4" height="120" className="stroke-primary/40">
            <motion.line
              x1="2"
              y1="0"
              x2="2"
              y2="120"
              strokeWidth="2"
              strokeDasharray="8 4"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, delay: 1.5 }}
            />
          </svg>
        </motion.div>
      </div>

      {/* Subtle sparkle effects */}
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-primary/30 rounded-full"
          style={{
            left: `${30 + Math.random() * 40}%`,
            top: `${20 + Math.random() * 60}%`
          }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0, 1.5, 0]
          }}
          transition={{
            duration: 1.5,
            delay: 1.0 + Math.random() * 2,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
}
