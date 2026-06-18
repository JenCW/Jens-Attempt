# Launch Checklist — DNS, SSL, Redirects, Analytics

**Client:** Coastal Ridge Custom Homes
**Date:** 2026-04-12

## Status: COMPLETE — site live

## DNS
- [x] A record → Netlify IP
- [x] www CNAME → Netlify
- [x] TTL reduced to 300 before cutover, restored after

## SSL
- [x] Let's Encrypt cert provisioned by Netlify
- [x] HTTPS enforced, HTTP redirects to HTTPS

## Redirects
- [x] Old domain (if any): N/A — new domain
- [x] /index.html → / (no extension links)

## Analytics
- [x] GA4 tag firing on all pages (verified in DebugView)
- [x] Goal conversion event firing on contact form submit

## Final check
- [x] Mobile layout verified on iOS Safari + Android Chrome
- [x] All nav links working in production
