"use client";

import { useScroll, useTransform, motion } from "framer-motion";
import { useRef } from "react";
import Image, { ImageProps } from "next/image";

interface ParallaxImageProps extends Omit<ImageProps, 'style'> {
  speed?: number;
  className?: string;
  containerClassName?: string;
}

export default function ParallaxImage({ 
  speed = 0.5, 
  className = "",
  containerClassName = "",
  ...imageProps 
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", `${speed * 100}%`]);

  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden z-0 ${containerClassName}`}>
      <motion.div style={{ y }} className="absolute inset-0">
        <Image
          {...imageProps}
          fill
          className={className}
        />
      </motion.div>
    </div>
  );
}
