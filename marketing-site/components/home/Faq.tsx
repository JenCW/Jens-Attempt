"use client";

import { useState } from "react";

/**
 * Faq — "Straight answers." accordion, mirroring the opsbynoell FAQ block.
 * Smooth grid-rows expand (CSS), keyboard accessible, one open at a time.
 */
type Item = { q: string; a: string };

export function Faq({ items }: { items: Item[] }) {
  const [open, setOpen] = useState(0);

  return (
    <div className="faq">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div className={isOpen ? "faq-item open" : "faq-item"} key={item.q}>
            <button
              type="button"
              className="faq-q"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? -1 : i)}
            >
              <span>{item.q}</span>
              <span className="faq-mark" aria-hidden="true" />
            </button>
            <div className="faq-a">
              <div className="faq-a-inner">
                <p>{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
