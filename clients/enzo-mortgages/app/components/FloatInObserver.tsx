"use client";

import { useEffect, useRef, ReactNode, useState } from "react";

interface FloatInObserverProps {
  children: ReactNode;
  className?: string;
  threshold?: number;
  rootMargin?: string;
  autoAnimateSections?: boolean;
}

export default function FloatInObserver({ 
  children, 
  className = "",
  threshold = 0.05,
  rootMargin = "0px 0px -100px 0px",
  autoAnimateSections = true
}: FloatInObserverProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin }
    );

    const element = ref.current;
    if (element) {
      // Observe elements with .float-in class (manual)
      const floatElements = element.querySelectorAll(".float-in");
      floatElements.forEach((el) => observer.observe(el));

      // Auto-animate sections and their direct children
      if (autoAnimateSections) {
        const sections = element.querySelectorAll("section");
        sections.forEach((section, index) => {
          // Add float-in class to section itself
          if (!section.classList.contains("float-in")) {
            section.classList.add("float-in", "section-fade-in");
          }

          // Add float-in to direct children (headings, paragraphs, divs) for staggered effect
          const directChildren = Array.from(section.children).filter(
            (child) => 
              child.tagName === "DIV" || 
              child.tagName === "H1" || 
              child.tagName === "H2" || 
              child.tagName === "H3" ||
              child.tagName === "P" ||
              child.tagName === "ARTICLE"
          );
          
          directChildren.forEach((child, childIndex) => {
            if (!child.classList.contains("float-in") && !child.classList.contains("no-float-in")) {
              child.classList.add("float-in");
              // Add staggered delay
              (child as HTMLElement).style.setProperty(
                "--animation-delay",
                `${childIndex * 100}ms`
              );
            }
          });

          observer.observe(section);
          directChildren.forEach((child) => observer.observe(child));
        });
      }
    }

    return () => observer.disconnect();
  }, [threshold, rootMargin, isMounted, autoAnimateSections]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
