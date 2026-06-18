# Claude Code Master Prompt - branded+Flow Full Site Rebuild

Paste this into Claude Code after placing the directive files in the repo.

```text
You are rebuilding the branded+Flow public marketing website.

Read these files first:
- /directives/brand-source-of-truth.md
- /directives/site-creative-directive.md
- /directives/design-trash-bin.md

Hard rule:
Do not use the old Claude Design spec as build law. Use it only for approved logos, colors, typography, spacing, motion tokens, visual quirks, and brand assets.

Do not ask me to approve section by section.
Do not generate a generic agency, SaaS, dashboard, or AI startup site.
Do not give me strategy only.
Do not use vague marketing words.
Do not invent testimonials, stats, awards, logos, or case studies.

Build the full branded+Flow website system using:
- Ops by Noell-style plain-speak service-business positioning as structural inspiration only
- branded+Flow's own language
- newspaper editorial white space
- black-and-white luxury service-brand design
- classily placed cheeky images and graphics
- strong React motion
- motion-heavy, scroll-driven, frame-based interactions
- modern component patterns inspired by React Bits, Aceternity UI, Motion, and GSAP

Important visual phrase:
Not empty minimalism. Editorial white space with designed motion.

Before coding:
1. Inspect the repo.
2. Read package.json and lockfiles.
3. Identify current framework and installed animation/UI libraries.
4. Inspect existing components, routes, and style files.
5. Report what exists and what you will reuse.
6. Then implement.

Required pages:
1. Home
2. For Service Businesses
3. For Custom Home Builders
4. The branded+Flow System
5. Brand Build
6. CRM Contact Core
7. Field Flow
8. Legacy Loop
9. Pricing
10. Experience Leak Audit
11. Contact

Required reusable components:
- EditorialHero
- AnimatedRule
- SectionKicker
- EditorialImagePlate
- PullQuote
- StickyNarrative
- ProcessRail
- ModuleCard
- MotionBentoGrid
- LeakList
- ComparisonPlate
- CTAPlate
- PageTransition
- ReducedMotionProvider

Motion direction:
- one strong hero motion moment
- scroll-triggered reveals
- word-by-word headline reveals
- pinned narrative sections
- sticky editorial panels
- frame-by-frame transitions
- masked image reveals
- parallax image crops
- animated rule lines
- moving grid / coordinate details
- progress lines through process sections
- hover-reactive cards
- magnetic buttons
- cursor-aware cards
- animated plus signs / brackets / system marks
- staggered module reveals
- editorial captions that slide or lock into place
- calm premium motion after the hero

Hero motion example:
The page opens like an editorial spread assembling itself:
1. Headline locks into place
2. Thin grid lines draw across the page
3. Image mask reveals
4. Small labels/ticks animate in
5. CTA appears last
6. Background remains calm

Performance/accessibility:
- Respect prefers-reduced-motion.
- Keep important copy in the DOM.
- Do not hide meaning inside animation only.
- Do not over-animate mobile.
- Use transform and opacity where possible.
- Avoid heavy animation loops.
- Keep the build Netlify-safe.

Now build the full site from the clean directive files.
```
