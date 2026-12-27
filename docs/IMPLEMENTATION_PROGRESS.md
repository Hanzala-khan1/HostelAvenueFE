# Implementation progress

Plan: `docs/IMPLEMENTATION_PLAN.md`. Legend: `[ ]` pending · `[~]` in progress · `[x]` done **and verified** · `[!]` blocked.

A task becomes `[x]` only after its "done when" criteria in the plan pass. Update this file before starting the next task.

## Phase 1 — Analysis & planning

- [x] **T1.1** Project analysis. _Verified:_ routes, stack, data flow, debt D1–D8 and API gaps documented in plan §1.
- [x] **T1.2** Roadmap, tasks, dependencies, testing, risks. _Verified:_ plan §2–§6.
- [x] **T1.3** Progress tracker (this file).

## Phase 2 — Design system foundation

- [x] **T2.1** Tokens, fonts, utilities. _Verified:_ `tsc` clean; Cormorant + Inter and the Avenue Luxe palette render on `/` at 390 and 1440 px.
- [x] **T2.2** `cn()` knows the custom type scale (D1). _Verified:_ section titles render at `text-h1` (before the fix they fell back to body size).
- [x] **T2.3** Primitives + radius sweep. _Verified:_ filter sheet (390 px), finder + hostel page (1440 px) show consistent buttons, chips and inputs. Dialog and `CardTitle` titles moved to serif `text-h2` for consistency. Account cards are re-checked in T3.6.
- [x] **T2.4** Header / footer / logo. _Verified:_ transparent header over the hero (1440 + 390 px), solid ivory after scrolling, "For owners" hidden below `md`, footer stacks to one column at 390 px. The account dropdown over the clear header is checked with a student session in T3.6.
- [x] **T2.5** Photography. _Verified:_ 9 Unsplash-licence photos in `src/assets/photos` (credits file), served through `next/image` with blur placeholders; no new remote hosts.

## Phase 3 — Page redesign

- [x] **T3.1** Landing page. _Verified:_ desktop + 390 px, `scrollWidth` 1440 / 390 (no overflow), live featured hostels and cities from the API, duplicate photo removed. With the API stopped, `/` still returns 200 and the featured section hides (page 11.7k → 7k px tall).
- [x] **T3.2** Hostel card. _Verified:_ in the home featured row and the finder list at 390 + 1440 px; full-card link; skeleton aspect matches.
- [x] **T3.3** Finder page. _Verified:_ editorial header + sticky filter offset (390 + 1440 px), filter sheet, map tab with price pins (1440 px), empty state (`?rentMax=1000`, 390 px), error state (API stopped). Skeleton aligned to the new header width; grid gap 6. _Not exercisable:_ load more (3 hostels < page size 20; code unchanged since W5).
- [x] **T3.4** Hostel page. _Verified:_
  - **D3 fixed.** The hydration mismatch came from `ContactOwner`: the server renders the "pending" skeleton, but `/me` could settle before that subtree hydrated. `useMe` now reports pending until hydration ends (`useSyncExternalStore`), which fixes every consumer. No console exceptions on `/h/…`, `/` or `/hostels`.
  - **D4 fixed.** The seater label no longer breaks; the AC badge sits below it on phones; rent ranges can wrap at the dash.
  - **New bug found and fixed.** The page grid had no explicit mobile column, so the main column grew to 387 px at a 360 px viewport. Added `grid-cols-1`; `scrollWidth` is now 360.
  - **Seat tiles.** Clickable (free) tiles were narrower than taken ones (`w-full` added).
  - **Sticky contact bar.** Now "Rs 12,000 / from · 5 free seats" plus the shared button style; it no longer truncates at 360 px.
  - **Seat sheet.** Opens as a bottom sheet with a serif title (390 px).
- [x] **T3.5** Auth pages. _Verified:_ login (1440 + 390 px), signup / forgot / reset (390 px). Wrong credentials show the translated API error ("Wrong phone number or password."); an empty signup submit shows per-field validation. Fixed: the mobile photo band height varied per page (grid row stretch → `grid-rows-[auto_1fr]`, `min-h-56`), and the card stretched to the screen bottom (`items-start`).
- [x] **T3.6** Account page. _Verified with a real student session_ (demo student `0300 7770001` created through the signup UI against the local API). Signup redirects to `/hostels?gender=BOYS`. The account page shows correctly at 1440 + 390 px. The header menu works both over the hero (clear mode) and on solid pages. Contact reveal on `/h/…` returns call + WhatsApp. Polish: account header eyebrow, badges always in Inter (one had inherited the serif), menu phone formatted via `formatPhone`.
- [x] **T3.7** Legal pages. _Verified:_ privacy (390 px) and terms (1440 px): eyebrow, serif title, gold italic section numbers, readable measure (max-w-3xl).
- [x] **T3.8** System states. _Verified:_
  - **404.** App-level 404 (390 px) and hostel "not listed" (1440 px).
  - **Toast.** "You are logged out." appears after a real logout from the header menu, which redirects to `/`.
  - **Dialog / sheet.** Checked in T2.3 / T3.4.
  - **Error boundary.** With the API stopped, an uncached hostel page shows "Something went wrong". _Fixed:_ the only boundary was at locale level and dropped the header and footer, so I added `(site)/error.tsx`, sharing a new `ErrorView` with the locale boundary.
  - **Loading skeletons.** Reviewed in code only (too brief to capture); their widths match their pages (finder `max-w-7xl`, hostel `max-w-6xl`).

## Phase 4 — Responsive, accessibility & motion QA

- [x] **T4.1** 360 px sweep. _Verified:_ `scrollWidth == 360` on all 14 routes (`/`, `/hostels`, `/hostels?city=rawalpindi`, 3 hostel pages, login, signup, forgot, reset, privacy, terms, `/account` → login redirect for guests, 404). Home hero and signup reviewed visually at 360 px.
- [x] **T4.2** Dark-mode sweep. _Verified_ (`prefers-color-scheme: dark`): home, finder, hostel page (1440 px), login (390 px). Tokens swap correctly, gold CTAs read on dark, seat tiles stay legible, no navy-on-navy text.
- [x] **T4.3** Accessibility. _Verified:_
  - **Contrast** calculated for 18 colour pairs. Fixed three failures:
    - free-seat text 4.42 → `#147A3B` 4.77:1
    - gold focus ring 2.16:1 → two-tone navy ring + ivory gap 15.9:1, visible on ivory **and** navy
    - input borders 1.65:1 → new `border-control` token `#958A74` (3.4:1); input focus is now a navy border instead of gold
  - **Keyboard:** real Tab presses over DevTools reach the skip link → logo → hero CTAs → search fields in a logical order, with the ring visible over the photo. Hero search selects now show an inset 2px focus outline (they had only a 1.1:1 tint).
  - **Headings:** `/hostels` was h1→h3, so the results count is now an `h2`. On auth pages a decorative brand `h2` came before the `h1`, so it is now a `<p>`.
  - **Images and labels:** all images have `alt`; every signup field has a label.
  - **Reduced motion:** all 14 `.reveal` sections are at opacity 1 and the hero animation is neutralised.
- [x] **T4.4** Browser console. _Verified:_ 12 routes as a guest and 5 as a logged-in student show **no** exceptions, errors or warnings. The only network log lines are the expected guest `401`s on `/me` + one refresh attempt (session probe by design). Fixed the Next.js `scroll-behavior: smooth` warning (`data-scroll-behavior="smooth"` on `<html>`). Also re-verified: login with `?next=/account` lands on `/account`.

- [x] **T4.3a** (follow-up found during the T5.4 regression pass) 404 pages had no `h1`. `EmptyState` now takes `titleAs`, and both not-found pages use `h1`. _Verified:_ `/nope` → h1 "Page not found", `/h/no-such-hostel-xyz` → h1 "This hostel isn't listed".

## Phase 5 — Quality gates

- [x] **T5.1** `npm run format` + `npm run lint`. _Verified:_ Prettier rewrote 20 files (formatting only); `eslint . --max-warnings 0` reports 0 problems; `prettier --check` is clean.
- [x] **T5.2** `npm run typecheck`. _Verified:_ `tsc --noEmit` exit 0.
- [x] **T5.3** `npm run build` (isolated copy `/tmp/ha-build`). _Verified:_ build succeeds; 105 kB shared JS; middleware 51.8 kB; largest route `/account` 193 kB first load. **But** `prerender-manifest.json` shows no `/en/*` page was prerendered, so I logged **D9** and added T5.4.
- [x] **T5.4** Restore static + ISR rendering (D9). _Verified on a production build (`next start`, response headers):_
  - Fixes:
    - `generateMetadata` now passes `locale` to `getTranslations`
    - the `(site)` / `(auth)` layouts call `setRequestLocale`
    - the hostel `not-found.tsx` is a Client Component (as a Server Component it read `headers()` with every hostel page)
    - the hostel route has `generateStaticParams() { return [] }` (on-demand)
  - Results:
    - Prerendered: `/en` (ISR 60 s: `x-nextjs-cache: HIT`, later `STALE`, i.e. background regeneration), `/en/privacy`, `/en/terms`, forgot, reset and the account shell (`HIT`).
    - `/en/hostels` stays dynamic by design.
    - `/login` and `/signup` stay dynamic on purpose: they read `?next=` on the server; light pages, no API calls.
    - Hostel pages: the API data is cached per hostel under the tag `hostel:<slug>` (cache debug log shows the fetch-cache hit on the 2nd request).
    - `/api/revalidate`: 401 with a wrong secret, `{"revalidated":1}` with the right one.
  - Home `revalidate` aligned to 60 s (Next.js uses the shortest fetch revalidate on the page).
- [~] **T5.5** Full-page (HTML) ISR cache for `/h/[slug]` (**D10**, open). Responses are still `Cache-Control: no-store` with no `x-nextjs-cache`, although `dynamic = 'error'` renders without complaint and the route is registered as on-demand ISR (`fallback: null`). Ruled out: next-intl header fallback (one source fixed), dynamic APIs, the locale middleware cookie (home / privacy set it too and are cached), streaming via `loading.tsx`. _Impact:_ the HTML renders per request; the data is still cached and tag-invalidated, so API load is unaffected. _Next step:_ reproduce in a minimal route (with and without the `[locale]` parent's `generateStaticParams`) or try Next's `dynamicParams` explicitly.

## Phase 6 — Documentation sync

- [x] **T6.1** `CLAUDE.md`. _Verified:_ the stack, layout, i18n rule (en-only + `setRequestLocale` / metadata-locale / client not-found lessons from D9), the §5 design system (Avenue Luxe palette, fonts, shape, imagery, motion, focus/contrast rules) and the DoD (light + dark, progress file) are all rewritten. `grep` finds Urdu/Teal only in intentional mentions ("added later", "dashboard still uses Avenue Teal").
- [x] **T6.2** `FRONTEND_PLAN.md`. _Verified:_ statuses match the code: W1–W5 ✅ (W2: live prices ⛔ G9; W4: D10 open), W6 / W7 🔄 (blocked parts), W8–W10 ⛔. Old theme, Urdu and RTL references removed; progress log filled.
- [x] **T6.3** `API_GAPS.md` review. _Verified:_ G1–G10 still accurate; nothing found in this pass is an API gap (D9 / D10 are frontend; the empty university list in the local DB is seed data, not an endpoint problem).
- [x] **T6.4** Final review. _Verified on the final code:_ `npm run lint` clean, `npm run typecheck` 0 errors, production build OK (isolated copy; 105 kB shared JS). Preview server, temporary API and headless Chrome stopped. Open items carried forward: **T5.5 / D10** and Phase 7 (API-blocked).

## Phase 7 — Features that waited for the API

- [x] **T7.1** Seat requests + "My requests" (FR-101, G1). Form in the seat sheet, `/account/seat-requests` (status, cancel, contact), latest 3 on `/account`, header menu link. _Verified:_ scripted browser run against a copy of the dev database (send, duplicate, limit, accept, reject, cancel, cancel after accept, gender rule, guest login), list at 360 px without overflow, form and list in dark at 360 px, account in light at 1280 px. _Not exercised:_ load more, and the "closed by hostel" state.
- [x] **T7.2** Click tracking (FR-70, G2). Page view, call and WhatsApp clicks on the hostel page go to `POST /public/events` (`fetch` + `keepalive`, failures ignored) with the source from `?from=` (or `?src=share`). Login links on the hostel page keep the source. _Verified:_ scripted browser run against a copy of the dev database (every source, finder → login → reveal → call → WhatsApp, repeat click stored once, tracking down, unlisted page). No visual change. _Not checked:_ the owner's "Leads" page in the dashboard.
- [x] **T7.3** Map bbox / radius / draw (FR-63, FR-64, G3, G4). The finder map loads its own pins for the visible box (`GET /public/hostels/map`, asked again 300 ms after a move), clusters pins that would overlap (`lib/finder/cluster.ts`, no new dependency) and stays mounted while filters change. Tools: point + 0.5–5 km slider, or tapped corners (3–50); the area lives in the URL (`near` + `radiusKm` / `polygon`), so it also filters the list and can be shared. Corners are tapped, not drawn freehand, so a finger can still pan the map. Also fixed: changing a filter no longer switches the map back to the list; popups follow the dark theme; map controls stay below the sticky filter bar. _Verified:_ scripted browser run at 360 and 1280 px, light and dark, against a copy of the dev database with 30 sample hostels added (map tiles were stubbed). _Not checked:_ real map tiles, and the "zoom in to see more" note (needs over 500 hostels).
- [x] **T7.4** Landmarks + seat photos (FR-13, FR-19, G5, G6). "Nearby" section on `/h/[slug]` (nearest first, distance, link to the finder near that place; hidden when empty). Seat photos as a swipeable strip in the seat sheet; seats with photos carry a camera mark. _Verified:_ scripted browser run at 360 and 1280 px, light and dark, against a copy of the dev database with sample landmarks and photos (a local picture stood in for the CDN image). _Not checked:_ real photos from R2; photos of taken seats are not reachable, because taken tiles do not open a sheet.
- [x] **T7.5** Profile edit + "My hostel" (FR-100, G7, G8). "Edit profile" dialog on `/account` (occupation, university / company, location) and a "My hostel" card (room, seat, since, status). The occupation fields are now one component shared with signup; switching occupation there clears the other occupation's values. _Verified:_ scripted browser run against a copy of the dev database (all occupations saved, listed / unlisted university, required and API errors, list failure + retry, cancel, live stay, notice given, no stay, signup), 360 px without overflow; dialog viewed at 360 px dark and 1280 px light, account page in light at both widths. _Not checked:_ the stay was linked directly in the copy, not through the owner's "Add as resident".
- [x] **T7.6** Live pricing on the landing page (FR-94, G9). `PricingPanel` lists the trial, the plans (seat limit, minimum bill, per-seat rate, city rates) and the prepaid discounts from `GET /public/plans`. With no priced plan (today's state) or no API answer, the earlier text without numbers stays. `/api/revalidate` now also drops the `plans` tag for `/`: `revalidatePath` alone rebuilt the page with the old fetched prices. _Verified:_ scripted browser run at 360 and 1280 px, light and dark, against a copy of the dev database; prices set, changed and switched off through the admin API show on the next page load. _Not checked:_ the landing page while the API is down; changing prices from the dashboard screen itself.
- [x] **Cities from the API** (owner request). No city is fixed in the code: the home search, featured hostels and Locations, finder, signup / profile universities, sitemap, footer, login panel and page descriptions use `GET /public/master-data/cities`, `GET /public/hostels/cities` and `GET /public/master-data/universities`. Cities with hostels come first in the pickers; texts say "Pakistan" while no hostel is listed. Layouts never await a fetch: city names load in their own `Suspense` boundary, otherwise streamed pages hit React error #418.

---

## Decisions log

_Docs index:_ `docs/README.md` (added 2026-12-18 at the user's request) explains every document and the status workflow.

| Date       | Decision                                                                                                                                                              |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-18 | English only for now; next-intl kept with a single `en` locale (user request).                                                                                        |
| 2026-12-18 | "Midnight & Champagne" replaced by **Avenue Luxe** (user's luxury-hotel brief + palette). Cormorant Garamond + Inter.                                                 |
| 2026-12-18 | Hotel-only features (date booking, spa, dining, testimonials, about/gallery/offers pages) **not built**: no API or content behind them; they would be fake (plan §2). |
| 2026-12-18 | Scroll reveals use CSS `animation-timeline: view()` inside `@supports`, so there is no JS cost and content still shows where unsupported.                             |
| 2026-12-18 | Photos are static imports from `src/assets/photos` (blur placeholder, no remote host config).                                                                         |
| 2026-12-18 | Visual QA uses DevTools device emulation; headless `--window-size` clamps at 500 px and gave false "overflow" crops.                                                  |

## Test log

| Date       | Task      | Check                                                                                 | Result                                                                                                          |
| ---------- | --------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 2026-12-18 | T2.1–T3.1 | `npx tsc --noEmit`                                                                    | ✅ 0 errors                                                                                                     |
| 2026-12-18 | T3.1      | `/` at 1440 × full page, 390 × full page                                              | ✅ scrollWidth 1440 / 390                                                                                       |
| 2026-12-18 | T2.2      | Section titles size                                                                   | ❌ → fixed (`extendTailwindMerge`) → ✅                                                                         |
| 2026-12-18 | T2.4      | Mobile header                                                                         | ❌ "For hostel owners" visible → fixed with `cn()` → ✅                                                         |
| 2026-12-18 | T3.1      | API stopped: `/`, `/hostels`, `/h/…`                                                  | ✅ 200 everywhere; featured hidden; finder shows "could not load"; hostel page served from ISR cache            |
| 2026-12-18 | T3.4      | `/h/margalla…` at 390 px                                                              | ⚠️ dev overlay "1 issue" (D3), table wrap (D4)                                                                  |
| 2026-12-18 | T3.4      | DevTools console on `/h/…`, `/`, `/hostels`                                           | ✅ no exceptions after the `useMe` hydration guard (only the expected guest 401s on `/me` + refresh)            |
| 2026-12-18 | T3.4      | `/h/…` at 360 px                                                                      | ❌ scrollWidth 387 → `grid-cols-1` → ✅ 360                                                                     |
| 2026-12-27 | T7.1      | ESLint, Prettier, `tsc --noEmit`                                                      | ✅ clean                                                                                                        |
| 2026-12-27 | T7.1      | Production build (isolated copy)                                                      | ✅ `/account/seat-requests` 177 kB, `/h/[slug]` 201 kB first load, shared 105 kB                                |
| 2026-12-27 | T7.1      | Seat request browser run (23 checks)                                                  | ✅ all pass; no unexpected console errors                                                                       |
| 2026-12-27 | T7.5      | ESLint, Prettier, `tsc --noEmit`, production build (isolated copy)                    | ✅ clean; `/account` 199 kB, `/signup` 186 kB first load                                                        |
| 2026-12-27 | T7.5      | Switching occupation back                                                             | ❌ saved values not restored (radios share one `onChange`) → fixed → ✅                                         |
| 2026-12-27 | T7.5      | Profile + "My hostel" + signup browser run                                            | ✅ (one check failed on a date hardcoded in the script; the page matched the database)                          |
| 2026-12-27 | T7.2      | ESLint, Prettier, `tsc --noEmit`, production build (isolated copy)                    | ✅ clean; `/h/[slug]` 202 kB first load                                                                         |
| 2026-12-27 | T7.2      | Tracking browser run (15 checks)                                                      | ✅ all pass; found API timestamps 5 h early → G11                                                               |
| 2026-12-27 | T7.4      | ESLint, Prettier, `tsc --noEmit`, production build (isolated copy)                    | ✅ clean; `/h/[slug]` 203 kB first load                                                                         |
| 2026-12-27 | T7.4      | Landmarks + seat photos browser run (360 / 1280 px, light / dark)                     | ✅ all pass                                                                                                     |
| 2026-12-27 | T7.3      | ESLint, Prettier, `tsc --noEmit`, production build (isolated copy)                    | ✅ clean; `/hostels` 188 kB first load                                                                          |
| 2026-12-27 | T7.3      | Map + area search browser run (360 / 1280 px, light / dark)                           | ✅ all pass in both theme pairs; one earlier run stalled in both windows at once, not reproduced in two repeats |
| 2026-12-27 | T7.6      | ESLint, Prettier, `tsc --noEmit`, production build (isolated copy)                    | ✅ clean                                                                                                        |
| 2026-12-27 | T7.6      | Live pricing browser run (18 checks)                                                  | ❌ old prices after an admin change (fetch cache kept) → `plans` tag → ✅ all pass                              |
| 2026-12-27 | Cities    | ESLint, Prettier, `tsc --noEmit`, production build (isolated copy)                    | ✅ clean                                                                                                        |
| 2026-12-27 | Cities    | Hydration error #418 on `/hostels`                                                    | ❌ 19 of 336 loads (0 of 340 before the change): fetch awaited in the layout → `Suspense` → ✅ 0 of 242         |
| 2026-12-27 | Cities    | Browser run with 605 cities (360 / 1280 px, light / dark), and with no listed hostels | ✅ all pass                                                                                                     |
