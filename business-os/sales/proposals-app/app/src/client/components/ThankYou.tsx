import { motion } from "framer-motion";

export default function ThankYou({ clientName }: { clientName: string }) {
  return (
    <section className="min-h-screen flex items-center justify-center px-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="text-center max-w-md"
      >
        {/* Animated checkmark */}
        <div className="flex justify-center mb-12">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="31" stroke="#21B9B2" strokeWidth="1" />
            <motion.path
              d="M20 32 L28 40 L44 24"
              stroke="#21B9B2"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
            />
          </svg>
        </div>

        <motion.p
          className="text-caps text-muted mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          branded+flow
        </motion.p>

        <motion.h1
          className="font-serif text-4xl text-ink mb-4"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.7 }}
        >
          You're in.
        </motion.h1>

        <motion.p
          className="text-ink/60 leading-relaxed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          {clientName}, thank you for moving forward. You'll receive a confirmation
          email shortly. Jennifer will be in touch within one business day to schedule
          your kickoff.
        </motion.p>

        <motion.div
          className="mt-12 flex justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
        >
          <div className="w-8 h-px bg-ink/20" />
        </motion.div>
      </motion.div>
    </section>
  );
}
