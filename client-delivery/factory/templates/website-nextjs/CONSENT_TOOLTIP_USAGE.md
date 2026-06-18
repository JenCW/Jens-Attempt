# ConsentTooltip Component - Usage Guide

## Overview

The `ConsentTooltip` component provides a reusable, accessible tooltip for displaying consent messaging requirements. It's designed to match the interface shown in messaging platform settings (like Twilio's consent requirements).

## Installation

### For Next.js Projects (Client Websites)

The component uses:
- `@radix-ui/react-tooltip` (already installed)
- `lucide-react` (already installed)
- `clsx` and `tailwind-merge` (already installed)

The component is located at:
- `app/components/ui/ConsentTooltip.tsx`
- Requires `app/lib/utils.ts` for the `cn` utility function

### For Vite Projects (Company Website)

The component uses:
- `framer-motion` (already installed)
- `lucide-react` (already installed)

The component is located at:
- `src/react-app/components/ConsentTooltip.tsx`

## Basic Usage

### Next.js (Radix UI)

```tsx
import ConsentTooltip from "@/components/ui/ConsentTooltip";

// Basic usage
<ConsentTooltip />

// Next to a form label
<label className="flex items-center gap-2">
  Onsent (opt-in) collected
  <ConsentTooltip />
</label>
```

### Vite (Framer Motion)

```tsx
import ConsentTooltip from "@/components/ConsentTooltip";

// Basic usage
<ConsentTooltip />

// Next to a form label
<label className="flex items-center gap-2">
  Onsent (opt-in) collected
  <ConsentTooltip />
</label>
```

## Advanced Usage

### Custom Content

```tsx
<ConsentTooltip 
  content="Your custom consent messaging requirements text here." 
/>
```

### Custom Styling

```tsx
<ConsentTooltip 
  className="ml-2 text-blue-500" 
/>
```

## Integration Examples

### In a Form Field

```tsx
<div className="form-group">
  <label htmlFor="consent-url" className="flex items-center gap-2">
    Consent URL
    <ConsentTooltip />
  </label>
  <input
    type="url"
    id="consent-url"
    name="consentUrl"
    placeholder="URL of a website or document"
    className="w-full px-3 py-2 border border-border bg-background"
  />
</div>
```

### In a Settings Page

```tsx
<div className="settings-section">
  <div className="flex items-center gap-2 mb-2">
    <label htmlFor="message">Message</label>
    <ConsentTooltip />
  </div>
  <textarea
    id="message"
    name="message"
    rows={4}
    className="w-full px-3 py-2 border border-border bg-background"
  />
</div>
```

## Features

### Accessibility

- ✅ Keyboard navigable (Tab to focus, Enter/Space to toggle, Escape to close)
- ✅ Screen reader friendly with proper ARIA labels
- ✅ Focus management
- ✅ WCAG AA compliant

### Styling

- Dark blue-grey background (`bg-slate-700`)
- White text for high contrast
- Smooth animations
- Auto-positioning to avoid viewport edges
- Arrow pointing to trigger icon

### Responsive

- Works on mobile and desktop
- Text wraps appropriately
- Tooltip adjusts position based on available space

## Default Content

The default tooltip content is:

> "You must provide proof of consent to receive messaging collected from the consumer, which can be a link to a website where the consumer gives consent, a hosted image file that demonstrates a screenshot, or a link to a document that tells the story of the opt-in. Multiple URLs are allowed. Any URL submitted must be reachable, resolvable and of access to the public."

## Component Props

### ConsentTooltipProps

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `className` | `string` | `undefined` | Optional custom className for the trigger icon |
| `content` | `string` | `defaultContent` | Optional custom tooltip content |

## Technical Details

### Next.js Version (Radix UI)

- Uses `@radix-ui/react-tooltip` for accessibility and positioning
- Leverages Radix UI's built-in keyboard navigation and focus management
- Uses Tailwind CSS for styling
- Includes smooth animations via Tailwind's `animate-in` utilities

### Vite Version (Framer Motion)

- Uses `framer-motion` for animations
- Custom positioning logic
- Manual keyboard event handling
- Uses Tailwind CSS for styling

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers (iOS Safari, Chrome Mobile)
- Screen readers (NVDA, JAWS, VoiceOver)

## Troubleshooting

### Tooltip not appearing

1. Check that required dependencies are installed
2. Verify the component is imported correctly
3. Ensure `TooltipProvider` is present (handled internally in Next.js version)

### Styling issues

1. Verify Tailwind CSS is configured correctly
2. Check that `cn` utility function exists in `lib/utils.ts`
3. Ensure CSS variables are defined (for Next.js projects)

### Accessibility issues

1. Test with keyboard navigation (Tab, Enter, Escape)
2. Test with screen reader
3. Verify ARIA labels are present

## Related Components

- Form components that use consent tooltips
- Settings pages with messaging configuration
- Lead capture forms with consent requirements
