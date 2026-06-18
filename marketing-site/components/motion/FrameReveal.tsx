"use client";

/* FrameReveal — masked/clip reveal on enter, like a frame opening.
   Uses clip-path inset() so children stay fully in the DOM and only the
   visible window animates. Fires once. Reduced motion: visible, no clip. */

import { useReducedMotion, motion } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

export function FrameReveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      whileInView={{ clipPath: "inset(0 0 0% 0)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
