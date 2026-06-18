# BLUEPRINT: Button Color Reversion & Gold Removal

## Objectives
1. Revert all buttons throughout Enzo Mortgages site to green (primary) color
2. Remove gold/metallic color from backgrounds and text throughout site
3. **KEEP** gold/metallic color ONLY where used as border color (`border-metallic-gold`)

## Current State Analysis

### Buttons Using Gold Backgrounds
- **Header.tsx** (line 139): CTA button has inline gold gradient background
  - Current: `background: linear-gradient(135deg, #d4af37 0%, #f4d03f 50%, #d4af37 100%)`
  - Change: Remove inline style, use standard `.btn-luxury` green background
  - Keep: `border-metallic-gold` class (border only)

### Text Elements Using Gold (`text-metallic-gold`)
1. **page.tsx** (lines 100, 219, 292, 326): Section headings/titles
2. **PremiumAccessibilitySection.tsx** (lines 57, 63): Section text
3. **ReviewWidgets.tsx** (lines 40, 102, 341): Star icons
4. **TrustMarquee.tsx** (line 37): Icons
5. **AvailabilitySection.tsx** (lines 42, 61, 73, 85, 97): Text and icons
6. **Footer.tsx** (lines 26, 39, 52, 65, 78, 91): Social icon hover states

### Background Elements Using Gold (`bg-metallic-gold`)
1. **LiveRates.tsx** (line 124): Component background gradient
2. **AvailabilitySection.tsx** (lines 39, 40): Status indicator dots

### CSS Classes to Modify
- **globals.css**:
  - `.bg-metallic-gold` - Remove or comment out (keep for reference but don't use)
  - `.text-metallic-gold` - Remove or comment out (keep for reference but don't use)
  - `.btn-luxury.border-metallic-gold` - **KEEP** (border only, this is correct)
  - `.border-metallic-gold` - **KEEP** (border utility, this is correct)

## Proposed Changes

### File 1: `app/components/Header.tsx`
**Line 139-144**: Remove inline gold background styling from CTA button
- **Remove**: Inline `style` prop with gold gradient
- **Keep**: `border-metallic-gold` class (border only)
- **Result**: Button uses standard `.btn-luxury` green background with gold border

### File 2: `app/page.tsx`
**Lines 100, 219, 292, 326**: Replace `text-metallic-gold` with `text-primary`
- Change all `text-metallic-gold` to `text-primary` for section headings
- Maintains visual hierarchy with brand green color

### File 3: `app/components/PremiumAccessibilitySection.tsx`
**Lines 57, 63**: Replace `text-metallic-gold` with `text-primary`
- Change section heading and inline text to use primary green

### File 4: `app/components/ReviewWidgets.tsx`
**Lines 40, 102, 341**: Replace `text-metallic-gold fill-metallic-gold` with `text-primary fill-primary`
- Change star icons to use primary green color
- Maintains visual consistency with brand

### File 5: `app/components/TrustMarquee.tsx`
**Line 37**: Replace `text-metallic-gold` with `text-primary`
- Change icon color to primary green

### File 6: `app/components/AvailabilitySection.tsx`
**Lines 39, 40, 42, 61, 73, 85, 97**: 
- **Lines 39-40**: Replace `bg-metallic-gold` with `bg-primary` for status dots
- **Line 42**: Replace `text-metallic-gold` with `text-primary` for "Available Now" text
- **Lines 61, 73, 85, 97**: Replace `text-metallic-gold` with `text-primary` for icons
- **Keep**: All `border-metallic-gold` classes (borders only)

### File 7: `app/components/Footer.tsx`
**Lines 26, 39, 52, 65, 78, 91**: Replace `hover:text-metallic-gold` with `hover:text-primary`
- Change social icon hover color to primary green
- **Keep**: `border-metallic-gold` classes (borders only)

### File 8: `app/components/LiveRates.tsx`
**Line 124**: Replace gold gradient background with primary green gradient or neutral background
- Change from gold gradient to green gradient or solid background
- Maintains component visibility and contrast

### File 9: `app/globals.css`
**Lines 320-353**: Comment out or remove `.bg-metallic-gold` and `.text-metallic-gold` classes
- **Keep**: `.border-metallic-gold` (line 340) - this is correct
- **Keep**: `.btn-luxury.border-metallic-gold` (lines 174-182) - this is correct
- **Comment out**: `.bg-metallic-gold` (lines 320-339) - no longer used
- **Comment out**: `.text-metallic-gold` (lines 345-353) - no longer used

## Logic & Edge Cases

### What to Keep (Gold Borders Only)
- ✅ All `border-metallic-gold` classes (section dividers, component borders)
- ✅ `.btn-luxury.border-metallic-gold` CSS class (button border variant)
- ✅ Border utilities in Header, Footer, sections (visual separators)

### What to Remove (Gold Backgrounds & Text)
- ❌ All `bg-metallic-gold` classes and inline gold backgrounds
- ❌ All `text-metallic-gold` classes
- ❌ Inline gold gradient styles in buttons
- ❌ Gold fill colors in icons

### Color Replacement Strategy
- **Text**: `text-metallic-gold` → `text-primary` (brand green)
- **Icons**: `text-metallic-gold` → `text-primary`
- **Backgrounds**: `bg-metallic-gold` → `bg-primary` or appropriate neutral color
- **Borders**: `border-metallic-gold` → **KEEP AS IS** (user requirement)

### Verification Checklist
- [ ] All buttons use green (primary) background
- [ ] No gold backgrounds remain (except borders)
- [ ] No gold text remains (except borders)
- [ ] All `border-metallic-gold` classes preserved
- [ ] TypeScript compiles without errors
- [ ] Visual consistency maintained with brand green

## Dependencies
- Primary color: `hsl(var(--primary))` = teal/green (175 60% 42%)
- CSS variables defined in `globals.css`
- Tailwind config uses CSS variables

## Testing Requirements
1. Visual inspection of all pages
2. Verify button hover states work correctly
3. Check border colors remain gold where intended
4. Verify text contrast meets accessibility standards
5. Test responsive breakpoints

## Files to Modify
1. `app/components/Header.tsx`
2. `app/page.tsx`
3. `app/components/PremiumAccessibilitySection.tsx`
4. `app/components/ReviewWidgets.tsx`
5. `app/components/TrustMarquee.tsx`
6. `app/components/AvailabilitySection.tsx`
7. `app/components/Footer.tsx`
8. `app/components/LiveRates.tsx`
9. `app/globals.css`

## Expected Outcome
- All buttons display with green (primary) background
- Gold color appears ONLY as border color throughout site
- Consistent brand green color for text and icons
- Visual hierarchy maintained
- No broken styling or contrast issues
