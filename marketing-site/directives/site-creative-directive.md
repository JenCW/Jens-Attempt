# branded+Flow - Site Creative Directive

## Purpose
This is the build law for the branded+Flow website. Claude Code must read this before touching copy, design, components, animation, or page structure.

Use the old Claude Design spec only for approved assets and tokens. Do not let the old spec control strategy, copy, page order, or implementation.

## The site job
Make branded+Flow instantly understandable to owner-led service businesses and custom builders by showing the real leak:

The owner is doing the work, but the business moments around the work are getting missed.

branded+Flow builds the system around those moments so leads, clients, follow-up, proof, reviews, referrals, and next steps stop depending on memory.

## Audience
Primary:
- Owner-led service businesses
- Trades and home-service businesses first
- Custom builders / remodelers as the strongest first-market example

Use builders as the sharpest vertical page. Do not make every page feel trapped in one niche unless the page is specifically for custom builders.

## Positioning thesis
`branded+Flow builds the system around the work.`

Expanded:
The business owner is already doing the hard part. The problem is that the work is not being captured, organized, followed up, made visible, remembered, or turned into future opportunity.

Builder-specific:
`branded+Flow builds the system around the build.`

## Relationship to Ops by Noell
Use Ops by Noell as structural inspiration only. Do not copy wording.

Capture the pattern:
- Name the real-life trap
- Show the invisible leak
- Explain the system in plain English
- Make each service part have one clear job
- Make done-for-you feel believable
- Explain pricing as “what level of help do you need,” not just numbers

branded+Flow translation:
`While you are doing the work, branded+Flow keeps the business moments around it from slipping.`

Builder-specific:
`While you are finishing the house, your next client is already deciding who to trust.`

Service-business version:
`While you are serving the client in front of you, the next one is already deciding who to trust.`

## Offer architecture
Use the four public modules as the site architecture:

1. **Brand Build**
   - Clarifies what the business does, why it is trusted, and why someone should choose it.
   - Turns reputation, taste, process, story, proof, and voice into a usable brand system.

2. **CRM Contact Core**
   - Organizes leads, clients, past clients, partners, referral sources, and next steps.
   - Stops important people from living in texts, inboxes, notebooks, memory, and half-used tools.

3. **Field Flow**
   - Creates cleaner client communication while the work is happening.
   - Updates, handoffs, status moments, internal notes, and client confidence.

4. **Legacy Loop**
   - Turns finished work into reviews, referrals, project stories, relationship nurture, and future introductions.
   - This is the signature concept.

## Optional capabilities from old spec
The old design system uses five pillars:
- Answer
- Triage
- Follow-up
- Visibility
- The Hub

Use these only as functional capabilities inside the four modules:
- Answer -> CRM Contact Core / Field Flow
- Triage -> CRM Contact Core
- Follow-up -> Legacy Loop
- Visibility -> Brand Build / Legacy Loop
- The Hub -> internal delivery layer / Client Portal / operating visibility

## Required pages
Build the full site as one system, not section-by-section.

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

## Global visual direction
Use the brand-source-of-truth exactly.

The site must feel like:
- Newspaper editorial
- Architecture magazine
- Premium motion studio
- Broadsheet / set-of-plans clarity
- Black-and-white luxury service brand
- Sharp founder-led operating system
- Spacious but not empty
- Motion-heavy but not chaotic

The site must not feel like:
- SaaS template
- AI dashboard
- Startup landing page
- Canva agency site
- Generic luxury minimalism
- Gradient blob site
- Corporate consulting deck

Key phrase:
`Not empty minimalism. Editorial white space with designed motion.`

## Global animation direction
Motion is not decoration. Motion is the storytelling layer.

Use:
- Scroll-triggered section reveals
- Word-by-word headline reveals
- Pinned narrative sections
- Sticky editorial panels
- Frame-by-frame transitions
- Masked image reveals
- Parallax image crops
- Animated rule lines
- Moving grid / coordinate details
- Progress lines through process sections
- Hover-reactive cards
- Magnetic buttons
- Subtle cursor-aware card movement
- Section transitions that feel designed, not templated
- Animated plus signs / brackets / system marks
- Staggered module reveals
- Editorial captions that slide or lock into place

Motion should feel:
- Intentional
- Premium
- Modern
- Slightly unexpected
- Smooth
- Controlled
- Wow-provoking
- Not bouncy
- Not gimmicky
- Not startup-cheesy
- Not animation-for-animation's-sake

Use Motion/Framer Motion for:
- text reveals
- card interactions
- page transitions
- hover states
- scroll-linked polish

Use GSAP for:
- pinned sections
- timeline-heavy hero
- scroll narrative
- frame-based transitions

Use React Bits / Aceternity-style components only when they serve the editorial direction.

Accessibility:
- Respect `prefers-reduced-motion`
- Keep important meaning visible in the DOM
- Do not hide important copy inside animation only
- Reduce animation intensity on mobile
- Avoid heavy animation loops
- Prefer transform and opacity
- Keep the build Netlify-safe

## Shared section/component system
Create reusable components:
- `EditorialHero`
- `AnimatedRule`
- `SectionKicker`
- `EditorialImagePlate`
- `PullQuote`
- `StickyNarrative`
- `ProcessRail`
- `ModuleCard`
- `MotionBentoGrid`
- `LeakList`
- `ComparisonPlate`
- `CTAPlate`
- `PageTransition`
- `ReducedMotionProvider`

## Page strategy

### 1. Home
Goal: Explain the whole business fast.

H1 option:
`The system around the work.`

Alternate H1:
`While you are doing the work, the next client is already deciding who to trust.`

Sections:
1. Editorial hero with strong motion moment
2. The invisible leak
3. Why good work is not enough by itself
4. The system around the work
5. Four module cards
6. How it works process rail
7. Legacy Loop preview
8. Final CTA

Motion:
- Hero assembles like a newspaper spread
- Lines draw in
- Headline locks into place
- Image mask reveal
- Module cards respond to cursor/hover

### 2. For Service Businesses
Goal: Broaden the offer without going generic.

H1:
`The work is good. The system around it is leaking.`

Sections:
1. Owner doing the work
2. Business moments getting missed
3. Where future work gets lost
4. Calls, follow-up, proof, reviews, referrals, and next steps
5. What branded+Flow builds
6. What it feels like after it is working
7. CTA

Motion:
- Evidence cards reveal as the user scrolls
- Sticky side label: `THE LEAK`
- Process line connects the missed moments

### 3. For Custom Home Builders
Goal: Speak directly to Jen's strongest market.

H1:
`While you are finishing the house, your next client is already deciding who to trust.`

Sections:
1. The builder trap
2. The invisible trust leak
3. Why referrals cannot depend on luck
4. What gets built around the project
5. Brand Build / CRM Contact Core / Field Flow / Legacy Loop
6. CTA

Motion:
- Architectural image plates
- Project timeline rail
- Referral loop animation

### 4. The branded+Flow System
Goal: Explain the full operating system.

H1:
`Four parts. One connected business system.`

Sections:
1. System overview
2. Brand Build
3. CRM Contact Core
4. Field Flow
5. Legacy Loop
6. How the pieces connect
7. CTA

Motion:
- Pinned section where each module locks into a system diagram
- Lines connect modules
- Plus mark acts as connection point

### 5. Brand Build
Goal: Explain brand as trust, not decoration.

H1:
`Before they call you, they are already deciding if they trust you.`

Sections:
1. Why service brands feel unclear
2. What Brand Build creates
3. Message
4. Visual trust layer
5. Website direction
6. Proof and project story structure
7. CTA

Motion:
- Typography and message fragments assemble into a clear brand plate
- Before/after copy clarity panel

### 6. CRM Contact Core
Goal: Explain contact, lead, and referral organization.

H1:
`Future work should not live in texts, inboxes, and memory.`

Sections:
1. The scattered contact problem
2. Leads
3. Clients
4. Past clients
5. Partners and referral sources
6. Follow-up reminders
7. CTA

Motion:
- Scattered labels gather into a clean contact map
- Lines route to next-step states

### 7. Field Flow
Goal: Explain client experience during the work.

H1:
`Clients remember how it felt to get there.`

Sections:
1. Communication gaps
2. Project touchpoints
3. Update rhythm
4. Handoff moments
5. Client confidence
6. CTA

Motion:
- Timeline cards pin and advance on scroll
- Status notes slide into place like field notes

### 8. Legacy Loop
Goal: Make this the signature offer.

H1:
`Good work should not disappear after the final walkthrough.`

Broader H1:
`Good work should not disappear after the job is done.`

Sections:
1. Post-project silence
2. Review capture
3. Referral prompts
4. Project story system
5. Past-client nurture
6. Finished work creating future introductions
7. CTA

Motion:
- Dashed-ring flywheel
- Loop closes as the user scrolls
- Past client to referral to new opportunity path animates

### 9. Pricing
Goal: Explain offer levels by need and maturity.

H1:
`Choose the level of system your business needs now.`

Sections:
1. Foundation
2. Flow System
3. Legacy Loop
4. Elevate
5. What is included
6. What is not included
7. CTA

Do not publish fake dollar amounts unless Jen provides current pricing.

Motion:
- Pricing plates slide in like editorial classified blocks
- Highlighted plan uses subtle moving border, not loud glow

### 10. Experience Leak Audit
Goal: Convert visitors into the first-step action.

H1:
`Find where trust, follow-up, and referrals are leaking.`

Sections:
1. What gets reviewed
2. Website clarity
3. Lead handling
4. Client experience
5. Past-client follow-up
6. Referral system
7. What they receive
8. CTA

Motion:
- Checklist/review marks draw in
- Leak points appear like annotated field notes

### 11. Contact
Goal: Simple conversion.

H1:
`Let's map the system around your work.`

Sections:
1. Short intro
2. Contact form
3. Who this is for
4. What happens next

Motion:
- Minimal, calm, final-page confidence
- No overbuilt animation here

## CTAs
Primary CTA:
`Map My System`

Builder-specific CTA:
`Map My Builder System`

Audit CTA:
`Find My Leaks`

Secondary CTA:
`See How It Works`

## Copy rules
Use plain language.

Use lines like:
- `The work is good. The system around it is leaking.`
- `Good work should not disappear after the job is done.`
- `Most referral opportunities never announce themselves. They just fade.`
- `The client does not only remember the finished result. They remember how it felt to get there.`
- `The finished project should keep building trust after it is done.`
- `This is not another system you have to babysit.`
- `We build the operating layer around the work you are already doing.`

Do not use:
- `marketing agency`
- `AI-powered transformation`
- `unlock`
- `streamline`
- `optimize`
- `empower`
- `innovative`
- `seamless`
- `scalable`
- `cutting-edge` in public-facing copy
- fake dashboards
- fake testimonials
- fake stats

## Technical build path
Preferred stack:
- React + Vite or existing repo framework
- Tailwind CSS
- Motion / Framer Motion
- GSAP for pinned/timeline sections only
- React Bits / Aceternity-inspired components only when useful

Before coding in existing repo:
1. Inspect `README.md`
2. Inspect `package.json`
3. Inspect lockfiles
4. Inspect app/page structure
5. Inspect components
6. Inspect style/theme files
7. Inspect existing brand/content docs
8. Reuse existing components when possible
9. Then implement

## Hard stops
Do not:
- Generate a strategy document only when asked to build
- Ask Jen to approve section by section
- Revert to generic AI front-office-only language
- Make the site all about residential remodelers unless the page is builder-specific
- Remove Jen's plain voice
- Invent testimonials, logos, awards, stats, or client results
- Use dashboard/control-panel visuals unless the actual product requires it
- Make it plain minimal with no designed motion
- Use flashy components that fight the editorial system
