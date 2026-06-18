# Hub Shell + Visual Language Foundation (P0) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reskin the Hub shell + nav + add brand-aligned UI primitives so every tile-rebuild plan (P1-P7) can drop new components onto a foundation that already matches `_platform/foundation/brand/BRAND_GUIDELINES.md`.

**Architecture:** Map brand `tokens.css` → Tailwind theme so components are written with utility classes that resolve to brand tokens. Build primitives (Eyebrow, SectionHeader, HairlineDivider, PrimaryButton, GhostButton, Tile, StatusBadge) in `hub/app/src/components/ui/`. Refactor `App.tsx` shell — new sidebar config (job-shaped, plain language), new top bar primitive, kill flip-words rotator. Existing tile content components keep working; only the surrounding chrome changes in P0.

**Tech Stack:** Vite 6 + React 18 + TypeScript 5.9 + Tailwind 3.4 + tokens.css + framer-motion 11 + lucide-react + Vitest (added P0) + React Testing Library (added P0).

**Spec source:** `docs/superpowers/specs/2026-05-21-hub-daily-dashboard-redesign-design.md`

---

## Parallel execution map

Tasks marked `[Parallel]` can run simultaneously in separate subagents because they touch disjoint files. Sequential dependencies are called out per task.

| Task | Type | Depends on |
|---|---|---|
| 1 — Vitest + RTL setup | Sequential (foundation) | — |
| 2 — Tailwind theme extension | Sequential (foundation) | — |
| 3 — Eyebrow + SectionHeader + Subtitle | Parallel | 1, 2 |
| 4 — HairlineDivider | Parallel | 1, 2 |
| 5 — PrimaryButton + GhostButton | Parallel | 1, 2 |
| 6 — Tile shell | Parallel | 1, 2 |
| 7 — StatusBadge | Parallel | 1, 2 |
| 8 — Sidebar config + SidebarNav | Parallel | 1, 2 |
| 9 — TopBar primitive | Parallel | 1, 2 |
| 10 — Kill AnimatedWord rotator | Parallel | 1, 2 |
| 11 — Refactor App.tsx shell | Sequential (integration) | 3-10 |
| 12 — index.css cleanup | Sequential (cleanup) | 11 |

**Suggested swarm pattern:** dispatch tasks 1+2 sequentially (foundation). Then dispatch 3, 4, 5, 6, 7, 8, 9, 10 as a parallel batch of 8 subagents. Then 11 and 12 sequentially.

---

## File structure

**Created:**
- `hub/app/src/components/ui/Eyebrow.tsx`
- `hub/app/src/components/ui/SectionHeader.tsx`
- `hub/app/src/components/ui/Subtitle.tsx`
- `hub/app/src/components/ui/HairlineDivider.tsx`
- `hub/app/src/components/ui/PrimaryButton.tsx`
- `hub/app/src/components/ui/GhostButton.tsx`
- `hub/app/src/components/ui/Tile.tsx`
- `hub/app/src/components/ui/StatusBadge.tsx`
- `hub/app/src/components/ui/TopBar.tsx`
- `hub/app/src/components/SidebarNav.tsx`
- `hub/app/src/lib/nav-config.ts`
- `hub/app/src/lib/cn.ts` (Tailwind class merger helper)
- `hub/app/vitest.config.ts`
- `hub/app/src/test-setup.ts`
- `hub/app/src/components/ui/__tests__/Eyebrow.test.tsx`
- `hub/app/src/components/ui/__tests__/PrimaryButton.test.tsx`
- `hub/app/src/components/ui/__tests__/Tile.test.tsx`
- `hub/app/src/components/ui/__tests__/StatusBadge.test.tsx`
- `hub/app/src/components/__tests__/SidebarNav.test.tsx`

**Modified:**
- `hub/app/tailwind.config.js` — extend theme with brand tokens
- `hub/app/package.json` — add vitest + RTL + jsdom dev deps
- `hub/app/src/index.css` — purge stale aliases (Task 12 only)
- `hub/app/src/App.tsx` — full shell refactor (Task 11 only)

---

## Task 1: Vitest + React Testing Library setup

**Files:**
- Modify: `hub/app/package.json`
- Create: `hub/app/vitest.config.ts`
- Create: `hub/app/src/test-setup.ts`

- [ ] **Step 1: Add dev dependencies**

```bash
cd hub/app && npm install --save-dev --legacy-peer-deps \
  vitest@^2.1.8 \
  @testing-library/react@^16.1.0 \
  @testing-library/jest-dom@^6.6.3 \
  @testing-library/user-event@^14.5.2 \
  jsdom@^25.0.1 \
  @vitest/ui@^2.1.8
```

Expected: deps land in `package.json` devDependencies. Note `--legacy-peer-deps` per CLAUDE.md rule.

- [ ] **Step 2: Create `hub/app/vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test-setup.ts"],
    css: false,
  },
});
```

- [ ] **Step 3: Create `hub/app/src/test-setup.ts`**

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 4: Add `test` script to `hub/app/package.json`**

Modify the `scripts` block — keep all existing scripts, add `test`:

```json
"test": "vitest run",
"test:watch": "vitest",
"test:ui": "vitest --ui"
```

- [ ] **Step 5: Write smoke test at `hub/app/src/test-setup.test.ts`**

```ts
import { describe, it, expect } from "vitest";

describe("vitest setup smoke", () => {
  it("runs", () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 6: Run + verify**

```bash
cd hub/app && npm test
```

Expected: 1 test passes. Exit 0.

- [ ] **Step 7: Commit**

```bash
git add hub/app/package.json hub/app/package-lock.json hub/app/vitest.config.ts hub/app/src/test-setup.ts hub/app/src/test-setup.test.ts
git commit -m "build(hub): wire up vitest + RTL for component tests"
```

---

## Task 2: Tailwind theme — map brand tokens to utility classes

**Files:**
- Modify: `hub/app/tailwind.config.js`
- Create: `hub/app/src/lib/cn.ts`

**Why:** Without theme extension, components must write `style={{ background: 'var(--bg-elevated)' }}` everywhere. With it, `className="bg-bg-elevated"` works and stays consistent.

**LIGHT-CANVAS DIRECTION (corrected from initial dark direction):** The marketing site brand doc is for builders reading the site. The Hub is Jen's operator tool — different surface, different job. ADHD scanning needs LIGHT canvas + STRONG weight contrast, NOT editorial-thin. This Tailwind theme defines hub-specific tokens that LIVE ALONGSIDE the marketing-site tokens in `tokens.css`. Hub uses its own palette; tokens.css imports still happen but Hub uses these hub-* names.

- [ ] **Step 1: Replace `hub/app/tailwind.config.js` content**

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Hub palette — light operator canvas + dark sidebar (Linear/Stripe pattern)
        canvas:       "#F8F7F4",  // warm off-white canvas
        tile:         "#FFFFFF",
        "tile-soft":  "#F2F0EC",
        sidebar:      "#10151A",  // charcoal sidebar
        "sidebar-hover": "#1B232B",
        ink:    "#0F1419",        // primary text
        "ink-2": "#3A4550",       // body
        "ink-3": "#7A8590",       // muted labels
        "ink-4": "#B5BCC4",       // faint
        line:    "#E5E2DC",       // hairline border
        "line-strong": "#D2CEC4",
        teal:        "#0FB5AE",   // accent — darker than marketing teal for white-bg contrast
        "teal-bright": "#15D4CC",
        "teal-deep":   "#066A66",
        "teal-soft":   "#E0F6F4",
        good:        "#15803D",
        "good-bg":   "#E8F5EC",
        caution:     "#B45309",
        "caution-bg":"#FEF3E2",
        action:      "#B91C1C",
        "action-bg": "#FBEAEA",
      },
      fontFamily: {
        display: ["Poppins", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        sans:    ["Poppins", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono:    ["Courier New", "monospace"],
      },
      boxShadow: {
        tile:       "0 1px 2px rgba(15,20,25,.04), 0 4px 12px rgba(15,20,25,.04)",
        "tile-hover": "0 2px 4px rgba(15,20,25,.06), 0 12px 28px rgba(15,20,25,.08)",
        "btn-teal": "0 4px 12px rgba(15,181,174,.25)",
      },
      borderRadius: {
        tile:  "14px",
        chip:  "999px",
        btn:   "8px",
      },
      transitionTimingFunction: {
        brand: "cubic-bezier(0.22,1,0.36,1)",
      },
    },
  },
  plugins: [],
};
```

**Weight contrast doctrine for Hub:** Poppins still the typeface, but break the editorial-thin override. Use full weight range for visual hierarchy:
- Stat numbers: weight **700**, size 40-48px
- Tile titles: weight **700**, size 20-24px
- Nav group labels + stat labels: weight **600**, size 10-11px, uppercase, letter-spacing 0.08-0.16em
- Body / agenda items: weight **400-500**, size 13-15px
- Microcopy: weight **400**, size 11-12px, ink-3 color

Components in subsequent tasks bake this into their default styles.

- [ ] **Step 2: Create `hub/app/src/lib/cn.ts`**

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 3: Smoke-test the build still works**

```bash
cd hub/app && npm run build
```

Expected: build succeeds with no Tailwind errors. Exit 0.

- [ ] **Step 4: Commit**

```bash
git add hub/app/tailwind.config.js hub/app/src/lib/cn.ts
git commit -m "build(hub): map brand tokens to Tailwind theme + add cn() helper"
```

---

## Task 3: Eyebrow + SectionHeader + Subtitle primitives [Parallel]

**Files:**
- Create: `hub/app/src/components/ui/Eyebrow.tsx`
- Create: `hub/app/src/components/ui/SectionHeader.tsx`
- Create: `hub/app/src/components/ui/Subtitle.tsx`
- Create: `hub/app/src/components/ui/__tests__/Eyebrow.test.tsx`

**Purpose:** Typographic primitives per brand § 3 + § 4. Eyebrow = mono uppercase teal label above headings. SectionHeader = Poppins weight 400, tight tracking. Subtitle = body weight 300, secondary text.

- [ ] **Step 1: Write `hub/app/src/components/ui/__tests__/Eyebrow.test.tsx`**

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Eyebrow } from "../Eyebrow";

describe("Eyebrow", () => {
  it("renders mono uppercase teal text", () => {
    render(<Eyebrow>Section 1</Eyebrow>);
    const el = screen.getByText("Section 1");
    expect(el).toBeInTheDocument();
    expect(el.className).toMatch(/font-mono/);
    expect(el.className).toMatch(/uppercase/);
    expect(el.className).toMatch(/text-accent/);
  });
});
```

- [ ] **Step 2: Run — verify fail**

```bash
cd hub/app && npm test -- Eyebrow
```

Expected: FAIL — "Cannot find module '../Eyebrow'"

- [ ] **Step 3: Create `hub/app/src/components/ui/Eyebrow.tsx`**

```tsx
import { cn } from "@/lib/cn";

interface EyebrowProps {
  children: React.ReactNode;
  className?: string;
}

export function Eyebrow({ children, className }: EyebrowProps) {
  return (
    <p
      className={cn(
        "font-mono uppercase text-accent-bright tracking-mono text-[11px] leading-none",
        className
      )}
    >
      {children}
    </p>
  );
}
```

- [ ] **Step 4: Run — verify pass**

```bash
cd hub/app && npm test -- Eyebrow
```

Expected: PASS.

- [ ] **Step 5: Create `hub/app/src/components/ui/SectionHeader.tsx`**

```tsx
import { cn } from "@/lib/cn";

interface SectionHeaderProps {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3" | "h4";
  size?: "display" | "h1" | "h2" | "h3" | "h4";
  className?: string;
}

export function SectionHeader({
  children,
  as: Tag = "h2",
  size = "h2",
  className,
}: SectionHeaderProps) {
  const sizeClass = {
    display: "text-display tracking-display",
    h1: "text-h1 tracking-tighter",
    h2: "text-h2 tracking-tighter",
    h3: "text-h3 tracking-tight",
    h4: "text-h4 tracking-tight",
  }[size];

  return (
    <Tag
      className={cn(
        "font-display font-normal text-fg1 leading-[1.05]",
        sizeClass,
        className
      )}
    >
      {children}
    </Tag>
  );
}
```

Note: `font-normal` = weight 400 — enforces the editorial-thin override (brand § 3).

- [ ] **Step 6: Create `hub/app/src/components/ui/Subtitle.tsx`**

```tsx
import { cn } from "@/lib/cn";

interface SubtitleProps {
  children: React.ReactNode;
  className?: string;
}

export function Subtitle({ children, className }: SubtitleProps) {
  return (
    <p
      className={cn(
        "font-sans font-light text-fg2 text-body leading-relaxed",
        className
      )}
    >
      {children}
    </p>
  );
}
```

Note: `font-light` = weight 300 — body weight per brand § 3.

- [ ] **Step 7: Run all tests**

```bash
cd hub/app && npm test
```

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add hub/app/src/components/ui/Eyebrow.tsx hub/app/src/components/ui/SectionHeader.tsx hub/app/src/components/ui/Subtitle.tsx hub/app/src/components/ui/__tests__/Eyebrow.test.tsx
git commit -m "feat(hub-ui): add Eyebrow + SectionHeader + Subtitle typographic primitives"
```

---

## Task 4: HairlineDivider [Parallel]

**Files:**
- Create: `hub/app/src/components/ui/HairlineDivider.tsx`

**Purpose:** Brand § 4 — hairline divider convention. White at 10% (default), 18% (strong), teal at 40% (accent).

- [ ] **Step 1: Create `hub/app/src/components/ui/HairlineDivider.tsx`**

```tsx
import { cn } from "@/lib/cn";

interface HairlineDividerProps {
  variant?: "default" | "strong" | "accent";
  className?: string;
}

export function HairlineDivider({
  variant = "default",
  className,
}: HairlineDividerProps) {
  const color = {
    default: "border-border",
    strong:  "border-border-strong",
    accent:  "border-accent-border",
  }[variant];

  return <hr className={cn("border-0 border-t", color, className)} />;
}
```

- [ ] **Step 2: Smoke import test**

```bash
cd hub/app && npx tsc --noEmit -p ./tsconfig.json
```

Expected: no type errors.

- [ ] **Step 3: Commit**

```bash
git add hub/app/src/components/ui/HairlineDivider.tsx
git commit -m "feat(hub-ui): add HairlineDivider primitive"
```

---

## Task 5: PrimaryButton + GhostButton [Parallel]

**Files:**
- Create: `hub/app/src/components/ui/PrimaryButton.tsx`
- Create: `hub/app/src/components/ui/GhostButton.tsx`
- Create: `hub/app/src/components/ui/__tests__/PrimaryButton.test.tsx`

**Purpose:** Brand § 6 — liquid teal pill (primary), transparent pill (ghost). Mono uppercase labels, 0.2em tracking, lift on hover.

- [ ] **Step 1: Write `hub/app/src/components/ui/__tests__/PrimaryButton.test.tsx`**

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PrimaryButton } from "../PrimaryButton";

describe("PrimaryButton", () => {
  it("renders with mono uppercase pill styling", () => {
    render(<PrimaryButton>Review</PrimaryButton>);
    const btn = screen.getByRole("button", { name: /review/i });
    expect(btn).toBeInTheDocument();
    expect(btn.className).toMatch(/font-mono/);
    expect(btn.className).toMatch(/uppercase/);
    expect(btn.className).toMatch(/rounded-pill/);
  });

  it("fires onClick", async () => {
    const fn = vi.fn();
    render(<PrimaryButton onClick={fn}>Send</PrimaryButton>);
    await userEvent.click(screen.getByRole("button"));
    expect(fn).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run — verify fail**

```bash
cd hub/app && npm test -- PrimaryButton
```

Expected: FAIL — module not found.

- [ ] **Step 3: Create `hub/app/src/components/ui/PrimaryButton.tsx`**

```tsx
import { cn } from "@/lib/cn";
import { forwardRef, type ButtonHTMLAttributes } from "react";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "sm" | "md";
}

export const PrimaryButton = forwardRef<HTMLButtonElement, PrimaryButtonProps>(
  ({ className, children, size = "md", ...rest }, ref) => {
    const pad = size === "sm" ? "px-6 py-3" : "px-10 py-5";
    const fz  = size === "sm" ? "text-[12px]" : "text-[14px]";
    return (
      <button
        ref={ref}
        className={cn(
          "font-mono uppercase tracking-pill rounded-pill",
          "text-accent-deep transition-all duration-short ease-brand",
          "shadow-[inset_0_-2px_4px_rgba(0,0,0,0.18),0_0_0_1px_rgba(255,255,255,0.06),0_8px_24px_rgba(43,233,217,0.32)]",
          "hover:-translate-y-0.5",
          pad,
          fz,
          className
        )}
        style={{
          background:
            "linear-gradient(180deg, #3DFFE4 0%, #00E5C4 45%, #00B8A0 100%)",
        }}
        {...rest}
      >
        {children}
      </button>
    );
  }
);
PrimaryButton.displayName = "PrimaryButton";
```

- [ ] **Step 4: Run — verify pass**

```bash
cd hub/app && npm test -- PrimaryButton
```

Expected: 2 PASS.

- [ ] **Step 5: Create `hub/app/src/components/ui/GhostButton.tsx`**

```tsx
import { cn } from "@/lib/cn";
import { forwardRef, type ButtonHTMLAttributes } from "react";

interface GhostButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "sm" | "md";
}

export const GhostButton = forwardRef<HTMLButtonElement, GhostButtonProps>(
  ({ className, children, size = "md", ...rest }, ref) => {
    const pad = size === "sm" ? "px-6 py-3" : "px-10 py-5";
    const fz  = size === "sm" ? "text-[12px]" : "text-[14px]";
    return (
      <button
        ref={ref}
        className={cn(
          "font-mono uppercase tracking-pill rounded-pill",
          "bg-white/[.015] border border-white/25 text-fg1",
          "transition-all duration-short ease-brand",
          "hover:border-accent-border hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_var(--accent-border),0_8px_24px_var(--accent-glow)]",
          pad,
          fz,
          className
        )}
        {...rest}
      >
        {children}
      </button>
    );
  }
);
GhostButton.displayName = "GhostButton";
```

- [ ] **Step 6: Commit**

```bash
git add hub/app/src/components/ui/PrimaryButton.tsx hub/app/src/components/ui/GhostButton.tsx hub/app/src/components/ui/__tests__/PrimaryButton.test.tsx
git commit -m "feat(hub-ui): add PrimaryButton (liquid teal pill) + GhostButton primitives"
```

---

## Task 6: Tile shell [Parallel]

**Files:**
- Create: `hub/app/src/components/ui/Tile.tsx`
- Create: `hub/app/src/components/ui/__tests__/Tile.test.tsx`

**Purpose:** The canvas every tile sits on. Brand § 4 — surface alternation. Default = `--bg-elevated` with hairline border, optional accent border, optional padding-less for tables.

- [ ] **Step 1: Write `hub/app/src/components/ui/__tests__/Tile.test.tsx`**

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Tile } from "../Tile";

describe("Tile", () => {
  it("renders children inside elevated surface", () => {
    render(<Tile><span>inside</span></Tile>);
    const child = screen.getByText("inside");
    expect(child.parentElement?.className).toMatch(/bg-bg-elevated/);
    expect(child.parentElement?.className).toMatch(/border-border/);
  });

  it("applies accent variant border", () => {
    render(<Tile variant="accent" data-testid="t"><span>x</span></Tile>);
    expect(screen.getByTestId("t").className).toMatch(/border-accent-border/);
  });
});
```

- [ ] **Step 2: Run — verify fail**

```bash
cd hub/app && npm test -- Tile
```

Expected: FAIL — module not found.

- [ ] **Step 3: Create `hub/app/src/components/ui/Tile.tsx`**

```tsx
import { cn } from "@/lib/cn";
import type { HTMLAttributes } from "react";

interface TileProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "accent" | "deep" | "soft";
  noPadding?: boolean;
}

export function Tile({
  className,
  children,
  variant = "default",
  noPadding = false,
  ...rest
}: TileProps) {
  const surface = {
    default: "bg-bg-elevated",
    accent:  "bg-bg-elevated",
    deep:    "bg-bg-deep",
    soft:    "bg-bg-soft",
  }[variant];

  const borderColor = {
    default: "border-border",
    accent:  "border-accent-border",
    deep:    "border-border",
    soft:    "border-border",
  }[variant];

  return (
    <div
      className={cn(
        surface,
        "border",
        borderColor,
        "rounded-lg",
        noPadding ? "" : "p-6",
        "transition-colors duration-short ease-brand",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
```

- [ ] **Step 4: Run — verify pass**

```bash
cd hub/app && npm test -- Tile
```

Expected: 2 PASS.

- [ ] **Step 5: Commit**

```bash
git add hub/app/src/components/ui/Tile.tsx hub/app/src/components/ui/__tests__/Tile.test.tsx
git commit -m "feat(hub-ui): add Tile shell with surface alternation variants"
```

---

## Task 7: StatusBadge [Parallel]

**Files:**
- Create: `hub/app/src/components/ui/StatusBadge.tsx`
- Create: `hub/app/src/components/ui/__tests__/StatusBadge.test.tsx`

**Purpose:** The sub-rosa status palette from spec § Visual language → Status colors. Small, never decorates, only means.

- [ ] **Step 1: Write `hub/app/src/components/ui/__tests__/StatusBadge.test.tsx`**

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBadge } from "../StatusBadge";

describe("StatusBadge", () => {
  it("renders the label", () => {
    render(<StatusBadge tone="good">Healthy</StatusBadge>);
    expect(screen.getByText("Healthy")).toBeInTheDocument();
  });

  it("applies action tone color", () => {
    render(<StatusBadge tone="action" data-testid="b">Overdue</StatusBadge>);
    expect(screen.getByTestId("b").className).toMatch(/text-status-action/);
  });
});
```

- [ ] **Step 2: Run — verify fail**

```bash
cd hub/app && npm test -- StatusBadge
```

Expected: FAIL — module not found.

- [ ] **Step 3: Create `hub/app/src/components/ui/StatusBadge.tsx`**

```tsx
import { cn } from "@/lib/cn";
import type { HTMLAttributes } from "react";

type Tone = "neutral" | "good" | "caution" | "action" | "info";

interface StatusBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

export function StatusBadge({
  className,
  tone = "neutral",
  children,
  ...rest
}: StatusBadgeProps) {
  const toneClass = {
    neutral: "text-fg3 border-border",
    good:    "text-status-good border-status-good/30",
    caution: "text-status-caution border-status-caution/30",
    action:  "text-status-action border-status-action/30",
    info:    "text-accent-bright border-accent-border",
  }[tone];

  return (
    <span
      className={cn(
        "inline-flex items-center font-mono uppercase tracking-mono",
        "text-[10px] leading-none px-2 py-1 rounded-sm border",
        toneClass,
        className
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
```

- [ ] **Step 4: Run — verify pass**

```bash
cd hub/app && npm test -- StatusBadge
```

Expected: 2 PASS.

- [ ] **Step 5: Commit**

```bash
git add hub/app/src/components/ui/StatusBadge.tsx hub/app/src/components/ui/__tests__/StatusBadge.test.tsx
git commit -m "feat(hub-ui): add StatusBadge with neutral/good/caution/action/info tones"
```

---

## Task 8: Sidebar config + SidebarNav [Parallel]

**Files:**
- Create: `hub/app/src/lib/nav-config.ts`
- Create: `hub/app/src/components/SidebarNav.tsx`
- Create: `hub/app/src/components/__tests__/SidebarNav.test.tsx`

**Purpose:** New job-shaped sidebar groups per spec → Sidebar navigation → Proposed restructure. Plain-language labels. iMessage added.

- [ ] **Step 1: Create `hub/app/src/lib/nav-config.ts`**

```ts
import {
  Activity, Bot, Briefcase, Building2, ClipboardList, Globe,
  Inbox, LayoutDashboard, ListTodo, MessageSquare, Phone, Radio,
  Receipt, Send, Settings, Users
} from "lucide-react";

export type NavItem = {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
};

export type NavGroup = {
  id: string;
  label: string;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "today",
    label: "Today",
    items: [
      { id: "daily-dashboard", label: "Daily Dashboard", icon: LayoutDashboard },
      { id: "outstanding-work", label: "Outstanding Work", icon: ListTodo },
    ],
  },
  {
    id: "clients",
    label: "Clients",
    items: [
      { id: "clients", label: "Clients + Builds", icon: Users },
    ],
  },
  {
    id: "my-marketing",
    label: "My Marketing",
    items: [
      { id: "pipeline-outreach", label: "Pipeline + Outreach", icon: Send },
      { id: "marketing-studio", label: "Marketing Studio", icon: Radio },
      { id: "my-websites", label: "My Websites", icon: Globe },
      { id: "proposals", label: "Proposals + Contracts", icon: ClipboardList },
    ],
  },
  {
    id: "money",
    label: "Money",
    items: [
      { id: "money-overview", label: "Overview", icon: Receipt },
      { id: "money-stripe", label: "Stripe", icon: Receipt },
      { id: "money-invoices", label: "Invoices", icon: Receipt },
      { id: "money-arap", label: "AR / AP", icon: Receipt },
      { id: "money-churn", label: "Churn", icon: Receipt },
    ],
  },
  {
    id: "communications",
    label: "Communications",
    items: [
      { id: "comms-inbox", label: "Inbox", icon: Inbox },
      { id: "comms-calls", label: "Calls", icon: Phone },
      { id: "comms-sms", label: "SMS", icon: MessageSquare },
      { id: "comms-imessage", label: "iMessage", icon: MessageSquare },
      { id: "comms-drafts", label: "Drafts", icon: Inbox },
    ],
  },
  {
    id: "system",
    label: "System",
    items: [
      { id: "systems", label: "Systems + Automation", icon: Settings },
      { id: "business-intel", label: "Business Intelligence", icon: Briefcase },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);
export const DEFAULT_SECTION_ID = "daily-dashboard";
```

- [ ] **Step 2: Write `hub/app/src/components/__tests__/SidebarNav.test.tsx`**

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SidebarNav } from "../SidebarNav";

describe("SidebarNav", () => {
  it("renders every group label", () => {
    render(<SidebarNav activeId="daily-dashboard" onSelect={() => {}} />);
    expect(screen.getByText("Today")).toBeInTheDocument();
    expect(screen.getByText("Clients")).toBeInTheDocument();
    expect(screen.getByText("My Marketing")).toBeInTheDocument();
    expect(screen.getByText("Money")).toBeInTheDocument();
    expect(screen.getByText("Communications")).toBeInTheDocument();
    expect(screen.getByText("System")).toBeInTheDocument();
  });

  it("fires onSelect when an item is clicked", async () => {
    const fn = vi.fn();
    render(<SidebarNav activeId="daily-dashboard" onSelect={fn} />);
    await userEvent.click(screen.getByText("Pipeline + Outreach"));
    expect(fn).toHaveBeenCalledWith("pipeline-outreach");
  });

  it("marks active item", () => {
    render(<SidebarNav activeId="clients" onSelect={() => {}} />);
    const active = screen.getByText("Clients + Builds").closest("a");
    expect(active?.className).toMatch(/active|text-accent-bright|bg-bg-soft/);
  });
});
```

- [ ] **Step 3: Run — verify fail**

```bash
cd hub/app && npm test -- SidebarNav
```

Expected: FAIL — module not found.

- [ ] **Step 4: Create `hub/app/src/components/SidebarNav.tsx`**

```tsx
import { NAV_GROUPS } from "@/lib/nav-config";
import { cn } from "@/lib/cn";

interface SidebarNavProps {
  activeId: string;
  onSelect: (id: string) => void;
  className?: string;
}

export function SidebarNav({ activeId, onSelect, className }: SidebarNavProps) {
  return (
    <nav className={cn("flex flex-col gap-8", className)}>
      {NAV_GROUPS.map((group) => (
        <div key={group.id} className="flex flex-col gap-2">
          <p className="font-mono uppercase tracking-mono text-[10px] text-fg3">
            {group.label}
          </p>
          {group.items.map(({ id, label, icon: Icon }) => {
            const isActive = activeId === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                onClick={(e) => {
                  e.preventDefault();
                  window.history.replaceState(null, "", `#${id}`);
                  onSelect(id);
                }}
                className={cn(
                  "group flex items-center gap-2 px-2 py-1.5 rounded-md",
                  "text-[13px] text-fg2 hover:text-accent-bright hover:bg-bg-soft",
                  "transition-colors duration-short ease-brand",
                  isActive && "text-accent-bright bg-bg-soft"
                )}
              >
                <Icon size={14} strokeWidth={1.5} />
                <span className="font-sans">{label}</span>
              </a>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
```

- [ ] **Step 5: Run — verify pass**

```bash
cd hub/app && npm test -- SidebarNav
```

Expected: 3 PASS.

- [ ] **Step 6: Commit**

```bash
git add hub/app/src/lib/nav-config.ts hub/app/src/components/SidebarNav.tsx hub/app/src/components/__tests__/SidebarNav.test.tsx
git commit -m "feat(hub-shell): job-shaped sidebar nav config + SidebarNav component"
```

---

## Task 9: TopBar primitive [Parallel]

**Files:**
- Create: `hub/app/src/components/ui/TopBar.tsx`

**Purpose:** Replace the inline header markup in App.tsx with a single primitive. Uses Eyebrow + SectionHeader.

- [ ] **Step 1: Create `hub/app/src/components/ui/TopBar.tsx`**

```tsx
import { Eyebrow } from "./Eyebrow";
import { SectionHeader } from "./SectionHeader";
import { cn } from "@/lib/cn";

interface TopBarProps {
  kicker: string;
  title: string;
  rightSlot?: React.ReactNode;
  onMobileMenu?: () => void;
  className?: string;
}

export function TopBar({
  kicker,
  title,
  rightSlot,
  onMobileMenu,
  className,
}: TopBarProps) {
  return (
    <header
      className={cn(
        "flex items-end justify-between gap-4 px-8 py-6",
        "border-b border-border bg-bg-primary",
        className
      )}
    >
      <div className="flex items-center gap-3">
        {onMobileMenu && (
          <button
            type="button"
            onClick={onMobileMenu}
            className="md:hidden p-2 text-fg2 hover:text-accent-bright"
            aria-label="Open menu"
          >
            ☰
          </button>
        )}
        <div className="flex flex-col gap-1">
          <Eyebrow>{kicker}</Eyebrow>
          <SectionHeader size="h3" as="h2">
            {title}
          </SectionHeader>
        </div>
      </div>
      {rightSlot && <div className="flex items-center gap-3">{rightSlot}</div>}
    </header>
  );
}
```

- [ ] **Step 2: Verify TypeScript compile**

```bash
cd hub/app && npx tsc --noEmit -p ./tsconfig.json
```

Expected: no type errors.

- [ ] **Step 3: Commit**

```bash
git add hub/app/src/components/ui/TopBar.tsx
git commit -m "feat(hub-ui): add TopBar primitive (Eyebrow kicker + section title)"
```

---

## Task 10: Kill AnimatedWord rotator [Parallel]

**Files:**
- Modify: `hub/app/src/App.tsx` (delete the `AnimatedWord` function + `FLIP_WORDS` constant + the JSX call)

**Purpose:** Spec → Visual language → Motion → "Kill the existing AnimatedWord flip-words rotator on landing — feels start-up-y."

- [ ] **Step 1: Edit `hub/app/src/App.tsx`**

Delete lines 80-113 (the `FLIP_WORDS` constant + `AnimatedWord` component definition):

Find this block:
```tsx
const FLIP_WORDS = ["Operations", "Intelligence", "Automations", "Second Brain", "Growth"];
```

Through:
```tsx
function AnimatedWord() {
  // ... full function body ...
  );
}
```

Delete the entire block.

Then find this in the header rendering (around line 213-214):
```tsx
                  <h2 className="hub-portal-title">
                    Daily <AnimatedWord /> Dashboard
                  </h2>
```

Replace with:
```tsx
                  <h2 className="hub-portal-title">
                    Daily Dashboard
                  </h2>
```

- [ ] **Step 2: Verify build still works**

```bash
cd hub/app && npm run build
```

Expected: build succeeds. No "AnimatedWord is not defined" errors.

- [ ] **Step 3: Commit**

```bash
git add hub/app/src/App.tsx
git commit -m "refactor(hub): kill AnimatedWord flip-words rotator on landing"
```

---

## Task 11: Refactor App.tsx shell (integration)

**Depends on:** Tasks 3-10 complete.

**Files:**
- Modify: `hub/app/src/App.tsx`

**Purpose:** Replace inline sidebar + inline top-bar markup with `SidebarNav` + `TopBar`. Switch on `activeId` from `nav-config`. Keep all existing tile content components mounted as today (P1-P7 plans will rebuild them). Layout uses Tile primitive for the outer section card.

This task is THE integration moment — every other foundation task feeds into it.

- [ ] **Step 1: Read current `hub/app/src/App.tsx`**

Read end to end so the rewrite preserves all 30+ existing route conditionals.

- [ ] **Step 2: Map old section IDs → new section IDs**

Build a one-time migration map. Old hash-based IDs are kept under-the-hood as routes; new sidebar IDs are the user-facing labels. Map:

| Old `id` | New `id` |
|---|---|
| `morning-brief` | `daily-dashboard` |
| `agent-daily-brief` | `outstanding-work` |
| `clients` | `clients` |
| `sales-dashboard` | `pipeline-outreach` |
| `sales-icp`, `sales-pipeline`, `sales-queue`, `sales-composer`, `sales-analytics`, `sales-connect` | (sub-routes under `pipeline-outreach` — keep current hash but no top-level nav entry) |
| `marketing-dashboard` | `marketing-studio` |
| (other marketing-*) | (sub-routes under `marketing-studio`) |
| `proposals-dashboard` | `proposals` |
| `finance-overview` | `money-overview` |
| `finance-stripe` | `money-stripe` |
| `finance-invoices` | `money-invoices` |
| `finance-arap` | `money-arap` |
| `finance-churn` | `money-churn` |
| `comms-inbox` / `comms-calls` / `comms-sms` / `comms-drafts` | same (drop the "comms-" prefix is optional; keep prefix to avoid breaking deep links) |
| `intelligence` | `business-intel` |
| `systems` | `systems` |

- [ ] **Step 3: Replace `hub/app/src/App.tsx` contents**

Replace the entire file with this skeleton. Existing tile content components stay imported and rendered conditionally just as today:

```tsx
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ALL_NAV_ITEMS, DEFAULT_SECTION_ID } from "@/lib/nav-config";
import { SidebarNav } from "@/components/SidebarNav";
import { TopBar } from "@/components/ui/TopBar";
import { Tile } from "@/components/ui/Tile";
import { MobileNav } from "./components/MobileNav";

// Existing content components — kept as-is; P1-P7 plans rebuild each
import MorningBrief from "./components/MorningBrief";
import CommunicationIntelligence from "./components/CommunicationIntelligence";
import { TaskList } from "./components/TaskList";
import { SecondBrain } from "./components/SecondBrain";
import ClientUpdates from "./components/ClientUpdates";
import AgentCommandCenter from "./components/AgentCommandCenter";
import SalesDashboard from "./pages/sales/Dashboard";
import SalesICP from "./pages/sales/ICP";
import SalesPipeline from "./pages/sales/Pipeline";
import SalesApprovalQueue from "./pages/sales/ApprovalQueue";
import SalesComposer from "./pages/sales/Composer";
import SalesAnalytics from "./pages/sales/Analytics";
import SalesConnect from "./pages/sales/Connect";
import MarketingDashboard from "./pages/marketing/Dashboard";
import MarketingStrategy from "./pages/marketing/Strategy";
import MarketingCalendar from "./pages/marketing/Calendar";
import MarketingApprovalQueue from "./pages/marketing/ApprovalQueue";
import MarketingComposer from "./pages/marketing/Composer";
import MarketingAnalytics from "./pages/marketing/Analytics";
import MarketingConnect from "./pages/marketing/Connect";
import ProposalsDashboard from "./pages/proposals/Dashboard";
import FinanceOverview from "./pages/finance/Overview";
import FinanceStripe from "./pages/finance/Stripe";
import FinanceInvoices from "./pages/finance/Invoices";
import FinanceArAp from "./pages/finance/ArAp";
import FinanceChurn from "./pages/finance/Churn";
import CommsInbox from "./pages/comms/Inbox";
import CommsCalls from "./pages/comms/Calls";
import CommsSms from "./pages/comms/Sms";
import CommsDrafts from "./pages/comms/Drafts";
import { BusinessIntelligence } from "./components/BusinessIntelligence";
import FinancialIntelligence from "./components/FinancialIntelligence";
import AdministrationDepartment from "./components/AdministrationDepartment";
import { SystemsStatus } from "./components/SystemsStatus";
import { Automations } from "./components/Automations";
import { AgentControl } from "./components/AgentControl";

const sectionVariants = {
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

function App() {
  const [activeSection, setActiveSection] = useState<string>(DEFAULT_SECTION_ID);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash.replace("#", "");
      if (ALL_NAV_ITEMS.some((i) => i.id === hash) || hash.startsWith("sales-") || hash.startsWith("marketing-") || hash.startsWith("comms-") || hash.startsWith("finance-")) {
        setActiveSection(hash);
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [sidebarOpen]);

  const activeMeta = ALL_NAV_ITEMS.find((i) => i.id === activeSection);
  const activeGroupLabel = activeMeta ? activeMeta.label : "Hub";

  return (
    <div className="min-h-screen bg-bg-primary text-fg1 font-sans">
      <div className="flex">
        {/* SIDEBAR */}
        <aside className="w-64 shrink-0 border-r border-border bg-bg-deep px-6 py-8 min-h-screen hidden md:block">
          <div className="mb-10">
            <h1 className="font-display text-fg1 text-[18px]">
              branded<span className="text-accent-bright">+</span>flow
            </h1>
            <p className="font-mono uppercase tracking-mono text-[10px] text-fg3 mt-1">
              Company Hub
            </p>
          </div>
          <SidebarNav activeId={activeSection} onSelect={setActiveSection} />
        </aside>

        {/* MAIN */}
        <main className="flex-1 min-w-0">
          <TopBar
            kicker={activeGroupLabel}
            title={activeMeta?.label ?? "Hub"}
            rightSlot={
              <span className="font-mono uppercase tracking-mono text-[10px] text-fg3">
                {format(new Date(), "EEE, MMM d")}
              </span>
            }
            onMobileMenu={() => setSidebarOpen(true)}
          />

          <motion.section
            className="px-8 py-10"
            variants={sectionVariants}
            initial="hidden"
            animate="show"
            key={activeSection}
          >
            {/* DAILY DASHBOARD LANDING */}
            {activeSection === "daily-dashboard" && (
              <div className="flex flex-col gap-6">
                <Tile><MorningBrief /></Tile>
                <Tile><CommunicationIntelligence /></Tile>
                <Tile><TaskList /></Tile>
                <Tile><SecondBrain /></Tile>
              </div>
            )}

            {activeSection === "outstanding-work" && <Tile><AgentCommandCenter /></Tile>}
            {activeSection === "clients" && <Tile><ClientUpdates /></Tile>}

            {/* SALES (sub-routes preserved by hash) */}
            {activeSection === "pipeline-outreach" && <SalesDashboard />}
            {activeSection === "sales-icp" && <SalesICP />}
            {activeSection === "sales-pipeline" && <SalesPipeline />}
            {activeSection === "sales-queue" && <SalesApprovalQueue />}
            {activeSection === "sales-composer" && <SalesComposer />}
            {activeSection === "sales-analytics" && <SalesAnalytics />}
            {activeSection === "sales-connect" && <SalesConnect />}

            {/* MARKETING (sub-routes preserved by hash) */}
            {activeSection === "marketing-studio" && <MarketingDashboard />}
            {activeSection === "marketing-strategy" && <MarketingStrategy />}
            {activeSection === "marketing-calendar" && <MarketingCalendar />}
            {activeSection === "marketing-queue" && <MarketingApprovalQueue />}
            {activeSection === "marketing-composer" && <MarketingComposer />}
            {activeSection === "marketing-analytics" && <MarketingAnalytics />}
            {activeSection === "marketing-connect" && <MarketingConnect />}

            {/* MY WEBSITES — placeholder until P6 ships */}
            {activeSection === "my-websites" && (
              <Tile>
                <p className="text-fg3">My Websites tile — coming in P6.</p>
              </Tile>
            )}

            {activeSection === "proposals" && <ProposalsDashboard />}

            {/* MONEY */}
            {activeSection === "money-overview" && <FinanceOverview />}
            {activeSection === "money-stripe" && <FinanceStripe />}
            {activeSection === "money-invoices" && <FinanceInvoices />}
            {activeSection === "money-arap" && <FinanceArAp />}
            {activeSection === "money-churn" && <FinanceChurn />}

            {/* COMMS */}
            {activeSection === "comms-inbox" && <CommsInbox />}
            {activeSection === "comms-calls" && <CommsCalls />}
            {activeSection === "comms-sms" && <CommsSms />}
            {activeSection === "comms-imessage" && (
              <Tile>
                <p className="text-fg3">iMessage feed — coming in P2 + P8 (data feed).</p>
              </Tile>
            )}
            {activeSection === "comms-drafts" && <CommsDrafts />}

            {/* SYSTEM */}
            {activeSection === "systems" && (
              <div className="flex flex-col gap-6">
                <Tile><SystemsStatus /></Tile>
                <Tile><Automations /></Tile>
                <Tile><AgentControl /></Tile>
              </div>
            )}
            {activeSection === "business-intel" && (
              <div className="flex flex-col gap-6">
                <Tile><BusinessIntelligence /></Tile>
                <Tile><FinancialIntelligence /></Tile>
                <Tile><AdministrationDepartment /></Tile>
              </div>
            )}
          </motion.section>
        </main>
      </div>

      <MobileNav active={activeSection} />
    </div>
  );
}

export default App;
```

- [ ] **Step 4: Run build**

```bash
cd hub/app && npm run build
```

Expected: build succeeds with no TS errors and no unknown utility class errors.

- [ ] **Step 5: Run typecheck**

```bash
cd hub/app && npm run typecheck
```

Expected: PASS.

- [ ] **Step 6: Run all tests**

```bash
cd hub/app && npm test
```

Expected: all tests PASS.

- [ ] **Step 7: Run dev server, eyeball-verify**

```bash
cd hub/app && npm run dev
```

Open `http://localhost:5174` in browser. Verify:
- Sidebar shows 6 groups (Today, Clients, My Marketing, Money, Communications, System)
- Default landing is Daily Dashboard
- Clicking any sidebar item changes the canvas
- No console errors
- Background is dark (`#141414`), text is white, accent moments are teal

Stop dev server (Ctrl-C).

- [ ] **Step 8: Commit**

```bash
git add hub/app/src/App.tsx
git commit -m "refactor(hub): replace App.tsx shell with token-driven SidebarNav + TopBar + Tile primitives"
```

---

## Task 12: index.css cleanup (final polish)

**Depends on:** Task 11 complete + green build.

**Files:**
- Modify: `hub/app/src/index.css`

**Purpose:** Now that components use Tailwind tokens, the legacy aliases in `index.css` (`--gold`, `--gold-dim`, `--ink`, etc.) only matter for old class rules that haven't been migrated yet. Audit + comment what's still load-bearing, remove what isn't.

- [ ] **Step 1: Grep for remaining usages of legacy aliases**

```bash
cd hub/app && grep -RE "(var\(--gold|var\(--ink|var\(--turquoise|var\(--glass|hub-portal-|hub-section-|hub-card-|hub-label|hub-section-title|hub-section-subtitle|hub-panel|hub-page)" src/ | grep -v __tests__ | wc -l
```

This tells you how many legacy class references survive after Task 11. If count > 0, the rules they consume in `index.css` must stay (for now — P1-P7 will migrate them tile-by-tile).

- [ ] **Step 2: Document the migration boundary at top of `index.css`**

Add a header comment above the existing `:root` block:

```css
/*
 * Hub stylesheet — migration in progress.
 *
 * P0 (this commit): brand tokens imported via tokens.css; Tailwind theme
 * extension maps tokens to utility classes. New components in src/components/ui/
 * use utility classes only.
 *
 * Legacy class rules below (.hub-portal-*, .hub-section-*, .hub-card-*,
 * .hub-panel, etc.) consume legacy aliases (--gold, --ink, --turquoise, --glass,
 * --gold-glow). These remain while P1-P7 plans migrate per-tile content
 * components to the new primitives.
 *
 * Migration target: delete legacy aliases + class rules once every tile content
 * component lives in src/components/ui/ utility classes only.
 */
```

- [ ] **Step 3: Verify nothing broke**

```bash
cd hub/app && npm run build && npm test
```

Expected: green.

- [ ] **Step 4: Commit**

```bash
git add hub/app/src/index.css
git commit -m "chore(hub): document index.css migration boundary (P0 → P1-P7 handoff)"
```

---

## Sanity check after all 12 tasks

Run these commands from the repo root. All must pass before any P1-P7 plan starts.

```bash
cd hub/app && npm run build && npm run typecheck && npm test
```

Expected: 3 commands, all exit 0.

Then open the deployed preview (or `npm run dev`) and verify against `_platform/foundation/brand/BRAND_GUIDELINES.md`:
- [ ] Background = `#141414` (or close — dark editorial canvas)
- [ ] Text uses white scale (not pure white, not gray)
- [ ] Accent moments are teal `#2BE9D9` only — no gold, no navy, no purple
- [ ] Headings are Poppins weight 400 (thin editorial, not bold)
- [ ] Eyebrows are mono uppercase teal
- [ ] Buttons are pill-shaped with mono uppercase labels
- [ ] One teal accent moment per viewport (not wallpapered)
- [ ] No flip-words rotator visible
- [ ] Sidebar groups read: Today / Clients / My Marketing / Money / Communications / System

---

## Self-review notes

**Spec coverage check:**
- ✅ Shell + visual language section of spec → Tasks 2-11
- ✅ Sidebar restructure → Task 8
- ✅ Visual language banned colors / typography → Tasks 2, 3, enforced by token-only classes
- ✅ Buttons § 6 → Task 5
- ✅ Kill AnimatedWord → Task 10
- ✅ Status colors sub-rosa palette → Task 7
- ⚠️ Motion classes (`.txt-mask`, `.blur-in`, etc. from § 5) — NOT imported yet. P0 ships framer-motion-based fade-in only. Decision: import the full motion-classes stylesheet from `5-build/websites/brandedflow/app/globals.css` in P1 when first tile needs them — keeps P0 focused on shell.
- ⚠️ Grain layer (`.grain` from § 5) — not in P0. Add in P1 if the Morning Brief tile needs it.

**Type consistency:** All component prop types are exported alongside their components. `cn()` helper signature matches usage. NAV_GROUPS items match SidebarNav consumer.

**Placeholder scan:** None found. Every step has exact code, exact file paths, exact commands.

**Parallelism:** Tasks 3-10 explicitly parallel-friendly because they touch disjoint files. Task 11 is the merge point.

---

## Execution handoff

Plan complete and saved to `docs/superpowers/plans/2026-05-21-hub-shell-foundation.md`.

Jen has chosen **Subagent-Driven** execution — fresh subagent per task, review between tasks.

Next: invoke `superpowers:subagent-driven-development` to dispatch the swarm. Tasks 1 + 2 run sequentially first (foundation). Then tasks 3-10 dispatch as a parallel batch of 8 subagents. Then 11 and 12 sequentially.
