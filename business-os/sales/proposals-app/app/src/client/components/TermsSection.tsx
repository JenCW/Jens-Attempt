import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

export default function TermsSection({ terms }: { terms: string }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-5%" });
  const [open, setOpen] = useState(false);

  // Render basic markdown: ## headings, **bold**, newlines
  function renderTerms(text: string) {
    return text.split("\n").map((line, i) => {
      if (line.startsWith("## ")) {
        return <h3 key={i} className="font-semibold text-ink text-sm mt-6 mb-2">{line.slice(3)}</h3>;
      }
      // Replace **bold**
      const parts = line.split(/\*\*(.*?)\*\*/g);
      const rendered = parts.map((part, j) =>
        j % 2 === 1 ? <strong key={j}>{part}</strong> : part
      );
      return line.trim() ? (
        <p key={i} className="text-sm text-ink/60 leading-relaxed">{rendered}</p>
      ) : (
        <br key={i} />
      );
    });
  }

  return (
    <section ref={ref} className="px-8 md:px-16 py-section-sm border-t border-border">
      <motion.div
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.5 }}
      >
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-3 w-full text-left group"
        >
          <p className="text-caps text-muted flex-1">Terms & Conditions</p>
          <motion.div
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown size={14} className="text-muted" />
          </motion.div>
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="pt-6 space-y-1 max-w-proposal">
                {renderTerms(terms)}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
