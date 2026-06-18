"use client";

import { motion } from "framer-motion";

interface PortfolioGrowAnimationProps {
  propertyCount?: number; // Number of properties in portfolio
  onAnimationComplete?: () => void;
}

/**
 * Elegant portfolio growth animation for investment page
 * Shows properties appearing one by one, building an empire
 */
export default function PortfolioGrowAnimation({
  propertyCount = 5,
  onAnimationComplete
}: PortfolioGrowAnimationProps) {
  // Generate positions for houses in a pleasing grid pattern
  const housePositions = [
    { x: 0, y: 0, size: 1.2 }, // Center, largest (first property)
    { x: -70, y: -20, size: 0.9 }, // Top left
    { x: 70, y: -20, size: 0.9 }, // Top right
    { x: -70, y: 60, size: 0.8 }, // Bottom left
    { x: 70, y: 60, size: 0.8 }, // Bottom right
    { x: 0, y: -60, size: 0.7 }, // Top center
    { x: -120, y: 20, size: 0.7 }, // Far left
    { x: 120, y: 20, size: 0.7 } // Far right
  ].slice(0, Math.min(propertyCount, 8));

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-zinc-900 to-zinc-950 rounded-lg overflow-hidden p-12">
      <div className="relative w-full h-72 flex items-center justify-center">

        {/* Houses appearing one by one */}
        {housePositions.map((pos, i) => (
          <motion.div
            key={i}
            className="absolute"
            style={{
              left: `calc(50% + ${pos.x}px)`,
              top: `calc(50% + ${pos.y}px)`,
              transform: `scale(${pos.size})`,
              zIndex: housePositions.length - i
            }}
            initial={{ opacity: 0, scale: 0, y: 20 }}
            animate={{ opacity: 1, scale: pos.size, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.3 + (i * 0.3),
              ease: "backOut"
            }}
          >
            {/* House structure */}
            <div className="relative">
              {/* Roof */}
              <div className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-b-[15px] border-b-primary/70 absolute -top-3 left-1/2 -translate-x-1/2" />

              {/* House body */}
              <div className="w-10 h-8 border border-primary/30/60 bg-zinc-800/80 rounded-sm relative">
                {/* Window */}
                <div className="absolute top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-primary/20 border border-primary/40 rounded-sm" />
                {/* Door */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-4 bg-zinc-700 border border-primary/40 rounded-t-sm" />
              </div>

              {/* Property number badge */}
              {i === 0 && (
                <motion.div
                  className="absolute -top-8 left-1/2 -translate-x-1/2 bg-primary text-zinc-950 text-xs font-bold px-2 py-0.5 rounded-full"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + (i * 0.3), duration: 0.3 }}
                >
                  #1
                </motion.div>
              )}
            </div>

            {/* Glow effect for each house as it appears */}
            <motion.div
              className="absolute inset-0 bg-primary/20 rounded-full blur-xl -z-10"
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: [0, 2, 1.5],
                opacity: [0, 0.6, 0]
              }}
              transition={{
                duration: 0.8,
                delay: 0.3 + (i * 0.3)
              }}
            />
          </motion.div>
        ))}

        {/* Connecting lines between properties - subtle */}
        {housePositions.slice(1).map((pos, i) => {
          const angle = Math.atan2(pos.y, pos.x) * (180 / Math.PI);
          const length = Math.sqrt(pos.x * pos.x + pos.y * pos.y);

          return (
            <motion.div
              key={`line-${i}`}
              className="absolute top-1/2 left-1/2 h-0.5 bg-gradient-to-r from-primary/40 to-transparent origin-left"
              style={{
                width: `${length}px`,
                rotate: `${angle}deg`
              }}
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 0.3 }}
              transition={{
                duration: 0.4,
                delay: 0.5 + ((i + 1) * 0.3),
                ease: "easeOut"
              }}
            />
          );
        })}

        {/* Central glow effect */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-primary/10 rounded-full blur-3xl"
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: [0, 1.5, 1],
            opacity: [0, 0.4, 0.2]
          }}
          transition={{
            duration: 2,
            delay: 1,
            ease: "easeOut"
          }}
        />

        {/* Property count and message */}
        <motion.div
          className="absolute -bottom-16 left-1/2 -translate-x-1/2 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.6,
            delay: 0.5 + (housePositions.length * 0.3)
          }}
        >
          <motion.div
            className="mb-2"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{
              duration: 0.4,
              delay: 0.7 + (housePositions.length * 0.3)
            }}
          >
            <span className="text-3xl font-bold text-primary">
              {propertyCount}
            </span>
            <span className="text-lg text-zinc-400 ml-2">
              {propertyCount === 1 ? 'Property' : 'Properties'}
            </span>
          </motion.div>
          <p className="text-zinc-300 text-sm font-semibold tracking-wide">
            Building Your Empire
          </p>
          <motion.div
            className="h-0.5 w-32 bg-primary mx-auto mt-2"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: 0.5,
              delay: 0.9 + (housePositions.length * 0.3)
            }}
            onAnimationComplete={() => {
              setTimeout(() => {
                onAnimationComplete?.();
              }, 400);
            }}
          />
        </motion.div>

        {/* Rising value indicators - subtle dollar signs */}
        {housePositions.map((pos, i) => (
          <motion.div
            key={`value-${i}`}
            className="absolute text-primary/30 text-xs font-bold"
            style={{
              left: `calc(50% + ${pos.x}px)`,
              top: `calc(50% + ${pos.y}px - 20px)`
            }}
            initial={{ opacity: 0, y: 0 }}
            animate={{
              opacity: [0, 0.6, 0],
              y: [0, -15]
            }}
            transition={{
              duration: 1.5,
              delay: 1.0 + (i * 0.3),
              ease: "easeOut"
            }}
          >
            $$$
          </motion.div>
        ))}
      </div>

      {/* Background sparkles */}
      {[...Array(10)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-primary/20 rounded-full"
          style={{
            left: `${10 + Math.random() * 80}%`,
            top: `${10 + Math.random() * 80}%`
          }}
          animate={{
            opacity: [0, 0.6, 0],
            scale: [0, 1.5, 0]
          }}
          transition={{
            duration: 2,
            delay: Math.random() * 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
}
