# Enzo Mortgages — Brand & Design Guide

**Last Updated:** January 2025  
**Purpose:** Design guidelines for all marketing materials, ads, and campaigns

---

## 🎨 BRAND IDENTITY

### Tagline
> **"The Ferrari of Home Loans"**
> **"Trust Is A Luxury Everyone Deserves"**

### Brand Personality
- **Premium but Accessible** — Luxury service at competitive rates
- **Fast & Confident** — Ferrari speed, 21-day closings
- **Trustworthy** — Transparent, responsive, human
- **Modern & Clean** — Not stuffy "bank" vibes

### Voice & Tone
- Confident, not arrogant
- Friendly, not casual
- Expert, not jargon-heavy
- Urgent, not pushy

---

## 🎨 COLOR PALETTE

### Primary Colors

| Color | HSL | HEX | RGB | Use |
|-------|-----|-----|-----|-----|
| **Enzo Teal** | 175° 60% 42% | `#2FA99F` | 47, 169, 159 | Primary CTAs, headers, brand accent |
| **Enzo Teal Dark** | 173° 80% 40% | `#148F85` | 20, 143, 133 | Hover states, emphasis |
| **Enzo Teal Light** | 175° 40% 85% | `#C5E8E5` | 197, 232, 229 | Backgrounds, highlights |

### Secondary Colors

| Color | HSL | HEX | RGB | Use |
|-------|-----|-----|-----|-----|
| **Charcoal** | 0° 0% 9% | `#171717` | 23, 23, 23 | Body text, dark backgrounds |
| **Dark Surface** | 0° 0% 4% | `#0A0A0A` | 10, 10, 10 | Dark section backgrounds |
| **Light Gray** | 0° 0% 98% | `#FAFAFA` | 250, 250, 250 | Light backgrounds |
| **Medium Gray** | 0° 0% 45% | `#737373` | 115, 115, 115 | Muted text |
| **Border Gray** | 0° 0% 91% | `#E8E8E8` | 232, 232, 232 | Borders, dividers |

### Accent Colors

| Color | HSL | HEX | RGB | Use |
|-------|-----|-----|-----|-----|
| **Orange/Gold** | 27° 87% 50% | `#F59E0B` | 245, 158, 11 | Highlights, badges, urgency |
| **Success Green** | 142° 71% 45% | `#22C55E` | 34, 197, 94 | Success states |
| **Error Red** | 0° 84% 60% | `#EF4444` | 239, 68, 68 | Errors, alerts |

### Gradients

```css
/* Primary Gradient - CTAs */
background: linear-gradient(135deg, #2FA99F 0%, #148F85 100%);

/* Dark Section Gradient */
background: linear-gradient(180deg, #0A0A0A 0%, #171717 100%);

/* Light Overlay */
background: linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(47,169,159,0.05) 100%);
```

---

## 📝 TYPOGRAPHY

### Font Families

| Font | Use | Weights |
|------|-----|---------|
| **Montserrat** | Headlines, display text | 600 (Semibold), 700 (Bold) |
| **Inter** | Body text, UI elements | 400 (Regular), 500 (Medium), 600 (Semibold) |

### Type Scale

| Element | Font | Size | Weight | Line Height |
|---------|------|------|--------|-------------|
| H1 | Montserrat | 48-64px | 700 | 1.1 |
| H2 | Montserrat | 36-42px | 700 | 1.2 |
| H3 | Montserrat | 24-30px | 600 | 1.3 |
| H4 | Montserrat | 20-24px | 600 | 1.4 |
| Body Large | Inter | 18px | 400 | 1.6 |
| Body | Inter | 16px | 400 | 1.6 |
| Body Small | Inter | 14px | 400 | 1.5 |
| Caption | Inter | 12px | 500 | 1.4 |
| Button | Inter | 16px | 600 | 1 |

### Example Headlines
```text
WRONG: "Check Out Our Great Mortgage Rates!"
RIGHT: "Stop Waiting. Start Living."

WRONG: "Apply For A Loan Today"
RIGHT: "See Your Real Numbers in 60 Seconds"

WRONG: "Contact Us For More Information"
RIGHT: "Talk to Enzo — 15-Minute Callback Guarantee"
```

---

## 🔘 BUTTONS & CTAs

### Primary Button (Enzo Teal)
```css
background: #2FA99F;
color: white;
padding: 16px 32px;
border-radius: 8px;
font-family: Inter;
font-weight: 600;
font-size: 16px;
box-shadow: 0 4px 6px rgba(47, 169, 159, 0.25);

/* Hover */
background: #148F85;
transform: translateY(-1px);
box-shadow: 0 6px 12px rgba(47, 169, 159, 0.3);
```

### Secondary Button (Outline)
```css
background: transparent;
color: #2FA99F;
border: 2px solid #2FA99F;
padding: 14px 30px;
border-radius: 8px;
font-family: Inter;
font-weight: 600;
font-size: 16px;

/* Hover */
background: #2FA99F;
color: white;
```

### Ghost Button (Text only)
```css
background: transparent;
color: #2FA99F;
padding: 8px 16px;
font-family: Inter;
font-weight: 600;
font-size: 14px;
text-decoration: underline;

/* Hover */
color: #148F85;
```

### Standard CTA Labels
| Label | Use | Route |
|-------|-----|-------|
| "See my real numbers" | Application/quote | `/apply` |
| "Explore my options" | Calculator/discovery | `/tools/calculator` |
| "Talk to Enzo" | Contact/phone | `/contact` or `tel:+19495220606` |
| "Get Pre-Approved" | Pre-approval flow | `/apply` |
| "Check My Rate" | Refinance calculator | `/refinance-check` |

---

## 📐 SPACING & LAYOUT

### Spacing Scale
```text
4px  - xs (tight spacing)
8px  - sm (element spacing)
16px - md (component spacing)
24px - lg (section padding)
32px - xl (large gaps)
48px - 2xl (section margins)
64px - 3xl (major sections)
```

### Container Widths
- **Max content width:** 1280px
- **Narrow content:** 720px (for readability)
- **Side padding:** 24px (mobile), 48px (desktop)

### Border Radius
- **Buttons:** 8px
- **Cards:** 12px
- **Modals:** 16px
- **Inputs:** 6px

---

## 🖼️ IMAGERY GUIDELINES

### Photography Style
- **Subjects:** Diverse families, homes, happy moments
- **Tone:** Warm, aspirational, authentic
- **Avoid:** Stock-looking, stiff, overly corporate
- **Color treatment:** Slightly warm, high contrast, vibrant

### Image Treatments
```css
/* Hero images - slight teal overlay */
filter: brightness(0.95);
mix-blend-mode: multiply;
background: linear-gradient(to bottom, rgba(47,169,159,0.1), transparent);

/* Dark section images */
filter: brightness(0.8) contrast(1.1);
```

### Icons
- **Style:** Line icons, 2px stroke
- **Color:** Enzo Teal on light, White on dark
- **Size:** 24px standard, 32px featured

---

## 📱 AD CREATIVE GUIDELINES

### Facebook/Instagram Ads

**Image Specs:**
- Single image: 1080x1080 (1:1) or 1080x1350 (4:5)
- Carousel: 1080x1080 per card
- Story: 1080x1920 (9:16)

**Design Rules:**
1. Enzo Teal as dominant color or accent
2. Montserrat for headlines (large, bold)
3. Max 20% text coverage (Meta guidelines)
4. Logo in bottom corner (not too large)
5. Clear CTA button visible

**Template Structure:**
```text
┌─────────────────────────────┐
│                             │
│   HEADLINE (Montserrat)     │
│   2-3 lines max             │
│                             │
│   ┌───────────────────┐     │
│   │   HERO IMAGE      │     │
│   │   or GRAPHIC      │     │
│   └───────────────────┘     │
│                             │
│   [CTA Button - Teal]       │
│                             │
│   enzo logo ─────────  🏠   │
└─────────────────────────────┘
```

### Landing Page Design

**Hero Section:**
- Dark background (#0A0A0A) with teal accents
- Large headline (Montserrat Bold)
- Subhead explaining offer
- Single CTA button
- Trust badges (2000+ families, 500+ reviews)

**Form Section:**
- Light background or card
- Minimal fields (Name, Email, Phone, +1-2)
- Teal submit button
- "No credit pull" reassurance

**Social Proof:**
- Star ratings
- Testimonial quotes
- "As seen in" logos (if available)

---

## ✅ BRAND DO'S AND DON'TS

### DO ✅
- Use "Enzo" not "Enzo Mortgages" in casual contexts
- Lead with benefits, not features
- Use numbers (21-day, 15-minute, $0)
- Create urgency without being sleazy
- Show real people, real homes
- Keep forms short

### DON'T ❌
- Use "low rates" as the main selling point (everyone says that)
- Use generic stock photos
- Use all caps for body text
- Use more than 2 fonts
- Use busy backgrounds behind text
- Hide the phone number

---

## 📞 CONTACT & SOCIAL

**Phone:** (949) 522-0606  
**Website:** enzomortgages.com  
**Tagline:** The Ferrari of Home Loans

---

## 🎯 CAMPAIGN-SPECIFIC GUIDELINES

### Rate Drop Guarantee Campaign
- **Primary color:** Enzo Teal
- **Accent:** Gold/Orange for "guarantee" badge
- **Imagery:** Happy families + house keys
- **Tone:** Confident, reassuring
- **Key number:** "1%" (rate drop threshold)

### Refinance Campaign  
- **Primary color:** Enzo Teal
- **Accent:** Green for "savings" messaging
- **Imagery:** Calculator/money visuals
- **Tone:** Educational, helpful
- **Key number:** "$400+/month savings"

### First-Time Buyer Campaign
- **Primary color:** Enzo Teal
- **Accent:** Warm orange for friendly feel
- **Imagery:** Young couples, first homes
- **Tone:** Encouraging, supportive
- **Key number:** "60 seconds" (no credit pull)

---

*This guide should be used for all Enzo Mortgages marketing materials. When in doubt, default to clean, premium, and trustworthy.*
