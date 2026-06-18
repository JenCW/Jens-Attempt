# branded+Flow - Brand Source of Truth

## Purpose
Use this as the clean source of truth for branded+Flow design, voice, assets, and visual behavior. Do not use the old Claude Design spec as build law. Use old design materials only as raw storage for approved logos, colors, typography, spacing, motion tokens, and quirky details.

## Brand name
- Correct written form: `branded+Flow`
- Lowercase `branded`
- Capital `F` in `Flow`
- No spaces around the `+`
- Do not write: `Branded Flow`, `Branded+Flow`, `branded + flow`, or `branded +Flow`

## Tagline
`Brand. Automate. Nurture.`

Three beats. Periods included. Do not reorder.

## Core definition
We control how a builder is experienced, remembered, and talked about - turning finished homes into future introductions through a full lifecycle system anchored by the Legacy Loop.

## Core thesis
Custom builders and service-business owners do not need louder marketing. They need a better system around the work they already do.

## Core site phrase
`branded+Flow builds the system around the work.`

Builder version:
`branded+Flow builds the system around the build.`

## Brand feel
The site should feel like a sharp independent design newspaper for custom builders and owner-led service businesses: editorial, spacious, intelligent, visual, and alive.

It should feel like:
- Newspaper editorial
- Architecture magazine
- Premium motion studio
- Builder field notes translated into a clean operating system
- Founder-led service business with taste
- Slightly edgy
- Smart, not cute
- Classy, not sterile
- Bold, not loud

It should not feel like:
- SaaS dashboard
- Corporate agency template
- Empty minimalist luxury site
- Canva agency page
- Generic AI startup
- Gradient blob site
- Cute mascot brand
- Startup product page with fake dashboard cards

## Logo system
Approved uploaded assets:
- `assets/brandedFlow-wordmark-white.png`
- `assets/brandedFlow-wordmark-color.png`
- `assets/brandedFlow-wordmark-ink.png`
- `assets/brandedFlow-wordmark-light.png`
- `assets/brandedFlow-plus-gradient.png`
- `assets/brandedFlow-plus-white.png`

Logo rules:
- One lockup: `branded+Flow`
- `branded` = thin, tight, quiet
- `Flow` = heavier, stronger
- `+` = the only glyph that may carry the gradient
- Do not recolor, outline, shadow, stretch, or add effects to the lockup
- Do not apply the gradient to the full wordmark

## Color system
Dark-first neutral scale:
- Primary dark: `#141414`
- Elevated dark: `#1C1C1A`
- Soft dark: `#242422`
- Deep dark: `#0E0E0E`
- Footer black: `#0A0A0A`
- Editorial white: `#F7F4EE`
- Paper white: `#FBFAF5`
- Soft paper: `#EFEAE1`

Text on dark:
- Primary: `rgba(255,255,255,.98)`
- Secondary: `rgba(255,255,255,.82)`
- Muted: `rgba(255,255,255,.60)`
- Faint: `rgba(255,255,255,.40)`

Ink on light:
- Primary: `#111111`
- Secondary: `rgba(17,17,17,.76)`
- Muted: `rgba(17,17,17,.56)`
- Faint: `rgba(17,17,17,.32)`

Teal accent family:
- Flat teal: `#21B9B2`
- Hover teal: `#1CA19E`
- Bright teal: `#2BE9D9`
- Light teal: `#80F2E8`
- Deep teal: `#094856`

Signature gradient:
```css
linear-gradient(315deg,#094856 0%,#147D81 22%,#2BE9D9 50%,#20B4AE 78%,#094856 100%)
```

Accent usage:
- Use teal as punctuation, not wallpaper
- Good uses: `+` glyph, hairlines, ticks, brackets, small emphasized phrases, hover states, active states, tiny motion details
- Avoid large teal backgrounds unless used for one deliberate CTA or system moment
- Never introduce red, purple, orange, rainbow, or generic AI blue/purple gradients

## Typography
Primary type:
- `Poppins`
- Use for display, headings, body, buttons, and UI

Mono type:
- `JetBrains Mono`
- Use for eyebrows, labels, counters, system notes, timestamps, editorial coordinates, captions, and small uppercase markers

Type behavior:
- Typography carries most of the design
- Big type, tight tracking, large whitespace
- Body copy should feel editorial and readable
- Emphasis = flat bright teal, not italic
- No serif unless Jen explicitly approves
- No emoji

Suggested scale:
- Display: `clamp(76px, 10vw, 148px)`
- H1: `clamp(58px, 8vw, 112px)`
- H2: `clamp(42px, 5.5vw, 78px)`
- H3: `clamp(30px, 3vw, 46px)`
- Body large: `clamp(20px, 1.5vw, 24px)`
- Body: `clamp(17px, 1.15vw, 20px)`
- Label: `clamp(12px, .9vw, 14px)`

## Editorial layout system
Use newspaper/editorial white space, not empty minimalism.

Rules:
- Strong white space
- Oversized editorial type
- Sharp columns
- Hairline rule dividers
- Pull quotes
- Caption-style notes
- Side labels
- Small cheeky visual details
- Section numbers
- Editorial image crops
- Occasional broken grid moments
- Thin graphic marks that draw the eye through the page

Approved graphic vocabulary:
- Plus signs
- Brackets
- Tick marks
- Coordinates
- Labels
- Stamps
- Directional lines
- Leader lines
- Crosshairs
- Dashed rings
- Process rails
- Framed panels
- Registration marks
- Numbered plates

Avoid:
- Decorative clutter
- Random icons
- Emoji icons
- Rounded SaaS blobs
- Colorful cards everywhere
- Fake dashboards
- AI brain graphics

## Layout and spacing tokens
- 4px base spacing system
- Large section rhythm
- Rich whitespace is a design feature
- Keep layouts sharp, gridded, and editorial
- Break the symmetric grid at least once per page
- Use hairline dividers at low opacity

Key layout tokens:
- Content max: `1100px`
- Wide content: `1320px`
- Editorial wide: `1440px`
- Narrow content: `720px`
- Reading column: `680px`
- Large section rhythm: `clamp(96px, 12vw, 180px)`
- Airy section rhythm: `clamp(140px, 16vw, 280px)`

## Radius and shape
- Rectangular
- Plated
- Small radii only
- Nothing softer than necessary

Radius tokens:
- Small: `2px`
- Medium: `6px`
- Large: `12px`
- Pill: `999px`, only for labels or tiny status chips

## Imagery direction
Images should be used sparingly but intentionally.

Use:
- One strong hero/editorial image moment
- Occasional architectural or build-process images
- Classily placed cheeky supporting visuals
- Cropped details instead of obvious stock photos
- Framed images that feel like editorial plates
- Black-and-white or desaturated treatments with small teal accents

Avoid:
- Stocky smiling business people
- Generic laptop meetings
- Fake dashboards
- Generic AI graphics
- Overdecorated collage mess
- Builder cliches unless used with restraint

Preferred image treatments:
```css
filter: saturate(.82) contrast(1.08) brightness(.88);
```
Optional teal tint: 10-18%.

Preferred crops:
- 4:5 portrait
- 16:9 wide editorial plate
- Thin horizontal crop
- Detail crop with caption

## Motion identity
Motion is a major part of the branded+Flow experience. The site should feel scroll-driven, cinematic, frame-based, and alive.

Brand ease:
```css
cubic-bezier(0.22, 1, 0.36, 1)
```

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
- Not cheesy
- Not animation for animation's sake

Approved signature gestures:
- Hero editorial spread assembly
- Text reveal / word reveal
- Thin grid lines drawing across the page
- Masked image reveals
- Pinned narrative sections
- Sticky editorial panels
- Frame-by-frame section transitions
- Parallax image crops
- Animated rule lines
- Moving grid or coordinate details
- Progress rails through process sections
- Hover-reactive cards
- Magnetic buttons
- Cursor-aware cards
- Animated plus signs, brackets, and system marks
- Staggered module reveals
- Captions sliding or locking into place
- Dashed-ring flywheel
- Leader-line draws
- Flow-ring movement
- Gradient flow inside the plus only

Hero motion example:
The page opens like an editorial spread assembling itself:
1. Wordmark or headline locks into place
2. Thin lines draw across the grid
3. Image mask reveals
4. Small labels/ticks animate in
5. CTA appears last
6. Background remains calm

After the hero:
- Problem sections feel like evidence being revealed
- System sections feel like pieces connecting
- Module sections feel tactile and interactive
- Legacy Loop should feel like momentum closing the circle

## Motion implementation rules
Use Motion/Framer Motion for:
- text reveals
- page transitions
- card interactions
- hover states
- scroll-linked polish

Use GSAP for:
- pinned sections
- timeline-heavy hero
- scroll narrative
- frame-based transitions

Use React Bits / Aceternity-style components only when they serve the editorial direction. Do not drop in flashy components just because they look cool.

Accessibility:
- Respect `prefers-reduced-motion`
- Keep all meaning visible in the DOM
- Do not hide important copy inside animation only
- Reduce animation intensity on mobile
- Avoid heavy animation loops
- Prefer transform and opacity

## Voice rules
- Plain
- Direct
- Human
- Builder/service-owner specific
- Calm authority
- Specific over abstract
- No hype
- No fake proof
- No corporate polish
- No marketing-speak

Automation is acceptable. Do not lead with AI everywhere.

Point of view:
- `You` = the owner
- `We` = branded+Flow
- `I` = Jen/founder voice only

Avoid:
- Exclamation points
- Emoji
- Rhetorical-question overload
- Generic SaaS words like `streamline`, `optimize`, `unlock`, `empower`, `innovative`, `seamless`, `scalable`, `cutting-edge`, `transformative`, `frictionless`

## Canonical lines
Keep unless Jen changes them:
- `Brand. Automate. Nurture.`
- `The work is good. The system around it is leaking.`
- `Good work should not disappear after the job is done.`
- `Most referral opportunities never announce themselves. They just fade.`
- `The client does not only remember the finished result. They remember how it felt to get there.`
- `The finished project should keep building trust after it is done.`
- `This is not another system you have to babysit.`
- `branded+Flow builds the system around the work.`
