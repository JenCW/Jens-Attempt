# Enzo Mortgages Conversion Platform Transformation Blueprint
## Execution Date: January 13, 2026
## Timeline: Complete Tonight

---

## Executive Summary

**Objective**: Transform EnzoMortgages.com from 7.5/10 to 9/10+ conversion platform through strategic architectural improvements and content expansion.

**Critical Constraint**: PRESERVE all existing design, tools, and aesthetics. Client loves the look and feel. Changes are for CONVERSION OPTIMIZATION ONLY.

**Scope**: 3 phases executed in single night session
- Phase 1: Critical conversion bleed fixes
- Phase 2: Enhanced conversion engine
- Phase 3: Market authority & content expansion

---

## Existing Assets to PRESERVE & ENHANCE

### ✅ Existing Tools (Keep & Enhance):
1. **LiveRates.tsx** - Fix data source, add real rates
2. **MultiStepLoanForm.tsx** - Enhance with better flow
3. **RefinanceLeadCalculator.tsx** - Keep as-is, ensure visible
4. **MortgageCalculator.tsx** - Keep as-is
5. **InvestorCalculator.tsx** - Keep as-is
6. **CalculatorSection.tsx** - Keep as-is
7. **ValuationForm.tsx** - Keep as-is
8. **ApplyForm.tsx** - Keep as-is
9. **QuickLeadForm.tsx** - Keep as-is

### ✅ Design Elements to PRESERVE:
- Current color scheme and branding
- Typography and spacing
- Component styles (FlipCard, TrustMarquee, etc.)
- Animation patterns
- Layout structure
- Navigation design (Header/Footer)
- Mobile responsive design

### 🎯 What We're ADDING (Not Replacing):
- Real-time rate data integration
- Additional pages (About, Loan Programs, Blog)
- Education content (blog posts, guides)
- Additional calculators (Rent vs Buy, Affordability)
- Enhanced social proof widgets
- Better CTA microcopy
- Trust signal clarifications

---

## Phase 0: Architectural Foundation - Two-System Architecture ⚡ CRITICAL

### The Core Problem (From Strategic Blueprint)

**Current State**: The site is a "confused system" that mashes together two incompatible purposes:
- **Marketing Website** (exploration, SEO, education)
- **Conversion Funnels** (immediate action, lead capture)

This creates decision paralysis and actively bleeds conversions.

### The Solution: Strict Architectural Separation

**System 1: Marketing Website** (Full Navigation)
- Purpose: Credibility, discovery, education, SEO
- Pages: Home, About, Loan Programs, Resources/Blog, Contact
- Navigation: Full header + footer navigation
- User Journey: Exploratory, educational
- Goal: Build trust, educate, drive organic traffic

**System 2: Conversion Funnels** (No Navigation)
- Purpose: Capture ONE specific stream of intent
- Pages: All `/landing/*` pages (VA, Buying, Refinance, Cash-Out, Investment)
- Navigation: **LOGO + PHONE ONLY** (header), NO footer
- User Journey: Linear, inevitable, focused
- Goal: Convert specific intent → lead

### Implementation: Landing Page Navigation Removal

**Critical Action**: Remove ALL navigation from landing pages to eliminate escape paths.

**Landing Pages to Modify**:
1. `/landing/va-loan/page.tsx`
2. `/landing/buying/page.tsx`
3. `/landing/refinance/page.tsx`
4. `/landing/cash-out/page.tsx`
5. `/landing/investment/page.tsx`

**Changes to Each Landing Page**:

1. **Remove Full Header Navigation**:
   ```tsx
   // BEFORE: Full header with navigation
   <Header />

   // AFTER: Minimal header (logo + phone only)
   <header className="fixed top-0 w-full z-50 bg-background/95 backdrop-blur">
     <div className="container flex justify-between items-center py-4">
       <Link href="/">
         <Image src="/logo.svg" alt="Enzo Mortgages" width={180} height={50} />
       </Link>
       <a href="tel:+1234567890" className="flex items-center gap-2 text-lg font-semibold">
         <Phone className="w-5 h-5" />
         (123) 456-7890
       </a>
     </div>
   </header>
   ```

2. **Remove Footer Completely**:
   ```tsx
   // BEFORE: Full footer with links
   <Footer />

   // AFTER: Minimal legal compliance only
   <footer className="py-8 text-center text-sm text-muted-foreground">
     <p>NMLS #1984772 | Equal Housing Lender | Licensed in CA, AZ, NV</p>
     <p className="mt-2">
       <Link href="/privacy" className="hover:underline">Privacy</Link> |
       <Link href="/terms" className="hover:underline">Terms</Link>
     </p>
   </footer>
   ```

3. **Create Conversion-Focused Layout**:
   - Hero section with ONE clear CTA
   - Benefits section (3-4 key benefits)
   - MultiStepLoanForm (primary conversion tool)
   - Social proof (reviews, testimonials)
   - FAQ section (address objections)
   - Final CTA (repeated primary action)
   - Minimal footer (legal only)

**Why This Works**:
- Eliminates "abundance, options, sprawl"
- Creates "curated, controlled, intentional" experience
- Embodies the "Ferrari" brand promise: "This is the way"
- One path forward: Fill out form → Get pre-qualified
- No distractions, no escape routes

**Create Helper Component**: `app/components/LandingPageLayout.tsx`
```tsx
// Reusable layout for all landing pages
// Includes: Minimal header, content slot, minimal footer
// Used by all /landing/* pages
```

### Mandatory Landing Page Structure (All 5 Pages)

Each landing page MUST follow this exact structure to maximize conversion:

**1. Hero Section** (Above the Fold)
   - Compelling headline addressing specific pain/goal
   - Sub-headline with key benefit
   - ONE primary CTA button
   - Microcopy below CTA: "No credit pull • Takes 60 seconds"
   - Trust signals: "500+ 5-Star Reviews" + "Top 1% Loan Officer"
   - Hero image or animation (page-specific)

**2. Benefits Section**
   - 3-4 key benefits as cards or grid
   - Icons + headline + 1-sentence description
   - Page-specific benefits (not generic)
   - Example: VA page → "Zero down payment", "No PMI required"

**3. Multi-Step Lead Form** (PRIMARY CONVERSION TOOL)
   - `<MultiStepLoanForm />` component
   - Positioned prominently (not buried)
   - Animation between steps (existing animation components)
   - Progress indicator showing completion
   - Final CTA: "See Your Estimated Rate"

**4. Social Proof Section**
   - Featured testimonials (3-5 reviews)
   - Specific outcomes: "Closed in 18 days, saved $350/month"
   - Star ratings + client names
   - Optional: Video testimonial placeholder

**5. "How It Works" Section**
   - 3-4 step process visualization
   - Clear, simple steps
   - Reassuring language
   - Example: "1. Quick form → 2. Get pre-qualified → 3. Lock rate → 4. Close fast"

**6. Calculator or Value Prop** (Page-Specific)
   - VA page: VA Benefits calculator
   - Refinance page: Savings calculator (existing RefinanceLeadCalculator)
   - Buying page: Affordability calculator
   - Cash-Out page: Equity calculator
   - Investment page: Portfolio calculator (existing InvestorCalculator)

**7. FAQ Section**
   - 5-7 questions specific to page topic
   - Accordion-style (tap to expand)
   - Addresses common objections
   - Example: VA page → "Do I need perfect credit?" "How long does approval take?"

**8. Final CTA Section**
   - Repeat primary CTA
   - Different framing: "Ready to get started?"
   - Add urgency or reassurance
   - Large, prominent button

**9. Minimal Footer**
   - NMLS #1984772 | Equal Housing Lender | Licensed in CA, AZ, NV
   - Privacy | Terms links only
   - NO navigation links
   - NO additional sections

### Critical Content Changes for Each Landing Page

**VA Loan Page** (`/landing/va-loan/page.tsx`):
- ✅ Already has good structure
- Add: Featured testimonials from veterans
- Add: "Thank You for Your Service" messaging
- Add: VA-specific FAQ (7 questions)
- Enhance: VA benefits calculator integration

**Buying Page** (`/landing/buying/page.tsx`):
- Add: "First-Time Buyer?" section prominently
- Add: Affordability calculator (NEW - to be created)
- Add: Buying-specific FAQ (7 questions)
- Add: Timeline expectations ("Pre-approval in 24 hours")
- Enhance: Featured reviews from first-time buyers

**Refinance Page** (`/landing/refinance/page.tsx`):
- Add: "When to Refinance" trigger checklist
- Enhance: RefinanceLeadCalculator (already exists - ensure prominent)
- Add: Break-even analysis explanation
- Add: Refinance FAQ (7 questions)
- Add: Featured reviews with savings amounts

**Cash-Out Page** (`/landing/cash-out/page.tsx`):
- Add: "Uses for Your Equity" section (debt consolidation, home improvements, investments)
- Add: Equity calculator showing potential cash amount
- Add: Risk/benefit comparison
- Add: Cash-out FAQ (7 questions)
- Add: Featured reviews with cash-out success stories

**Investment Page** (`/landing/investment/page.tsx`):
- Add: "Build Your Portfolio" section
- Enhance: InvestorCalculator (already exists - ensure prominent)
- Add: DSCR loan explanation
- Add: Multi-property strategy section
- Add: Investment FAQ (7 questions)
- Add: Featured reviews from investors

### Files to Create/Modify for Architecture:
- Create: `app/components/LandingPageLayout.tsx` (minimal nav layout)
- Create: `app/components/MinimalHeader.tsx` (logo + phone only)
- Create: `app/components/MinimalFooter.tsx` (legal only)
- Create: `app/components/landing/BenefitsSection.tsx` (reusable benefits grid)
- Create: `app/components/landing/HowItWorksSection.tsx` (reusable process steps)
- Create: `app/components/landing/FinalCTASection.tsx` (reusable CTA block)
- Modify: All 5 landing pages to use new layout + add missing sections

---

## Phase 1: Critical Fixes (Hours 1-3)

### 1.1 Fix Live Rates Widget ⚡ CRITICAL

**Current State**: `app/components/LiveRates.tsx` exists but shows "Updated..." with no data

**Rate Provider Research Summary**:

**Premium Options** (Require Lender Partnership):
- **Optimal Blue** - Industry standard, requires enterprise agreement
- **Mortech** (Zillow) - Real-time rates, 2-week integration, processes 10M+ requests/day
- **Polly** - Cloud-native, mobile-friendly, configurable automation

**Free/Low-Cost Options**:
- **FRED API** (Federal Reserve) - 30-year fixed only, not customizable by loan type
- **Manual Update System** - Admin interface for rate updates
- **API Ninjas** - Calculator API (no real rate data)

**RECOMMENDATION for Tonight**:
Use **hybrid approach**:
1. Enhance FRED API for 30-year Conventional baseline
2. Add manual admin update system for FHA, VA, Jumbo rates
3. Display with live timestamp and disclaimers
4. Phase 2 (future): Integrate Mort tech when budget allows

**Implementation**:
```typescript
// app/api/rates/route.ts - NEW FILE
export async function GET() {
  // Fetch 30-year from FRED
  const fredRate = await fetchFREDRate();

  // Fetch manual rates from JSON/DB
  const manualRates = await fetchManualRates();

  return NextResponse.json({
    rates: {
      conventional30: fredRate,
      fha30: manualRates.fha30,
      va30: manualRates.va30,
      jumbo30: manualRates.jumbo30
    },
    timestamp: new Date().toISOString(),
    disclaimer: "Rates vary by credit score, LTV, and loan amount. Call for personalized rate."
  });
}
```

```typescript
// Update app/components/LiveRates.tsx
// Keep existing design, just fix data source
// Add: Live timestamp "Updated 9:42 AM PT"
// Add: Clear disclaimer text
// Add: "Get Your Personal Rate" CTA button
```

**Files to Modify**:
- Create: `app/api/rates/route.ts`
- Create: `data/manual-rates.json`
- Update: `app/components/LiveRates.tsx`
- Update: `.env` (add FRED_API_KEY)

### 1.2 CTA Strategy Audit & Enhancement

**DO NOT** remove or redesign existing CTAs. ONLY:
1. Add microcopy below primary CTAs
2. Ensure one primary CTA per page is visually dominant
3. Add reassuring text

**Microcopy to Add**:
- "No credit pull to start"
- "Takes 60 seconds"
- "100% free, no obligation"
- "Instant estimate"

**Pages to Audit**:
- Homepage (`app/page.tsx`)
- All landing pages (`app/landing/*/page.tsx`)
- Contact (`app/contact/page.tsx`)

**Implementation**: Add `<p className="text-sm text-muted-foreground mt-2">No credit pull • Takes 60 seconds</p>` below primary buttons

### 1.3 Trust Signal Clarifications

**Add clarifying text** (not remove claims):
- "Live person 24/7 for questions" → Add: "(Enzo callbacks 7am-9pm PT)"
- "Top 1% Loan Officer" → Add link to source/credentials
- "500+ Five-Star Reviews" → Add Google/Zillow source badge
- "Best Rate Guarantee" → Add "Learn more" link

**Files to Update**:
- `app/components/Header.tsx`
- `app/components/Footer.tsx`
- `app/components/TrustMarquee.tsx` (if claims are there)

### 1.4 Mobile Optimization Verification

**DO NOT** change design. ONLY verify and fix:
- FlipCard components work on mobile (test tap interaction)
- Hero CTA visible above fold on iPhone SE (375px)
- Buttons are thumb-friendly (minimum 48px height)
- Form inputs are properly sized on mobile

**Testing**: Use browser dev tools to test 375px, 390px, 768px viewports

### 1.5 Modernize Typography System

**Objective**: Implement Inter Variable font for modern, tech-forward aesthetic while preserving existing design balance.

**Current State**: Check what fonts are currently in use
**Target**: Inter Variable (Google Fonts or next/font)

**Implementation**:

1. **Install Inter Font** (using next/font for performance):
   ```typescript
   // app/layout.tsx
   import { Inter } from 'next/font/google'

   const inter = Inter({
     subsets: ['latin'],
     variable: '--font-inter',
     display: 'swap',
   })
   ```

2. **Update tailwind.config.ts**:
   ```typescript
   theme: {
     extend: {
       fontFamily: {
         sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
       },
     },
   }
   ```

3. **Apply to Layout**:
   ```tsx
   <body className={`${inter.variable} font-sans`}>
     {children}
   </body>
   ```

4. **Update Type Scale** (existing components, preserve spacing):
   - Hero headlines: Keep current sizes, just change font family
   - Body text: Keep current sizes
   - Buttons: Keep current sizes
   - Navigation: Keep current sizes

**DO NOT** change font sizes, spacing, or layouts. ONLY change the font family to Inter.

**Verify**:
- All text renders in Inter font
- Font weights work correctly (400, 500, 600, 700)
- No layout shifts (CLS maintained)
- Mobile text remains readable

### 1.6 Performance Check

**Run existing optimization scripts** (already in place from previous session):
```bash
npm run build:analyze
npm run optimize:images  # If any new images added
```

**Verify**:
- Build completes without errors
- No console warnings
- Lighthouse score 90+ (already achieved)

---

## Phase 2: Enhanced Conversion Engine (Hours 4-6)

### 2.1 Enhance MultiStepLoanForm.tsx

**File**: `app/components/MultiStepLoanForm.tsx` (EXISTING - enhance only)

**Enhancements**:
1. Add progress percentage display: "Step 3 of 7 (43% Complete)"
2. Ensure animations between steps work smoothly
3. Add final step reassurance: "Almost there! Just need your contact info"
4. Verify API integration to `/api/lead/intake` works
5. Add better success screen with next steps

**DO NOT** redesign the form. ONLY add:
- Progress percentage text
- Microcopy between steps
- Better error messages
- Success screen enhancements

### 2.2 Add Google Review Widget

**Create NEW component**: `app/components/GoogleReviewWidget.tsx`

**Options**:
1. Use Elfsight widget (easiest, $5-20/month)
2. Use Google Places API + custom widget (free but more work)
3. Embed Google Business profile review link

**For Tonight**: Use simple embed approach:
```typescript
// Link to Google Business profile reviews
// Display review count + star rating
// "See all 500+ reviews" button linking to Google
```

**Where to Add**:
- Homepage: Below hero section
- Contact page: In sidebar
- About page (when created): In testimonials section

### 2.3 Add Featured Reviews Carousel

**Create NEW component**: `app/components/FeaturedReviews.tsx`

**Content**: 3-5 real client testimonials with:
- Client name (First + Last initial)
- Star rating
- Specific outcome: "Closed in 18 days, saved $350/month"
- Optional: Client photo or initials avatar

**Styling**: Match existing design aesthetic (dark luxury theme)

**Where to Add**:
- Homepage: Before footer
- Landing pages: After calculator section

### 2.4 Create Video Testimonial Placeholders

**Create NEW component**: `app/components/VideoTestimonials.tsx`

**Design**:
- 3 video placeholder cards
- Professional thumbnail images (use high-quality stock photos)
- "Play" button overlay
- Text: "Coming Soon - Client Success Stories"
- Modal for future video playback

**Styling**: Match existing card components (FlipCard style)

### 2.5 Add Trust Strip Component

**Create NEW component**: `app/components/MiniTrustStrip.tsx`

**Content**:
```tsx
<div className="flex items-center gap-4 text-sm text-muted-foreground">
  <span>NMLS #1984772</span>
  <img src="/equal-housing.svg" alt="Equal Housing Lender" />
  <span>Licensed in CA, AZ, NV</span>
</div>
```

**Where to Add**:
- Above all lead capture forms
- Bottom of homepage hero
- Landing page hero sections

---

## Phase 3: Market Authority & Content (Hours 7-12)

### 3.1 Create New Pages - Site Architecture

**New Pages to Create**:

#### A. About Page (`app/about/page.tsx`)
**Content**:
- "Meet Enzo" section with professional bio
- Credentials & certifications
- "Why Choose Us" section (3-4 benefits)
- Team photo (placeholder if not available)
- Video placeholder: "Message from Enzo"
- CTA: "Ready to get started?"

**Design**: Use existing page layout patterns from homepage

#### B. Loan Programs Hub (`app/loans/page.tsx`)
**Content**:
- Overview of all loan types
- Grid of 6 loan program cards:
  - Conventional Loans
  - FHA Loans
  - VA Loans
  - Jumbo Loans
  - Non-QM Loans
  - USDA Loans (if offered)
- Each card: Brief description + "Learn More" button
- CTA: Calculator or contact form

#### C. Individual Loan Program Pages
Create 6 pages: `app/loans/[loan-type]/page.tsx`
- `conventional`
- `fha`
- `va`
- `jumbo`
- `non-qm`
- `usda`

**Template Structure**:
```bash
- Hero section with loan type name
- "What is a [Loan Type]?" explanation
- Key benefits (3-4 bullet points)
- Requirements & qualifications
- Calculator (use existing calculators)
- FAQ section (5-7 questions)
- CTA: "See if you qualify"
```

#### D. Resources Hub (`app/resources/page.tsx`)
**Content**:
- Hero: "Everything You Need to Know About Mortgages"
- Grid layout with sections:
  - Blog Posts (latest 3)
  - Buyer Guides (3 guides)
  - Calculators (link to existing tools)
  - FAQ (link to FAQ page)

#### E. Blog Listing (`app/resources/blog/page.tsx`)
**Content**:
- List all blog posts (10 initially)
- Filter/sort options
- Search bar (optional)
- Pagination or load more

#### F. Blog Post Template (`app/resources/blog/[slug]/page.tsx`)
**Structure**:
- Hero image
- Title + author + date
- Table of contents (for long posts)
- Content sections
- Related posts
- CTA: Contact or calculator

#### G. FAQ Page (`app/resources/faq/page.tsx`)
**Content**:
- Searchable/filterable FAQ list
- Categories: Buying, Refinancing, VA Loans, Rates, Process
- Accordion-style questions
- Schema markup for SEO
- CTA: "Didn't find your answer? Contact us"

#### H. Calculators Page (`app/resources/calculators/page.tsx`)
**Content**:
- Hub for all calculators
- Links to existing tools:
  - Mortgage Calculator (existing)
  - Refinance Calculator (existing)
  - Investor Calculator (existing)
- New calculators to create:
  - Affordability Calculator (new)
  - Rent vs. Buy Calculator (new)

### 3.2 Create Education Content - 10 Blog Posts

**Writing Requirements**:
- **Length**: 1,500-2,000 words each
- **Tone**: Conversational, authoritative, helpful
- **Burstiness**: Mix long detailed paragraphs with short punchy sentences
- **Perplexity**: Use varied vocabulary, avoid repetitive AI patterns
- **Examples**: Include real scenarios, specific numbers, case studies
- **SEO**: Target keyword in title, H1, first 100 words, subheadings
- **Readability**: 8th grade level (Hemingway score)

**Blog Post Topics** (Create Tonight):

1. **"First-Time Homebuyer's Complete Guide 2026"** (2,000 words)
   - Target keyword: "first-time homebuyer guide"
   - Sections: Pre-approval, house hunting, offer, closing
   - Include: Checklist, timeline, common mistakes

2. **"How to Get the Best Mortgage Rate in 2026"** (1,800 words)
   - Target keyword: "best mortgage rate"
   - Sections: Factors affecting rates, credit score, DTI, down payment
   - Include: Rate shopping tips, negotiation strategies

3. **"VA Loan Benefits: 7 Reasons Veterans Should Use Their Benefit"** (1,600 words)
   - Target keyword: "VA loan benefits"
   - Sections: No down payment, no PMI, lower rates, flexible credit
   - Include: Eligibility, certificate of eligibility process

4. **"Understanding Debt-to-Income Ratio: The Key to Mortgage Approval"** (1,500 words)
   - Target keyword: "debt to income ratio mortgage"
   - Sections: What is DTI, how to calculate, how to improve
   - Include: Calculator, examples, qualifying ratios by loan type

5. **"Complete Refinancing Guide: When and How to Refinance"** (1,800 words)
   - Target keyword: "when to refinance mortgage"
   - Sections: Rate triggers, break-even analysis, costs, process
   - Include: Refinance calculator, decision tree

6. **"Self-Employed Mortgage Guide: How to Qualify Without W-2"** (1,700 words)
   - Target keyword: "self-employed mortgage"
   - Sections: Documentation, tax returns, bank statements, Non-QM options
   - Include: Preparation checklist, common challenges

7. **"Investment Property Loans: Financing Your Rental Portfolio"** (1,600 words)
   - Target keyword: "investment property loan"
   - Sections: Conventional vs DSCR, down payment, rates, qualification
   - Include: Portfolio expansion strategies, 1-4 unit properties

8. **"Mortgage Points Explained: Should You Pay Them?"** (1,400 words)
   - Target keyword: "mortgage points"
   - Sections: What are points, discount vs origination, break-even calc
   - Include: Calculator, scenarios when points make sense

9. **"Conventional vs. FHA Loans: Which is Right for You?"** (1,600 words)
   - Target keyword: "conventional vs FHA"
   - Sections: Requirements comparison, PMI differences, down payment
   - Include: Comparison table, decision matrix

10. **"California First-Time Buyer Programs and Down Payment Assistance"** (1,700 words)
    - Target keyword: "California first-time homebuyer programs"
    - Sections: State programs, local programs, CalHFA, grants
    - Include: Eligibility, application process, program comparison

**Content Storage**:
- Create: `content/blog/` directory
- Format: MDX files (Markdown with JSX)
- Frontmatter: title, slug, date, author, excerpt, image, category, tags

### 3.3 Create New Calculators

#### A. Affordability Calculator (`app/components/calculators/AffordabilityCalculator.tsx`)

**Inputs**:
- Annual income (slider: $0-$500k)
- Monthly debts (slider: $0-$10k)
- Down payment amount (slider: $0-$200k)
- Credit score range (dropdown: Excellent, Good, Fair, Building)

**Calculation**:
- Max monthly payment = (Annual income / 12) * 0.43 - Monthly debts
- Max loan amount = Calculate using standard 30-year rate
- Max home price = Max loan + Down payment

**Output**:
- "You can afford a home up to: $XXX,XXX"
- "Your estimated monthly payment: $X,XXX"
- Breakdown chart: Principal, Interest, Taxes, Insurance
- CTA: "Get pre-approved for this amount"

**Design**: Match existing calculator styling

#### B. Rent vs. Buy Calculator (`app/components/calculators/RentVsBuyCalculator.tsx`)

**Inputs**:
- Current monthly rent (slider: $0-$10k)
- Home price (slider: $0-$2M)
- Down payment (slider: 0-100%)
- Interest rate (auto-fill from current rates)
- Years to compare (dropdown: 1, 3, 5, 7, 10)

**Calculation**:
- Renting: Monthly rent * months + annual rent increases (3%)
- Buying: Mortgage payment + taxes + insurance + maintenance - equity build + tax benefits

**Output**:
- "Break-even point: X years"
- "After 5 years, buying saves: $XX,XXX" or "costs $XX,XXX more"
- Line chart: Cumulative cost comparison over time
- CTA: "See if you're ready to buy"

**Design**: Match existing calculator styling

### 3.4 Create Comprehensive FAQ

**File**: Create `data/faq.ts` with structured FAQ data

**Categories** (5 categories, 5-7 questions each = 30 total):

1. **Buying a Home**
   - How much do I need for a down payment?
   - What's the difference between pre-qualified and pre-approved?
   - How long does it take to close on a home?
   - What are closing costs?
   - Can I buy a home with bad credit?
   - What is PMI and can I avoid it?
   - How much income do I need to buy a home?

2. **Refinancing**
   - When should I refinance my mortgage?
   - How much does it cost to refinance?
   - Can I refinance with bad credit?
   - What is cash-out refinancing?
   - How long does refinancing take?
   - Will refinancing hurt my credit score?

3. **VA Loans**
   - Who qualifies for a VA loan?
   - Do VA loans require a down payment?
   - What is the VA funding fee?
   - Can I use my VA loan more than once?
   - What are the benefits of a VA loan?
   - What properties qualify for VA loans?

4. **Rates & Payments**
   - What credit score do I need for a good rate?
   - How are mortgage rates determined?
   - Should I pay points to lower my rate?
   - What's the difference between APR and interest rate?
   - How much will my monthly payment be?
   - Can I lock my rate?

5. **Loan Process**
   - What documents do I need for a mortgage?
   - How long does mortgage approval take?
   - What happens during underwriting?
   - What is an appraisal?
   - Can I get approved with self-employment income?
   - What is a rate lock?

**Implementation**:
```typescript
// data/faq.ts
export const faqData = [
  {
    category: "Buying a Home",
    questions: [
      {
        id: "buy-1",
        question: "How much do I need for a down payment?",
        answer: "Down payment requirements vary by loan type..."
      },
      // ... more questions
    ]
  },
  // ... more categories
];
```

**Page**: `app/resources/faq/page.tsx`
- Search functionality
- Category filters
- Accordion expand/collapse
- Schema.org FAQPage markup for SEO
- "Still have questions?" CTA

### 3.5 Update Navigation

**Update**: `app/components/Header.tsx` and `app/components/Footer.tsx`

**Header Navigation** (Add dropdowns):
```text
Home | Loan Programs ▼ | Resources ▼ | About | Contact
```

**Loan Programs Dropdown**:
- Conventional Loans
- FHA Loans
- VA Loans
- Jumbo Loans
- Non-QM Loans
- USDA Loans

**Resources Dropdown**:
- Blog & Guides
- Mortgage Calculators
- FAQ
- First-Time Buyers

**Footer Navigation** (Add new sections):
- Quick Links: Home, About, Contact
- Loan Programs: (all 6 types)
- Resources: Blog, Calculators, FAQ, Guides
- Landing Pages: (existing landing pages - move from header)
- Legal: Privacy, Terms, Licensing, NMLS

**Mobile**: Ensure mobile menu (MobileMenu.tsx) includes all new items

---

## Implementation Checklist

### Phase 0: Two-System Architecture (Complete FIRST - Critical Foundation)
- [ ] Create `MinimalHeader.tsx` component (logo + phone only)
- [ ] Create `MinimalFooter.tsx` component (legal only)
- [ ] Create `LandingPageLayout.tsx` wrapper component
- [ ] Strip navigation from `/landing/va-loan/page.tsx`
- [ ] Strip navigation from `/landing/buying/page.tsx`
- [ ] Strip navigation from `/landing/refinance/page.tsx`
- [ ] Strip navigation from `/landing/cash-out/page.tsx`
- [ ] Strip navigation from `/landing/investment/page.tsx`
- [ ] Test landing pages: Verify no nav links (only logo + phone)
- [ ] Test conversion flow: User can only go forward (form) or call

### Phase 1: Critical Fixes (Complete Second)
- [ ] Install Inter font via next/font
- [ ] Update `app/layout.tsx` with Inter font
- [ ] Update `tailwind.config.ts` font family
- [ ] Verify Inter font displays across all pages
- [ ] Create `/api/rates/route.ts` with FRED + manual rates
- [ ] Create `data/manual-rates.json` for FHA/VA/Jumbo rates
- [ ] Update `LiveRates.tsx` with real data source
- [ ] Add microcopy below all primary CTAs (9 pages)
- [ ] Add trust signal clarifiers (Header, Footer)
- [ ] Test mobile responsiveness on 375px viewport
- [ ] Run `npm run build` - verify no errors

### Phase 2: Conversion Engine (Complete Second)
- [ ] Enhance `MultiStepLoanForm.tsx` with progress %
- [ ] Create `GoogleReviewWidget.tsx` component
- [ ] Create `FeaturedReviews.tsx` component (5 testimonials)
- [ ] Create `VideoTestimonials.tsx` component (3 placeholders)
- [ ] Create `MiniTrustStrip.tsx` component
- [ ] Add new components to homepage
- [ ] Add new components to landing pages

### Phase 3: Content & Authority (Complete Third)
- [ ] Create `/about` page
- [ ] Create `/loans` hub page
- [ ] Create 6 loan program pages (`/loans/[type]`)
- [ ] Create `/resources` hub page
- [ ] Create `/resources/blog` listing page
- [ ] Create blog post template `/resources/blog/[slug]`
- [ ] Write 10 blog posts (1,500-2,000 words each)
- [ ] Create `/resources/faq` page
- [ ] Create `data/faq.ts` with 30 Q&As
- [ ] Create `/resources/calculators` hub page
- [ ] Create `AffordabilityCalculator.tsx` component
- [ ] Create `RentVsBuyCalculator.tsx` component
- [ ] Update Header navigation with dropdowns
- [ ] Update Footer navigation with new sections
- [ ] Update MobileMenu with new navigation
- [ ] Update `sitemap.ts` with all new pages
- [ ] Test all internal links

### Final Verification (Complete Last)
- [ ] Run TypeScript check: `npm run check`
- [ ] Run production build: `npm run build`
- [ ] Test all pages in browser
- [ ] Test all forms submit correctly
- [ ] Test all calculators work
- [ ] Test mobile navigation
- [ ] Test all internal links
- [ ] Run Lighthouse audit (target 90+ all categories)
- [ ] Commit all changes
- [ ] Deploy to Netlify

---

## API Research Summary & Recommendations

### Rate API Providers for Future

**Current FRED API Limitations**:
- Only provides 30-year fixed conventional rate
- No customization by credit score, LTV, or loan amount
- National average (not regional/lender-specific)
- Updates once per week (not real-time)

**Enterprise Solutions** (When Budget Allows):
1. **Mortech** (Zillow Group) - $500-2000/month
   - Real-time rates from 100+ investors
   - 2-week integration timeline
   - Processes 10M+ rate requests daily
   - Customizable by loan type, credit, LTV

2. **Optimal Blue** - Enterprise pricing
   - Industry standard
   - Requires lender partnership
   - Most accurate rates
   - Full pricing engine API

3. **Polly** - Mid-market pricing
   - Cloud-native, modern API
   - Mobile-friendly
   - Automated rate scenarios
   - Faster integration than Optimal Blue

**Recommended Approach**:
- **Phase 1 (Tonight)**: FRED API + manual rates JSON file
- **Phase 2 (Month 2)**: Evaluate Mortech pricing and integration
- **Phase 3 (Quarter 2)**: Full pricing engine if lead volume justifies cost

---

## Sources

### Rate API Research:
- [Banking Bridge: Top 5 Pricing Engines for 2026](https://www.bankingbridge.com/post/the-top-5-pricing-engines-for-2026)
- [Banking Bridge: Mortgage Pricing Engine API Guide](https://www.bankingbridge.com/post/what-a-mortgage-pricing-engine-api-can-do-for-you)
- [Mortech Mortgage APIs](https://www.mortech.com/mortgage-apis)
- [Homesage.ai: 7 Best Mortgage APIs in 2026](https://homesage.ai/7-best-mortgage-apis-in-2026/)
- [SetShape: Top 7 Mortgage Pricing Engines of 2025](https://setshape.com/blog/top-7-mortgage-pricing-engines)

---

**Blueprint Status**: Ready for Execution
**Estimated Completion**: 12 hours (one night session)
**Risk Level**: Low (preserving all existing design, only adding features)
**Success Metrics**:
- All forms functional
- All new pages live
- TypeScript compiles clean
- Build succeeds
- Mobile responsive
- Lighthouse 90+

**Next Step**: Begin Phase 1 implementation immediately.
