"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export const AGENTIC_SYSTEMS = [
  {
    id: "front-office",
    name: "Front Office",
    chip: "Calls & inbox",
    tag: "Always-on desk",
    img: "/images/hub/dashboard.png",
    floatA: "/images/hero/contact-core.jpg",
    floatB: "/images/proof/aq.png",
    line: "Answers calls, triages comms, follows up — while you're on the job.",
  },
  {
    id: "brand",
    name: "Brand Build",
    chip: "Web & presence",
    tag: "Look legit",
    img: "/images/hero/brand-build.jpg",
    floatA: "/images/hero/hero-primary.jpg",
    floatB: "/images/proof/enzo.png",
    line: "Website, voice, proof — so people trust you before they call.",
  },
  {
    id: "contacts",
    name: "Contact Core",
    chip: "Leads & CRM",
    tag: "Nothing lost",
    img: "/images/hero/contact-core.jpg",
    floatA: "/images/hub/dashboard.png",
    floatB: "/images/hero/brand-build.jpg",
    line: "Leads, clients, and past jobs in one place — not scattered across five apps.",
  },
  {
    id: "field",
    name: "Field Flow",
    chip: "Job comms",
    tag: "While you work",
    img: "/images/hero/field-flow.jpg",
    floatA: "/images/hero/legacy-loop.jpg",
    floatB: "/images/hero/contact-core.jpg",
    line: "Client updates and handoffs handled during the job — not after hours.",
  },
  {
    id: "legacy",
    name: "Legacy Loop",
    chip: "Reviews & return",
    tag: "Work compounds",
    img: "/images/hero/legacy-loop.jpg",
    floatA: "/images/hero/field-flow.jpg",
    floatB: "/images/hero/hero-secondary.jpg",
    line: "Reviews, referrals, and past clients nudged back before they're gone for good.",
  },
  {
    id: "lead-gen",
    name: "Lead Gen Playbook",
    chip: "Lead gen",
    tag: "Demand, handled",
    img: "/images/hero/hero-primary.jpg",
    floatA: "/images/hero/contact-core.jpg",
    floatB: "/images/hub/dashboard.png",
    line: "Outbound sequences, reply handling, and speed-to-lead — a playbook that runs, not a deck you forget.",
  },
  {
    id: "presence",
    name: "Marketing Digital Presence",
    chip: "Ongoing presence",
    tag: "Always showing up",
    img: "/images/hero/brand-build.jpg",
    floatA: "/images/hero/hero-secondary.jpg",
    floatB: "/images/proof/enzo.png",
    line: "Monthly plan, weekly posts, Google kept current, reviews answered — your business looks alive.",
  },
] as const;

const ROTATE_MS = 4800;
const EASE = [0.22, 1, 0.36, 1] as const;

const copyStagger = {
  hidden: { opacity: 0, y: 28 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.08 * i, duration: 0.7, ease: EASE },
  }),
};

export function SystemsHero() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);
  const system = AGENTIC_SYSTEMS[active];

  const next = useCallback(
    () => setActive((i) => (i + 1) % AGENTIC_SYSTEMS.length),
    [],
  );

  useEffect(() => {
    if (reduce || paused) return;
    const t = setInterval(() => {
      setTick((k) => k + 1);
      next();
    }, ROTATE_MS);
    return () => clearInterval(t);
  }, [reduce, paused, next]);

  useEffect(() => {
    setTick((k) => k + 1);
  }, [active]);

  return (
    <section className="sys-hero" aria-labelledby="sys-heading">
      <div className="sys-mesh" aria-hidden="true" />
      <div className="sys-orbs" aria-hidden="true">
        <span className="sys-orb a" />
        <span className="sys-orb b" />
      </div>

      <div className="sys-grid">
        <div className="sys-copy">
          <motion.p
            className="sys-kicker"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            Agentic AI systems for owner-led business
          </motion.p>
          <motion.h1
            id="sys-heading"
            className="sys-h1"
            custom={1}
            variants={copyStagger}
            initial={reduce ? false : "hidden"}
            animate="show"
          >
            Systems that <em data-follow-target>run</em> while you work.
          </motion.h1>
          <motion.p
            className="sys-lead"
            custom={2}
            variants={copyStagger}
            initial={reduce ? false : "hidden"}
            animate="show"
          >
            We build and run agentic AI for your business — front office, brand,
            contacts, job comms, reviews, lead gen, and ongoing marketing
            presence. Done for you. Not another app to learn.
          </motion.p>
          <motion.div
            className="sys-ctas"
            custom={3}
            variants={copyStagger}
            initial={reduce ? false : "hidden"}
            animate="show"
          >
            <a href="/book" className="sys-btn primary">
              Book 30 min
            </a>
            <a href="#systems" className="sys-btn ghost">
              All systems
            </a>
          </motion.div>
          <motion.div
            className="sys-pick"
            role="tablist"
            aria-label="Agentic systems"
            custom={4}
            variants={copyStagger}
            initial={reduce ? false : "hidden"}
            animate="show"
          >
            {AGENTIC_SYSTEMS.map((s, i) => (
              <button
                type="button"
                role="tab"
                aria-selected={i === active}
                className={`sys-chip${i === active ? " active" : ""}`}
                key={s.id}
                onClick={() => setActive(i)}
              >
                {s.chip}
              </button>
            ))}
          </motion.div>
          <div className="sys-progress" aria-hidden="true">
            {AGENTIC_SYSTEMS.map((s, i) => (
              <i
                key={`${s.id}-${tick}`}
                className={
                  i === active && !paused && !reduce ? "on" : undefined
                }
              />
            ))}
          </div>
        </div>

        <motion.div
          className="sys-stage"
          initial={reduce ? false : { opacity: 0, scale: 0.94, y: 32 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: EASE }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="sys-frame">
            <AnimatePresence mode="wait">
              <motion.img
                key={system.img + system.id}
                src={system.img}
                alt={`${system.name} — ${system.line}`}
                className="sys-main-img"
                initial={
                  reduce
                    ? false
                    : { opacity: 0, scale: 1.12, filter: "blur(10px)" }
                }
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.94, filter: "blur(6px)" }}
                transition={{ duration: 0.75, ease: EASE }}
                loading="eager"
              />
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.div
                key={system.id}
                className="sys-caption"
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <p className="sys-caption-k">{system.tag}</p>
                <h3>{system.name}</h3>
                <p>{system.line}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="sys-float a" aria-hidden="true">
            <AnimatePresence mode="wait">
              <motion.img
                key={`a-${system.floatA}`}
                src={system.floatA}
                alt=""
                initial={reduce ? false : { opacity: 0, x: 24, rotate: 6 }}
                animate={{ opacity: 1, x: 0, rotate: -1 }}
                exit={{ opacity: 0, x: -16, rotate: -4 }}
                transition={{ duration: 0.55, ease: EASE }}
              />
            </AnimatePresence>
          </div>
          <div className="sys-float b" aria-hidden="true">
            <AnimatePresence mode="wait">
              <motion.img
                key={`b-${system.floatB}`}
                src={system.floatB}
                alt=""
                initial={reduce ? false : { opacity: 0, x: -20, rotate: -5 }}
                animate={{ opacity: 1, x: 0, rotate: 1 }}
                exit={{ opacity: 0, x: 16, rotate: 4 }}
                transition={{ duration: 0.55, delay: 0.06, ease: EASE }}
              />
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function SystemsBand() {
  return (
    <section className="sys-band" id="systems">
      <div className="sys-band-head">
        <h2>Seven agentic systems. One partner.</h2>
        <p>
          Pick what you need now. Add the rest when you&apos;re ready. We build
          it, wire it, and run it — you approve what matters.
        </p>
      </div>
      <div className="sys-rail">
        {AGENTIC_SYSTEMS.map((s, i) => (
          <motion.article
            className="sys-card"
            key={s.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, delay: i * 0.08, ease: EASE }}
          >
            <img src={s.img} alt={s.name} loading="lazy" />
            <div className="sys-card-body">
              <span>{s.tag}</span>
              <h3>{s.name}</h3>
              <p>{s.line}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
