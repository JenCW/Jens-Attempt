"use client";

import { motion } from "framer-motion";

interface DollarGrowAnimationProps {
  savingsAmount?: number; // Optional monthly savings to display
  onAnimationComplete?: () => void;
}

/**
 * Elegant dollar sign growing animation for refinance page
 * Shows dollar sign growing with savings calculation
 */
export default function DollarGrowAnimation({
  savingsAmount = 400,
  onAnimationComplete
}: DollarGrowAnimationProps) {
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-zinc-900 to-zinc-950 rounded-lg overflow-hidden p-12">
      <div className="relative flex flex-col items-center justify-center">

        {/* Small dollar sign - starting point */}
        <motion.div
          className="text-primary font-bold absolute"
          initial={{ fontSize: "2rem", opacity: 1 }}
          animate={{
            fontSize: ["2rem", "6rem", "10rem"],
            opacity: [1, 1, 0]
          }}
          transition={{
            duration: 2,
            times: [0, 0.5, 1],
            ease: "easeInOut"
          }}
        >
          $
        </motion.div>

        {/* Medium dollar sign - middle state */}
        <motion.div
          className="text-primary font-bold absolute"
          initial={{ fontSize: "6rem", opacity: 0 }}
          animate={{
            fontSize: ["6rem", "10rem", "14rem"],
            opacity: [0, 1, 0]
          }}
          transition={{
            duration: 2,
            delay: 0.5,
            times: [0, 0.5, 1],
            ease: "easeInOut"
          }}
        >
          $
        </motion.div>

        {/* Large dollar sign - final state */}
        <motion.div
          className="text-primary font-bold"
          initial={{ fontSize: "10rem", opacity: 0, scale: 0.8 }}
          animate={{ fontSize: "14rem", opacity: 1, scale: 1 }}
          transition={{
            duration: 1,
            delay: 1.5,
            ease: "easeOut"
          }}
        >
          $
        </motion.div>

        {/* Pulsing glow effect around final dollar sign */}
        <motion.div
          className="absolute w-64 h-64 bg-primary/10 rounded-full blur-3xl"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{
            scale: [0.5, 1.2, 1],
            opacity: [0, 0.6, 0.3]
          }}
          transition={{
            duration: 1.5,
            delay: 1.8,
            ease: "easeOut"
          }}
        />

        {/* Savings amount text - appears below */}
        <motion.div
          className="absolute -bottom-16 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 2.2 }}
        >
          <motion.p
            className="text-3xl font-bold text-primary mb-2"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.4, delay: 2.4 }}
          >
            ${savingsAmount}
            <span className="text-lg text-zinc-400">/month</span>
          </motion.p>
          <p className="text-zinc-300 text-base font-semibold tracking-wide">
            Average Savings
          </p>
          <motion.div
            className="h-0.5 w-32 bg-primary mx-auto mt-2"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, delay: 2.6 }}
            onAnimationComplete={() => {
              setTimeout(() => {
                onAnimationComplete?.();
              }, 400);
            }}
          />
        </motion.div>

        {/* Floating smaller dollar signs around - celebratory */}
        {[
          { x: -80, y: -60, delay: 2.0, duration: 1.5 },
          { x: 80, y: -40, delay: 2.1, duration: 1.6 },
          { x: -60, y: 40, delay: 2.2, duration: 1.4 },
          { x: 70, y: 60, delay: 2.3, duration: 1.7 }
        ].map((config, i) => (
          <motion.div
            key={i}
            className="absolute text-primary/40 text-2xl font-bold"
            style={{
              left: `calc(50% + ${config.x}px)`,
              top: `calc(50% + ${config.y}px)`
            }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, 0.6, 0],
              scale: [0, 1, 1.2],
              y: [0, -20]
            }}
            transition={{
              duration: config.duration,
              delay: config.delay,
              ease: "easeOut"
            }}
          >
            $
          </motion.div>
        ))}
      </div>

      {/* Background particles - subtle movement */}
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-primary/20 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`
          }}
          animate={{
            opacity: [0.2, 0.6, 0.2],
            scale: [1, 1.5, 1]
          }}
          transition={{
            duration: 2 + Math.random() * 2,
            delay: Math.random() * 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
}
