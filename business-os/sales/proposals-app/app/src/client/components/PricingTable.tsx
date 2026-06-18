import { useRef } from "react";
import { motion, useInView, useSpring, useTransform, animate } from "framer-motion";
import { useEffect, useState } from "react";
import type { Phase } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

function AnimatedNumber({ value, inView }: { value: number; inView: boolean }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.2,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return controls.stop;
  }, [inView, value]);

  return <>{formatCurrency(display)}</>;
}

export default function PricingTable({
  phases,
  totalAmount,
  depositAmount,
}: {
  phases: Phase[];
  totalAmount: number;
  depositAmount: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-5%" });

  const activePhases = phases.filter(
    (p) => p.setup_fee > 0 || p.monthly_fee > 0
  );

  return (
    <section ref={ref} className="px-8 md:px-16 py-section border-t border-border">
      <motion.div
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.5 }}
      >
        <p className="text-caps text-muted mb-10">Investment</p>
      </motion.div>

      <div className="space-y-6 max-w-proposal">
        {activePhases.map((phase, i) => (
          <motion.div
            key={phase.id}
            className="border border-border rounded p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h3 className="font-serif text-2xl text-ink">{phase.name}</h3>
                {phase.subtitle && (
                  <p className="text-sm text-muted mt-0.5">{phase.subtitle}</p>
                )}
              </div>
              <div className="text-right flex-shrink-0">
                {phase.setup_fee > 0 && (
                  <p className="text-2xl font-serif text-gold">
                    <AnimatedNumber value={phase.setup_fee} inView={inView} />
                  </p>
                )}
                {phase.monthly_fee > 0 && (
                  <p className={`text-xl font-serif ${phase.setup_fee > 0 ? "text-ink/60 text-base mt-1" : "text-gold text-2xl"}`}>
                    <AnimatedNumber value={phase.monthly_fee} inView={inView} />
                    <span className="text-sm text-muted font-sans font-normal">/mo</span>
                  </p>
                )}
              </div>
            </div>

            {phase.description && (
              <p className="text-sm text-ink/60 mb-4 leading-relaxed">{phase.description}</p>
            )}

            {phase.deliverables.filter(Boolean).length > 0 && (
              <ul className="space-y-2">
                {phase.deliverables.filter(Boolean).map((d, j) => (
                  <li key={j} className="flex items-start gap-3 text-sm text-ink/70">
                    <span className="text-gold mt-0.5">✓</span>
                    {d}
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        ))}

        {/* Total + deposit */}
        {(totalAmount > 0 || depositAmount > 0) && (
          <motion.div
            className="border-t border-ink/10 pt-6 space-y-3"
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ duration: 0.6, delay: activePhases.length * 0.1 + 0.2 }}
          >
            {totalAmount > 0 && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Total investment</span>
                <span className="font-serif text-xl text-ink">
                  <AnimatedNumber value={totalAmount} inView={inView} />
                </span>
              </div>
            )}
            {depositAmount > 0 && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Due at signing</span>
                <span className="font-serif text-2xl text-gold font-medium">
                  <AnimatedNumber value={depositAmount} inView={inView} />
                </span>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
}
