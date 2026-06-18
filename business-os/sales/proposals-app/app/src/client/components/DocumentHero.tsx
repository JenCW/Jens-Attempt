import { motion } from "framer-motion";
import type { Document } from "@/lib/types";

export default function DocumentHero({ doc }: { doc: Document }) {
  return (
    <section className="min-h-[60vh] flex flex-col justify-between px-8 md:px-16 pt-16 pb-12 border-b border-border">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <p className="text-caps text-muted">branded+flow</p>
      </motion.div>

      <div className="max-w-proposal">
        <motion.p
          className="text-caps text-muted mb-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          {doc.type === "contract" ? "Contract" : "Proposal"} for {doc.client_company || doc.client_name}
        </motion.p>

        <motion.h1
          className="font-serif text-5xl md:text-7xl text-ink leading-[1.05] mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          {doc.title}
        </motion.h1>

        <motion.div
          className="flex items-center gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.7 }}
        >
          <div className="w-8 h-px bg-ink/20" />
          <p className="text-sm text-muted">
            Prepared for {doc.client_name} · {new Date(doc.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </p>
        </motion.div>
      </div>

      <motion.div
        className="flex items-center gap-2 text-muted"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 1 }}
      >
        <span className="text-xs text-caps">Scroll to review</span>
        <motion.div
          animate={{ y: [0, 4, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          ↓
        </motion.div>
      </motion.div>
    </section>
  );
}
