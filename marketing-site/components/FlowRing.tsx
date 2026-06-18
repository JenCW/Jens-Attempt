"use client";

/* Flow Ring — faithful React port of the design-spec flow ring
   (DESIGN-WORK-BACKUP-2026-06-08/repo-DESIGN-SPEC/branded+Flow - Website.html).

   One turquoise pill ring that springs to the most-centered [data-follow-target]
   as the buyer scrolls, with a dashed inner ring spinning around it. Mount it
   once near the root of a page, and add `data-follow-target` to the word in each
   header you want it to lock onto, e.g.:
       <h2>Five pillars. <em data-follow-target>One front office.</em></h2>
*/

import { useEffect, useRef } from "react";
import "./FlowRing.css";

export default function FlowRing() {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("[data-follow-target]"),
    );
    if (!targets.length) return;

    type Box = { x: number; y: number; w: number; h: number };
    const cur: Box = { x: window.innerWidth / 2, y: window.innerHeight / 2, w: 40, h: 40 };
    let goal: Box | null = null;
    let lit = false;
    let raf = 0;

    function pickTarget(): Box | null {
      const vc = window.innerHeight / 2;
      let best: DOMRect | null = null;
      let bd = Infinity;
      for (const t of targets) {
        const r = t.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) continue;
        const c = r.top + r.height / 2;
        const d = Math.abs(c - vc);
        if (d < bd) {
          bd = d;
          best = r;
        }
      }
      if (!best) {
        goal = null;
        return null;
      }
      const size = Math.max(best.width, best.height) * 1.18 + 18;
      goal = {
        x: best.left + best.width / 2,
        y: best.top + best.height / 2,
        w: size,
        h: best.height + 22,
      };
      return goal;
    }

    function anim() {
      const el = ring as HTMLDivElement;
      if (goal) {
        if (!lit) {
          el.classList.add("lit");
          lit = true;
        }
        const k = 0.14;
        cur.x += (goal.x - cur.x) * k;
        cur.y += (goal.y - cur.y) * k;
        cur.w += (goal.w - cur.w) * k;
        cur.h += (goal.h - cur.h) * k;
        el.style.width = cur.w + "px";
        el.style.height = cur.h + "px";
        el.style.transform = `translate(${cur.x - cur.w / 2}px,${cur.y - cur.h / 2}px)`;
      } else if (lit) {
        el.classList.remove("lit");
        lit = false;
      }
      raf = requestAnimationFrame(anim);
    }

    const onScroll = () => pickTarget();
    const first = pickTarget();
    cur.x = first ? first.x : cur.x;
    cur.y = first ? first.y : cur.y;
    anim();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return <div className="flow-ring" id="flowRing" ref={ringRef} aria-hidden="true" />;
}
