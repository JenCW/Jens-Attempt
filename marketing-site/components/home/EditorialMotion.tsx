"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Scroll choreography for the editorial homepage — pins, parallax, spotlight, rail. */
export function EditorialMotion() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) return;

    const header = document.getElementById("bf-header");
    const onScrollHeader = () =>
      header?.classList.toggle("scrolled", window.scrollY > 20);
    onScrollHeader();
    window.addEventListener("scroll", onScrollHeader, { passive: true });

    // systems hero — stage drifts + orbs follow scroll
    const sysHero = document.querySelector(".sys-hero");
    if (sysHero) {
      gsap.fromTo(
        ".sys-stage",
        { y: 0 },
        {
          y: -64,
          ease: "none",
          scrollTrigger: {
            trigger: sysHero,
            start: "top top",
            end: "bottom top",
            scrub: 0.55,
          },
        },
      );
      gsap.fromTo(
        ".sys-copy",
        { y: 0, opacity: 1 },
        {
          y: 56,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: {
            trigger: sysHero,
            start: "top top",
            end: "bottom top",
            scrub: 0.5,
          },
        },
      );
      gsap.to(".sys-orb.a", {
        y: -80,
        ease: "none",
        scrollTrigger: {
          trigger: sysHero,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        },
      });
      gsap.to(".sys-orb.b", {
        y: 60,
        x: 40,
        ease: "none",
        scrollTrigger: {
          trigger: sysHero,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.7,
        },
      });
    }

    // horizontal systems rail — drag momentum on scroll wheel (desktop)
    const rail = document.querySelector<HTMLElement>(".sys-rail");
    if (rail && window.matchMedia("(min-width: 900px)").matches) {
      rail.addEventListener(
        "wheel",
        (e) => {
          if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
          e.preventDefault();
          rail.scrollLeft += e.deltaY * 0.9;
        },
        { passive: false },
      );
    }

    // pinned truths removed — was hiding text + empty scroll pin

    // bento card spotlight
    if (window.matchMedia("(min-width: 861px)").matches) {
      document
        .querySelectorAll<HTMLElement>(".ed-bento .bf-leak-card")
        .forEach((c) => {
          c.addEventListener("pointermove", (e) => {
            const r = c.getBoundingClientRect();
            c.style.setProperty("--mx", `${e.clientX - r.left}px`);
            c.style.setProperty("--my", `${e.clientY - r.top}px`);
          });
        });
    }

    // pillar rail — horizontal scrub (desktop)
    if (window.matchMedia("(min-width: 761px)").matches) {
      const rail = document.getElementById("bf-rail");
      const stage = document.getElementById("bf-rail-stage");
      const bar = document.getElementById("bf-rail-bar");
      if (rail && stage) {
        const dist = () => {
          const padLeft = parseFloat(getComputedStyle(rail).paddingLeft) || 0;
          return Math.max(0, rail.scrollWidth - window.innerWidth + padLeft);
        };
        gsap.to(rail, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            start: "center center",
            end: () => `+=${Math.max(700, dist())}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (bar) bar.style.width = `${self.progress * 100}%`;
            },
          },
        });
      }
    }

    // hub section parallax
    const hubImg = document.querySelector(".bf-hub-frame img");
    if (hubImg) {
      gsap.fromTo(
        hubImg,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: "none",
          scrollTrigger: {
            trigger: ".bf-hub-show",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
          },
        },
      );
    }

    // founder portrait
    const founderImg = document.querySelector(".founder-img");
    if (founderImg) {
      gsap.fromTo(
        founderImg,
        { y: 28 },
        {
          y: -28,
          ease: "none",
          scrollTrigger: {
            trigger: founderImg.closest("section"),
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );
    }

    // final CTA — no opacity scrub (was leaving headline unreadable)

    // scroll reveals — systems page: always readable
    const reveals = Array.from(
      document.querySelectorAll<HTMLElement>(".bf-home .reveal"),
    );
    if ("IntersectionObserver" in window) {
      document.querySelector(".bf-home")?.classList.add("anim");
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              io.unobserve(e.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
      );
      reveals.forEach((el) => io.observe(el));
      window.setTimeout(
        () => reveals.forEach((el) => el.classList.add("in")),
        1800,
      );
    }

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      window.removeEventListener("scroll", onScrollHeader);
      window.removeEventListener("load", onLoad);
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return null;
}
