# BLUEPRINT: Enzo Mortgages Frontend Overhaul

**Date:** 2026-01-15  
**Status:** Awaiting Approval  
**Estimated Time:** 3 hours  
**Type:** Frontend-only changes (no backend modifications)

---

## EXECUTIVE SUMMARY

This blueprint outlines comprehensive frontend updates to the Enzo Mortgages website based on conversion optimization requirements. All changes are **FRONTEND ONLY** - no backend API modifications needed (dual-write system already functional).

**Key Changes:**
- Header/navigation simplification and visual enhancements
- Homepage hero section improvements
- Loan process flow redesign (vertical → horizontal)
- Mortgage calculator major upgrade
- Apply page complete redesign (multi-step form)
- Footer comprehensive overhaul
- Trust signals and messaging enhancements

---

## PHASE 1: HEADER/NAVIGATION OVERHAUL (20 mins)

### File: `app/components/Header.tsx`

#### Objectives
- Simplify navigation by removing non-essential buttons
- Add gold shimmer effect to logo background
- Make logo landscape orientation
- Implement transparent background on scroll
- Update CTA button text

#### Proposed Changes

**1. Logo Styling Updates:**
- Add gold shimmer background to logo container:
  ```tsx
  className="bg-gradient-to-r from-[#FFD700] via-[#FFC700] to-[#FFD700] bg-[length:200%_200%] animate-[shimmer_3s_ease-in-out_infinite]"
  ```
- Ensure logo is landscape orientation (check EnzoLogo component)
- Add CSS animation for shimmer effect in `globals.css`:
  ```css
  @keyframes shimmer {
    0%, 100% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
  }
  ```

**2. Scroll Behavior:**
- Current: `isScrolled` state exists, background changes to `bg-zinc-950/95`
- Update: Change to fully transparent: `bg-transparent` when scrolled
- Keep backdrop blur: `backdrop-blur-xl`

**3. Remove Navigation Items:**
- Remove "Tools" button (lines ~98-100)
- Remove "Service Area" button (if exists)
- Remove "Payment Calculator" button (if exists)
- Keep: Service categories dropdowns, CTA button

**4. Update CTA Button:**
- Current text: "Get My Free Quote" (or similar)
- New text: "Apply Now / Pre-Approval Letter"
- Keep existing styling and link behavior

#### Edge Cases
- Mobile menu: Ensure removed items don't appear in mobile menu
- Logo shimmer: Test on dark/light backgrounds
- Scroll performance: Ensure smooth transitions

#### Dependencies
- EnzoLogo component (check if supports landscape orientation)
- Existing scroll event listener (already implemented)

---

## PHASE 2: HOMEPAGE HERO SECTION (30 mins)

### File: `app/page.tsx`

#### Objectives
- Add Rates Marquee at TOP of hero section
- Add Trust Marquee at BOTTOM of hero section (above fold)
- Add Enzo hero image
- Add tagline (if missing)
- Update button text

#### Proposed Changes

**1. Rates Marquee Placement:**
- Current: May exist elsewhere on page
- Action: Move `<LiveRates />` component to TOP of hero section (before hero content)
- Styling: Ensure it's visible and styled appropriately

**2. Trust Marquee Placement:**
- Current: May exist elsewhere or removed
- Action: Add `<TrustMarquee />` component at BOTTOM of hero section (still above fold)
- Position: After hero content, before next section

**3. Hero Image:**
- Path: `/public/optimized/public/images/hero/Hero_Image.png`
- Add Image component:
  ```tsx
  <Image
    src="/optimized/public/images/hero/Hero_Image.png"
    alt="Enzo Mortgages"
    fill
    className="object-cover opacity-20"
    priority
  />
  ```
- Position: Behind hero content (z-index management)

**4. Tagline:**
- Check if tagline exists in hero section
- If missing: Add tagline (ask user for text or use placeholder)
- Style: Match existing typography

**5. Button Text:**
- Current: Check existing button text
- New: "Start Your Journey" (placeholder - confirm with user)
- Keep existing button styling and link behavior

#### Edge Cases
- Image loading: Use Next.js Image with priority flag
- Responsive: Ensure marquees work on mobile
- Above-fold: Verify Trust Marquee is visible without scrolling

#### Dependencies
- LiveRates component (already exists)
- TrustMarquee component (may need to re-add if removed)
- Hero image file exists at specified path

---

## PHASE 3: HOW IT WORKS SECTION (20 mins)

### File: `app/components/LoanProcessFlow.tsx`

#### Objectives
- Convert vertical timeline to horizontal layout
- Add connecting lines between steps
- Remove "Pre-Approval" step
- Style steps with numbers/icons in circles

#### Proposed Changes

**1. Layout Change:**
- Current: Vertical layout (likely flex-col)
- New: Horizontal layout using Flexbox:
  ```tsx
  <div className="flex flex-row justify-between items-start gap-4">
  ```
- Responsive: Stack vertically on mobile (`flex-col md:flex-row`)

**2. Connecting Lines:**
- Add horizontal lines between steps:
  ```tsx
  <div className="flex-1 h-0.5 bg-primary/30 mx-2 mt-6" />
  ```
- Position: Between step circles
- Style: Dotted or solid line with primary color

**3. Remove Pre-Approval Step:**
- Identify step with title "Pre-Approval" or "Review & Guidance"
- Remove from `processSteps` array
- Update step IDs if needed

**4. Step Styling:**
- Add numbered circles or icons:
  ```tsx
  <div className="w-12 h-12 rounded-full bg-primary/20 border-2 border-primary flex items-center justify-center">
    <span className="text-primary font-bold">{step.id}</span>
  </div>
  ```
- Ensure consistent spacing and alignment

#### Edge Cases
- Mobile responsiveness: Ensure horizontal layout doesn't break on small screens
- Step count: Verify all steps still display correctly after removal
- Line connections: Ensure lines connect properly between steps

#### Dependencies
- Existing processSteps data structure
- Framer Motion animations (if used)

---

## PHASE 4: HOMEPAGE REMOVALS (5 mins)

### File: `app/page.tsx`

#### Objectives
- Remove "Calculate Their Mortgage" section completely
- Keep all other sections

#### Proposed Changes

**1. Identify Section:**
- Search for "Calculate Their Mortgage" text or similar
- Locate section component or JSX block

**2. Remove Section:**
- Delete entire section block
- Remove any imports if no longer used
- Clean up any related styling

#### Edge Cases
- Component dependencies: Ensure no other components depend on removed section
- Spacing: Verify page flow looks correct after removal

#### Dependencies
- None

---

## PHASE 5: MORTGAGE CALCULATOR MAJOR UPGRADE (45 mins)

### File: `app/components/MortgageCalculator.tsx`

#### Objectives
- Fix slider border visibility
- Add new input fields (Current Loan Balance, Current Interest Rate, Loan Type, Loan Terms)
- Add big CTA button at bottom
- Keep LIVE RATES display

#### Proposed Changes

**1. Fix Slider Borders:**
- Add visible borders to slider tracks:
  ```tsx
  className="slider-track border-2 border-primary"
  ```
- Ensure borders are visible on all slider inputs

**2. Add New Input Fields:**

**Current Loan Balance:**
- Type: Number input with currency formatting
- State: `const [currentLoanBalance, setCurrentLoanBalance] = useState(0)`
- Format: Display as currency ($XXX,XXX)
- Validation: Must be positive number

**Current Interest Rate:**
- Type: Number input with % symbol
- State: `const [currentInterestRate, setCurrentInterestRate] = useState(0)`
- Format: Display with % symbol
- Validation: Between 0-100

**Loan Type Dropdown:**
- Options: Conventional, FHA, VA, Jumbo, Non-QM
- State: `const [loanType, setLoanType] = useState('Conventional')`
- Default: Conventional

**Loan Terms Dropdown:**
- Options: 15 years, 20 years, 30 years
- State: `const [loanTerm, setLoanTerm] = useState(30)`
- Default: 30 years

**3. Add CTA Button:**
- Position: Bottom of calculator component
- Text: "Apply Now / Pre-Approval Letter"
- Link: Routes to `/apply` page
- Styling: Large, prominent button matching site style

**4. Keep LIVE RATES:**
- Ensure existing live rates display remains functional
- Update rates display as user interacts with calculator

#### Edge Cases
- Currency formatting: Handle edge cases (negative numbers, very large numbers)
- Rate validation: Ensure interest rate is reasonable (0-20%)
- Form state: Ensure all fields work together correctly
- Mobile layout: Ensure new fields fit on mobile screens

#### Dependencies
- Existing calculator logic
- Live rates API integration
- Currency formatting utility (may need to create)

---

## PHASE 6: APPLY PAGE COMPLETE REDESIGN (45 mins)

### File: `app/apply/page.tsx`

#### Objectives
- Remove old content sections
- Create new multi-step form flow
- Implement branching logic based on interest selection
- Add progress indicator

#### Proposed Changes

**1. Remove Sections:**
- Remove headline section (move to Contact page if needed)
- Remove "What to Expect When You Reach Out" section
- Remove "Send Enzo A Message" section
- Remove old "What Are You Interested In" section

**2. New Multi-Step Form:**

**Step 1: Interest Selection (Clickable Cards)**
- Options: Buying A Home, Refinancing, Cash Out Refi, Investment Property
- Design: Large clickable cards with icons
- Auto-advance: Move to Step 2 after selection

**Step 2A: Buying Flow**
- Fields:
  - First Name (required)
  - Middle Name (optional)
  - Last Name (required)
  - Phone # (required, with mask)
  - Property Address (with autocomplete)
  - Down Payment (currency input)
  - Loan Amount (currency input)
  - Credit Score (number input)

**Step 2B: Refinance Flow**
- Fields:
  - Current Loan Balance (currency input)
  - Cash Out Amount (currency input - only if "Cash Out Refi" selected)
  - Property Details (text area)
  - Property Value (currency input)
  - Current Loan Amount (currency input)
  - Current Rate (percentage input)

**Step 2C: Investment Property Flow**
- Fields: Similar to buying flow with investment-specific fields

**3. Progress Indicator:**
- Display: "Step 1 of 2" or "Step 2 of 2"
- Visual: Progress bar showing completion
- Position: Top of form

**4. Form Submission:**
- Submit to: `/api/lead/intake` (existing endpoint)
- Include: All form data + selected interest type
- Success: Show confirmation message or redirect

#### Edge Cases
- Form validation: Ensure all required fields are validated
- Phone masking: Implement proper phone number formatting
- Address autocomplete: May need Google Places API or similar
- Conditional fields: Cash Out Amount only shows for Cash Out Refi
- Error handling: Display user-friendly error messages

#### Dependencies
- Existing `/api/lead/intake` endpoint
- Form validation library (Zod or similar)
- Phone masking library (react-phone-number-input or similar)
- Address autocomplete (Google Places or similar)

---

## PHASE 7: FOOTER OVERHAUL (20 mins)

### File: `app/components/Footer.tsx`

#### Objectives
- Add Tools section (moved from header)
- Add Service Areas/Locations section
- Add all landing page links
- Update email addresses
- Add copyright and credits

#### Proposed Changes

**1. Add Tools Section:**
- Title: "Tools" or "Calculators"
- List all calculator tools:
  - Mortgage Calculator
  - Refinance Calculator
  - Affordability Calculator
  - (Any other tools)
- Links: Point to calculator pages or modals

**2. Add Service Areas Section:**
- Title: "Service Areas" or "Locations"
- List California cities/regions:
  - Orange County
  - Los Angeles
  - San Diego
  - Bay Area
  - Sacramento
  - (Other regions as needed)
- Format: Organized by region

**3. Add Landing Pages Links:**
- Section: "Loan Programs" or "Services"
- Include all existing landing pages:
  - VA Loans
  - Buying
  - Refinance
  - Cash-Out
  - Investment Property
  - (Other landing pages)

**4. Update Email Addresses:**
- Add: `enzo@enzomortgages.com`
- Add: `info@enzomortgages.com`
- Keep: Existing email if different
- Format: Display both with mailto links

**5. Add Footer Credits:**
- Copyright: Current year + Enzo Mortgages
- Credit: "Made by branded+flow" with link
- Legal: NMLS, licensing info (if not already present)

#### Edge Cases
- Link organization: Ensure footer doesn't become too cluttered
- Responsive: Ensure footer stacks properly on mobile
- Email links: Ensure mailto links work correctly

#### Dependencies
- Existing footer structure
- List of all landing pages
- List of all calculator tools

---

## PHASE 8: MISC ADDITIONS (15 mins)

### Files: Multiple (homepage, components)

#### Objectives
- Add trust section with guarantees
- Add helpfulness messaging throughout site
- Add fast loan closing mentions

#### Proposed Changes

**1. Trust Section (Homepage):**
- Add section near top of page:
  - "24/7 receptionist" messaging
  - "15-minute response from Enzo" guarantee
  - Icon or badge design
- Position: After hero, before main content

**2. Fast Loan Closing Mentions:**
- Add mentions: "Fast loan closing (30 days or less)"
- Placement: Throughout site where relevant
- Style: Badge or highlighted text

**3. Guarantee Language:**
- Add: "We guarantee XYZ or..." language
- Placement: Near CTAs, in trust sections
- Style: Prominent but not overwhelming

**4. Helpfulness Messaging:**
- Add: Helpful, supportive messaging
- Placement: Throughout site
- Tone: Friendly, approachable, expert

#### Edge Cases
- Message consistency: Ensure all messaging aligns with brand
- Placement: Don't overdo guarantees (can seem desperate)
- Tone: Maintain professional but helpful tone

#### Dependencies
- Brand guidelines (if available)
- Existing trust components

---

## IMPLEMENTATION ORDER

1. **Phase 1** - Header/Navigation (foundation)
2. **Phase 2** - Homepage Hero (high visibility)
3. **Phase 3** - Loan Process Flow (user journey)
4. **Phase 4** - Homepage Removals (cleanup)
5. **Phase 5** - Mortgage Calculator (major feature)
6. **Phase 6** - Apply Page (conversion critical)
7. **Phase 7** - Footer (comprehensive)
8. **Phase 8** - Misc Additions (polish)

---

## VERIFICATION CHECKLIST

After each phase:
- [ ] TypeScript compiles without errors (`npm run check`)
- [ ] Build succeeds (`npm run build`)
- [ ] Visual inspection in browser
- [ ] Mobile responsiveness tested
- [ ] Interactive elements work (buttons, forms, links)
- [ ] No console errors
- [ ] Performance acceptable (Lighthouse score)

---

## RISKS & MITIGATION

**Risk 1: Hero image path incorrect**
- Mitigation: Verify image exists before implementing
- Fallback: Use placeholder or existing image

**Risk 2: Form submission breaks**
- Mitigation: Test API endpoint before major changes
- Fallback: Keep existing form structure as backup

**Risk 3: Mobile layout issues**
- Mitigation: Test on multiple screen sizes during development
- Fallback: Use responsive design patterns

**Risk 4: Performance degradation**
- Mitigation: Use Next.js Image component, lazy loading
- Fallback: Optimize images, reduce animations if needed

---

## DEPENDENCIES & ASSUMPTIONS

**Dependencies:**
- Next.js Image component
- Existing API endpoints (`/api/lead/intake`, `/api/rates`)
- Framer Motion (if animations used)
- Form validation library
- Phone masking library (for Apply page)

**Assumptions:**
- Hero image exists at specified path
- Rates Marquee component exists and works
- Trust Marquee component exists (or needs to be re-added)
- All existing components are functional
- No backend changes needed (confirmed by user)

---

## QUESTIONS FOR USER

1. **Tagline text**: What should the hero tagline say? (or use placeholder?)
2. **Button text**: Confirm "Start Your Journey" or provide alternative?
3. **Service areas**: Complete list of California cities/regions to include?
4. **Guarantee language**: Specific guarantee text to use?
5. **Trust section**: Exact messaging for "24/7 receptionist" and "15-minute response"?

---

## APPROVAL REQUIRED

**Status:** ⏳ Awaiting Approval

**Next Steps:**
1. User reviews this blueprint
2. User answers questions above (if any)
3. User provides approval: "approved" or "proceed"
4. Implementation begins following phases 1-8
5. Verification after each phase

---

**Created:** 2026-01-15  
**By:** Claude Code (DOE Method)  
**Directive Reference:** `standardize-ui-components-site-wide.md`, `transform-website-to-conversion-platform.md`
