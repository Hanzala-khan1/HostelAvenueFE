# Hostel Avenue public site — plan & progress

Scope: guests + `STUDENT` users only (the owner / admin dashboard is `../Hostel Avenue Admin FE`).
Derived from backend `docs/IMPLEMENTATION_PLAN.md` §8 (F1–F4, student / public parts), `TECH_STACK.md` §2.2 / §5.2 / §13.7 and `APPLICATION_FLOWS.md`.

Every task ends with: `npm run lint` ✅ · `npm run typecheck` ✅ · `npm run build` ✅ · browser check at 360 px + desktop, `ur` (RTL) + `en`.

Status: ✅ done · 🔄 in progress · ⬜ not started · ⛔ blocked on the API (see `API_GAPS.md`)

| #   | Task                                   | Deliverables                                                                                                                                                                                                                                                                          | FRs                               | Status    |
| --- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | --------- |
| W1  | Foundation & design system             | Avenue Teal tokens (light + dark), Inter / Nastaliq fonts, UI kit (button, input, select, card, badge, tabs, dialog / bottom sheet, dropdown, toast, skeleton, empty state), header / footer / language switch, providers, error + not-found pages, env (`NEXT_PUBLIC_DASHBOARD_URL`) | FR-68                             | ⬜        |
| W2  | Landing, legal, support, PWA           | Home: hero + finder search, how it works, owner benefits, pricing model, founding-partner offer, owner CTAs → dashboard; privacy + terms pages; WhatsApp support button; manifest + service worker (Serwist), robots, sitemap                                                         | FR-94, FR-95, FR-96               | ⬜        |
| W3  | Student auth                           | Login (`?next=`, role redirect → dashboard for non-students), signup with student profile + university picker, forgot / reset password, logout, silent refresh, terms-update dialog                                                                                                   | FR-4, FR-100                      | ⬜        |
| W4  | Public hostel page `/h/[slug]`         | ISR + tags, `/api/revalidate`, gallery, availability by room type, rooms with seat tiles + filters, facilities + notes, freshness label, verified badge, share, SEO metadata + JSON-LD, not-listed page, contact owner (students), "log in to contact" (guests)                       | FR-60, FR-61, FR-62, FR-65, FR-27 | ⬜        |
| W5  | Finder `/hostels`                      | Filters in the URL (sheet on mobile), hostel cards with per-room-type availability + rent, load more (cursor), sort, empty / error states                                                                                                                                             | FR-57, FR-58, FR-59               | ⬜        |
| W6  | Student account                        | Profile (from `/me`), change password, delete account, my requests ⛔ G1, my hostel ⛔ G8, profile edit ⛔ G7                                                                                                                                                                         | FR-100, FR-4                      | ⬜        |
| W7  | Map view                               | List / map toggle, react-leaflet (dynamic import), coloured pins from loaded results; bbox endpoint ⛔ G3, radius / draw ⛔ G4                                                                                                                                                        | FR-63, FR-64                      | ⬜        |
| W8  | Seat request flow                      | Seat tile → sheet → move-in date + message → send; my requests + cancel                                                                                                                                                                                                               | FR-101                            | ⛔ G1     |
| W9  | Click tracking                         | Page view, call / WhatsApp clicks via `sendBeacon`                                                                                                                                                                                                                                    | FR-70                             | ⛔ G2     |
| W10 | Landmarks & seat photos on hostel page |                                                                                                                                                                                                                                                                                       | FR-13, FR-19                      | ⛔ G5, G6 |

## Progress log

| Date | Task | Notes |
| ---- | ---- | ----- |
