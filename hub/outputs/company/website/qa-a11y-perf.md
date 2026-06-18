# QA — Accessibility + Performance + Forms

**Client:** Coastal Ridge Custom Homes
**Date:** 2026-04-12

## Accessibility
- WCAG 2.1 AA scan: 0 critical errors
- Keyboard navigation: all interactive elements reachable
- Screen reader: heading hierarchy correct, all images have alt text
- Color contrast: all text combinations pass 4.5:1 minimum

## Performance (Lighthouse — staging)
- Performance: 91
- Accessibility: 97
- Best Practices: 100
- SEO: 95

## Forms
- Contact form: submitted test lead — confirmed in Airtable within 2 seconds
- Required field validation: working
- Thank-you redirect: `/thank-you` page loads correctly
- Error state: shown on API failure (tested with invalid key)
