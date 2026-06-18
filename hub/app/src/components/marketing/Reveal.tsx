import { useRef, useEffect, useState, type ReactNode } from "react";

// Ported 1:1 from hub/sales-agent/src/components/ui/Reveal.tsx.

type Variant = "reveal" | "reveal-left" | "reveal-right";
type Delay = "0" | "1" | "2" | "3" | "4";

interface RevealProps {
  children: ReactNode;
  variant?: Variant;
  delay?: Delay;
  as?: "div" | "section" | "article";
  className?: string;
}

export function Reveal({
  children,
  variant = "reveal",
  delay = "0",
  as: Tag = "div",
  className = "",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setVisible(true);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const delayClass = delay !== "0" ? `delay-${delay}` : "";
  const classes = [variant, delayClass, visible ? "is-visible" : ""].filter(Boolean).join(" ");

  return (
    <Tag>
      <div ref={ref} className={`${classes} ${className}`.trim()}>
        {children}
      </div>
    </Tag>
  );
}
