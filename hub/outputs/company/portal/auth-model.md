# Auth Model + Roles

**Client:** Coastal Ridge Custom Homes
**Date:** 2026-04-12

## Auth provider
Clerk (via `client-portal-api`)

## Roles
| Role | Access |
|------|--------|
| Client (homeowner) | Own project dashboard, documents, timeline, notes |
| Admin (Marcus/Sandra) | All projects, all clients, document upload |

## Invite flow
Admin creates client record → invite email sent → client sets password → portal access active.

## Session
JWT, 7-day expiry. Re-auth required after expiry.
