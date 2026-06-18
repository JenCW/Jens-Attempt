"use client";

/* MotionTextReveal — editorial word/line reveal.
   Splits text into words, each rising from a clip mask, staggered.
   Hierarchy carries through color/tracking, not weight — this only moves opacity
   and transform. Reduced motion: the full text renders instantly, no transform. */

import { useReducedMotion, motion, type Variants } from "framer-motion";
import { createElement, type JSX } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

const container: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.05, delayChildren: 0.05 },
  },
};

const word: Variants = {
  hidden: { y: "110%" },
  visible: {
    y: "0%",
    transition: { duration: 0.9, ease: EASE },
  },
};

export function MotionTextReveal({
  text,
  as = "span",
  className,
}: {
  text: string;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");

  // Reduced motion (or SSR-safe fallback): render the plain text in the DOM.
  if (reduce) {
    return createElement(as, { className }, text);
  }

  return createElement(
    as,
    { className },
    <motion.span
      style={{ display: "inline" }}
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          aria-hidden="true"
          style={{
            display: "inline-block",
            overflow: "hidden",
            verticalAlign: "top",
          }}
        >
          <motion.span variants={word} style={{ display: "inline-block" }}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </motion.span>,
  );
}
