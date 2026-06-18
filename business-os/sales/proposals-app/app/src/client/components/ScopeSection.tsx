import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import type { Section } from "@/lib/types";

export default function ScopeSection({ section, index }: { section: Section; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  const isCallout = section.type === "callout";
  const isDivider = section.type === "divider";

  if (isDivider) {
    return (
      <motion.div
        ref={ref as React.RefObject<HTMLDivElement>}
        className="px-8 md:px-16 py-8"
        initial={{ opacity: 0, scaleX: 0 }}
        animate={inView ? { opacity: 1, scaleX: 1 } : {}}
        transition={{ duration: 0.6, ease: "easeOut" }}
        style={{ originX: 0 }}
      >
        <div className="gold-line" />
      </motion.div>
    );
  }

  return (
    <section
      ref={ref}
      className={`px-8 md:px-16 py-section-sm ${isCallout ? "bg-bg-subtle" : ""}`}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        {section.title && (
          <p className="text-caps text-muted mb-6">{section.title}</p>
        )}

        {section.type === "text" && section.body && (
          <p className="text-lg text-ink/80 leading-relaxed max-w-proposal whitespace-pre-wrap">
            {section.body}
          </p>
        )}

        {section.type === "callout" && section.body && (
          <div className="border-l-2 border-ink/10 pl-6 max-w-proposal">
            <p className="font-serif text-2xl text-ink leading-relaxed">{section.body}</p>
          </div>
        )}

        {section.type === "list" && section.items && (
          <ul className="space-y-4 max-w-proposal">
            {section.items.filter(Boolean).map((item, i) => (
              <motion.li
                key={i}
                className="flex items-start gap-4 text-ink/80"
                initial={{ opacity: 0, x: -12 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              >
                <span className="text-gold mt-1 flex-shrink-0 font-serif text-lg">—</span>
                <span className="text-base leading-relaxed">{item}</span>
              </motion.li>
            ))}
          </ul>
        )}
      </motion.div>
    </section>
  );
}
