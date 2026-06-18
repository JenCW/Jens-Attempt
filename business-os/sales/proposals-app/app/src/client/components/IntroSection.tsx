import { useRef } from "react";
import { motion, useInView } from "framer-motion";

export default function IntroSection({ intro }: { intro: string }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  // Split into paragraphs for staggered reveal
  const paragraphs = intro.split(/\n\n+/).filter(Boolean);

  return (
    <section ref={ref} className="px-8 md:px-16 py-section max-w-proposal">
      <motion.p
        className="text-caps text-muted mb-8"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.5 }}
      >
        The Story
      </motion.p>

      <div className="space-y-6">
        {paragraphs.map((para, i) => (
          <motion.p
            key={i}
            className="font-serif text-2xl md:text-3xl text-ink leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: i * 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            {para}
          </motion.p>
        ))}
      </div>
    </section>
  );
}
