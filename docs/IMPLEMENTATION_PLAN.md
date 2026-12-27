# Hostel Avenue public site — implementation plan

Companion documents:

- **`docs/IMPLEMENTATION_PROGRESS.md`**: live task status. Updated after every task.
- **`docs/FRONTEND_PLAN.md`**: feature scope (W1–W10) mapped to backend FRs.
- **`API_GAPS.md`**: missing or misbehaving API endpoints. The backend agent reads it.
- **`CLAUDE.md`**: repository rules (mandatory).

---

## 1. Project analysis

### 1.1 What this app is

This is the public site and student app for Hostel Avenue, a seat-level hostel finder for Islamabad and Rawalpindi.

- **Users:** guests and `STUDENT` users only. Owners, wardens and admins use the separate dashboard (`../Hostel Avenue Admin FE`, port 3001), reached via `NEXT_PUBLIC_DASHBOARD_URL`.
- **API:** NestJS (`../Hostel Avenue BE`, `:4000/api/v1`). It is read-only from this repo, and its `docs/` folder is the product spec.
- **Language:** English only for now (user decision). There are no Urdu files, no RTL and no language switcher. next-intl stays in place with a single `en` locale so Urdu can be added later without refactoring.

### 1.2 Stack (pinned)

| Concern      | Choice                                                                                       |
| ------------ | -------------------------------------------------------------------------------------------- |
| Framework    | Next.js 15.5 App Router, React 19, TypeScript strict                                         |
| Styling      | Tailwind CSS v4, design tokens in `src/app/globals.css` (`@theme inline` → CSS variables)    |
| i18n         | next-intl 4, locale `en`, `localePrefix: 'never'`; messages type-checked (`app-config.d.ts`) |
| Server state | Server Components + ISR (`revalidate`, tags) · TanStack Query 5 in Client Components         |
| Forms        | React Hook Form 7 + Zod 4 (`src/lib/forms/auth-schemas.ts`)                                  |
| API types    | Generated only: `npm run api:types` → `src/lib/api/schema.d.ts`; aliases in `types.ts`       |
| Map          | leaflet + react-leaflet, loaded with `next/dynamic` and `ssr: false`                         |
| PWA          | Serwist (`src/sw.ts`). Cross-origin API calls are `NetworkOnly` (never cached)               |
| Icons        | lucide-react                                                                                 |

### 1.3 Architecture

```
Browser ──► Next.js (RSC + ISR) ──server fetch (lib/api/server.ts)──► NestJS API
   │                                                                     ▲
   └── Client Components ──lib/api/browser.ts (cookies, 1× refresh)─────┘
```

- **Data flow:** public pages (`/`, `/hostels`, `/h/[slug]`) fetch on the server through `serverGet`. `/h/[slug]` uses `revalidate = 60` plus the tag `hostel:<slug>`. The API calls `POST /api/revalidate` (Bearer secret) when a hostel changes.
- **Auth:** the API sets httpOnly cookies (`ha_at` / `ha_rt`). On a 401, the browser client runs a single-flight `/auth/refresh` and retries once. The middleware handles locale routing only. Student pages use `useRequireStudent()`.
- **Business rules stay in the API.** The frontend only formats values (rent, dates, distance) and maps error codes to messages.

### 1.4 Routes

| Route                                                   | Rendering                   | Notes                                                                        |
| ------------------------------------------------------- | --------------------------- | ---------------------------------------------------------------------------- |
| `/`                                                     | ISR 600 s                   | Landing: hero search, live featured hostels, cities, facilities, owner pitch |
| `/hostels`                                              | dynamic                     | Finder: URL filters, list / map tabs, load more                              |
| `/h/[slug]`                                             | ISR 60 s + tag              | Hostel page, JSON-LD, contact owner                                          |
| `/account`                                              | client (student only)       | Profile, change password, delete account                                     |
| `/login` `/signup` `/forgot-password` `/reset-password` | static shell + client forms | `(auth)` split layout                                                        |
| `/privacy` `/terms`                                     | static                      | Content from `en.json` (`legal.*`)                                           |
| `/api/revalidate`                                       | route handler               | On-demand ISR                                                                |
| `manifest`, `sw.js`, `robots`, `sitemap`, icons         | generated                   | PWA + SEO                                                                    |

### 1.5 Feature status at the start of this plan

- **W1–W7 are implemented** (foundation, landing, legal, PWA, auth, hostel page, finder, account, map). The last full quality-gate run was green, **before** the redesign started.
- **Blocked on the API (logged in `API_GAPS.md`):**
  - G1: seat requests
  - G2: click tracking
  - G3 / G4: map bounding-box and radius search
  - G5: landmarks
  - G6: seat photos
  - G7: profile edit
  - G8: "my hostel"
  - G9: public pricing
  - G10: floor sort order

### 1.6 Technical debt and issues found

| #   | Finding                                                                                                                                                                                                                                                                                                                                              | Where                                                                              |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| D1  | `tailwind-merge` didn't know the custom `text-h1…` sizes and dropped them next to colour classes (fixed in T2.2)                                                                                                                                                                                                                                     | `lib/utils/cn.ts`                                                                  |
| D2  | Class strings joined with template literals bypass `cn()`, so conflicting utilities depend on stylesheet order                                                                                                                                                                                                                                       | `site-header.tsx` (fixed), audit others                                            |
| D3  | The Next dev overlay reports **1 issue** on `/h/[slug]`                                                                                                                                                                                                                                                                                              | hostel page (T3.4)                                                                 |
| D4  | The availability table's room-type cell wraps ("1-" / "seater") at 390 px                                                                                                                                                                                                                                                                            | `availability-table.tsx`                                                           |
| D5  | There is no automated test runner. Verification is typecheck, lint, build and scripted browser screenshots                                                                                                                                                                                                                                           | repo-wide                                                                          |
| D6  | `CLAUDE.md` and `FRONTEND_PLAN.md` still describe the old "Avenue Teal" theme and Urdu/RTL                                                                                                                                                                                                                                                           | docs                                                                               |
| D7  | `npm run build` rewrites `.next/` and breaks a running `next dev` on :3000. The user must restart it after builds                                                                                                                                                                                                                                    | process                                                                            |
| D8  | The public theme now differs from the dashboard app (which still uses Avenue Teal)                                                                                                                                                                                                                                                                   | cross-app                                                                          |
| D9  | **No page is prerendered.** `getTranslations('meta')` in `generateMetadata` (locale layout + home) runs without a locale, and the `(site)` / `(auth)` layouts never call `setRequestLocale`, so next-intl reads request headers and every `/en/*` page renders on demand. ISR (`revalidate`) and `/api/revalidate` have no effect. Found during T5.3 | `[locale]/layout.tsx`, `(site)/page.tsx`, `(site)/layout.tsx`, `(auth)/layout.tsx` |
| D10 | `/h/[slug]` HTML is not cached as a full page (always `no-store`), though its data fetch is cached by tag. Cause not yet found (see progress T5.5)                                                                                                                                                                                                   | `(site)/h/[slug]/*`                                                                |

---

## 2. Redesign brief, and what is deliberately out of scope

The user asked for a premium, boutique-hotel aesthetic, referencing Star Hotels, Sona, Keto and Sogo. Required palette: navy #101C2C, ivory #F8F6F0, champagne #C6A56B, beige #E9E1D4, charcoal #242424. Fonts: an elegant serif for headings and Inter for body text.

**Design system "Avenue Luxe"**

- **Typography:** Cormorant Garamond (display, h1, h2) and Inter (UI).
- **Corners:** 6 px on cards, 4 px on controls.
- **Buttons:** uppercase, letter-spaced labels.
- **Gold:** used only for thin rules, eyebrows and one key CTA per view.
- **Imagery:** cinematic photos with a navy scrim.
- **Motion:** CSS scroll-driven reveals (no JS) and Ken Burns on the hero. Both honour `prefers-reduced-motion`.

**Not built, because this is a hostel finder, not a hotel.** Building these would mean fake content or invented backend features, which the brief itself forbids ("do not replace functional backend features with static mockups"):

- **Date-range booking, check-in/out, guest counts:** the product rents seats per month. Seat requests (FR-101) are the equivalent, built in T7.1.
- **Spa, dining and restaurant pages:** not part of the product.
- **Guest testimonials:** there are no real reviews in the API, and invented ones would be fake.
- **About / Gallery / Contact / Offers pages:** there is no matching content or route in the spec. The owner "founding partner" offer and pricing already live on `/` (#owners).

---

## 3. Roadmap

Status legend (used in `IMPLEMENTATION_PROGRESS.md`): `[ ]` pending · `[~]` in progress · `[x]` done and verified · `[!]` blocked.

### Phase 1 — Analysis & planning

| ID   | Task                                          | Done when                                            |
| ---- | --------------------------------------------- | ---------------------------------------------------- |
| T1.1 | Project analysis (this document §1)           | Architecture, routes, debt and gaps documented       |
| T1.2 | Roadmap, task breakdown, risks, test strategy | §3–§6 written                                        |
| T1.3 | Progress tracker                              | `IMPLEMENTATION_PROGRESS.md` reflects the true state |

### Phase 2 — Design system foundation (depends on Phase 1)

| ID   | Task                                                                                                                  | Files                                                                                                                  | Done when                                                                                                       |
| ---- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| T2.1 | Tokens, fonts and utilities: palette (light + dark), type scale, `photo-scrim`, `gold-rule`, `reveal`, `ken-burns`    | `app/globals.css`, `app/[locale]/layout.tsx`                                                                           | Typecheck passes; home renders the serif + palette at 390 and 1440 px                                           |
| T2.2 | `cn()` understands the custom type scale (D1)                                                                         | `lib/utils/cn.ts`                                                                                                      | `SectionHeading` titles render at `text-h1` next to a colour class                                              |
| T2.3 | Primitives: button variants and sizes, `SectionHeading`, radius sweep (hardcoded px → tokens)                         | `components/ui/button.tsx`, `ui/section-heading.tsx`, every `rounded-[Npx]`                                            | No hardcoded radius left except pills; buttons consistent on all pages                                          |
| T2.4 | Layout chrome: header transparent over the hero and solid on scroll (`HeaderShell`), mobile nav, footer, logo colours | `layout/site-header.tsx`, `layout/header-shell.tsx`, `layout/site-footer.tsx`, `layout/logo.tsx`, `header-account.tsx` | Header is readable over the photo and after scrolling; "For owners" hidden < md; footer columns stack on mobile |
| T2.5 | Licensed photography as static imports (blur placeholders), with credits                                              | `src/assets/photos/*`, `CREDITS.md`                                                                                    | Images load through `next/image`; no remote image hosts added                                                   |

### Phase 3 — Page redesign (depends on Phase 2)

| ID   | Task                                                                                                                                                                               | Files                                                                                              | Done when                                                                                                    |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| T3.1 | Landing page: photo hero + search panel, intro, live featured hostels, steps with photos, facilities linking to finder filters, cities, owners, pricing, founding offer, final CTA | `(site)/page.tsx`, `landing/hero-search.tsx`, `landing/seat-board-preview.tsx`, `en.json` `home.*` | Desktop + 390 px screenshots reviewed; no horizontal overflow; sections hide gracefully when the API is down |
| T3.2 | Hostel card: image-first, price on the photo, hover zoom, "View details"                                                                                                           | `hostel/hostel-card.tsx`                                                                           | Renders in home + finder; whole card is clickable; skeleton matches                                          |
| T3.3 | Finder page: editorial header, sticky filter bar offset, filter dialog, list/map tabs, empty/error states                                                                          | `(site)/hostels/page.tsx`, `loading.tsx`, `finder/*`                                               | Filters, load more and map verified at 390 + 1440 px                                                         |
| T3.4 | Hostel page: header, gallery, availability table (D4), rooms explorer, seat sheet, contact sidebar + mobile sticky bar, dev-overlay issue (D3)                                     | `(site)/h/[slug]/*`, `hostel/*`                                                                    | No dev-overlay issue; table readable at 360 px; contact flow works for guest + student                       |
| T3.5 | Auth pages: photographic split layout, larger serif titles, form polish                                                                                                            | `(auth)/layout.tsx`, `(auth)/*/page.tsx`, `auth/*`                                                 | Login, signup, forgot and reset verified at 390 + 1440 px; validation + API errors display                   |
| T3.6 | Account page: editorial header, cards for profile / password / delete                                                                                                              | `account/*`                                                                                        | Verified with a real student session                                                                         |
| T3.7 | Legal pages                                                                                                                                                                        | `legal/legal-page.tsx`                                                                             | Privacy + terms verified                                                                                     |
| T3.8 | System states: 404, error boundary, loading skeletons, toast, dialog                                                                                                               | `not-found.tsx`, `error.tsx`, `loading.tsx`, `ui/toast.tsx`, `ui/dialog.tsx`                       | Each state viewed once in the browser                                                                        |

### Phase 4 — Responsive, accessibility & motion QA (depends on Phase 3)

| ID   | Task                                                                                                                     | Done when                                                                             |
| ---- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| T4.1 | 360 px sweep of every route (true device emulation via DevTools, not a cropped window)                                   | `scrollWidth == 360` on every route; nothing clipped                                  |
| T4.2 | Dark-mode sweep (`prefers-color-scheme: dark`)                                                                           | Text and controls readable; no navy-on-navy                                           |
| T4.3 | Accessibility: contrast of `accent-text` / `muted` on ivory, focus rings, `alt` on photos, heading order, reduced motion | AA contrast confirmed by calculation; keyboard tab-through of header, finder and auth |
| T4.4 | Browser console: no errors on any route                                                                                  | DevTools log empty (warnings noted)                                                   |

### Phase 5 — Quality gates (depends on Phase 4)

| ID   | Task                                                                                                                                        | Done when                                                                                                                                                                    |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T5.1 | `npm run format` then `npm run lint`                                                                                                        | 0 errors, 0 warnings, Prettier clean                                                                                                                                         |
| T5.2 | `npm run typecheck`                                                                                                                         | 0 errors                                                                                                                                                                     |
| T5.3 | `npm run build` (in an isolated copy, so the user's dev server isn't broken; D7)                                                            | Build succeeds; route table recorded                                                                                                                                         |
| T5.4 | Restore static + ISR rendering (D9): pass `locale` to `getTranslations` in `generateMetadata`; call `setRequestLocale` in the group layouts | `prerender-manifest.json` lists `/en`, `/en/privacy`, `/en/terms`, auth pages with the expected `revalidate`; `/en/hostels` stays dynamic; hostel pages are cached on demand |
| T5.5 | Full-page ISR for `/h/[slug]` (D10)                                                                                                         | `x-nextjs-cache: MISS` then `HIT` on repeated requests to a production build                                                                                                 |

### Phase 6 — Documentation sync (depends on Phase 5)

| ID   | Task                                                                    | Done when                                   |
| ---- | ----------------------------------------------------------------------- | ------------------------------------------- |
| T6.1 | `CLAUDE.md`: English-only, Avenue Luxe design system, fonts, photo rule | No mention of Avenue Teal / Urdu as current |
| T6.2 | `FRONTEND_PLAN.md`: statuses W1–W10 + progress log                      | Matches the code                            |
| T6.3 | `API_GAPS.md` reviewed; new gaps appended                               | Up to date                                  |
| T6.4 | Final review + summary to the user                                      | Report delivered                            |

### Phase 7 — Features that waited for the API (G1–G8 are available since 2026-12-27; G9 is still open)

| ID   | Feature                                            | Gap    |
| ---- | -------------------------------------------------- | ------ |
| T7.1 | Seat request flow + "My requests" (FR-101)         | G1     |
| T7.2 | Click tracking (FR-70)                             | G2     |
| T7.3 | Map bounding-box / radius / draw search (FR-63/64) | G3, G4 |
| T7.4 | Landmarks + seat photos on the hostel page         | G5, G6 |
| T7.5 | Student profile edit / "My hostel"                 | G7, G8 |
| T7.6 | Live pricing numbers on the landing page           | G9     |

---

## 4. Task dependencies

```
T1.* ─► T2.1 ─► T2.2 ─► T2.3 ─► T2.4 ─► T3.1 … T3.8 ─► T4.* ─► T5.* ─► T6.*
                  │                ▲
                  └──── T2.5 ──────┘ (photos needed by T3.1, T3.5)
T3.2 (card) ─► T3.1 (featured row) and T3.3 (finder)
T7.6 ─ blocked externally (API_GAPS G9); T7.1–T7.5 are independent of the redesign
```

## 5. Testing strategy

There is no unit or e2e test runner in the repo (D5). Adding Playwright would be a new dependency, so it's proposed, not assumed. Every task is verified with:

1. **Static checks:** `npm run typecheck` after every code task. `npm run lint` (ESLint + Prettier) at the latest in Phase 5.
2. **Visual checks:** a preview copy (`/tmp/ha-web`, `next dev -p 3010`) runs against a temporary local API (`:4099`, the user's own BE build). Screenshots come from headless Chrome over the DevTools protocol with real device emulation (`Emulation.setDeviceMetricsOverride`) at **390/360 px** and **1440 px**. The page `scrollWidth` is recorded to catch horizontal overflow.
3. **Functional checks against the API:** finder filters change results; "load more"; map tab; hostel page contact (guest sees "log in to contact", student sees phone/WhatsApp); signup → login → account → change password; error codes show translated messages.
4. **Regression rule:** a task is `[x]` only when its "done when" criteria pass and earlier pages still render.

## 6. Risks

| Risk                                                   | Mitigation                                                                   |
| ------------------------------------------------------ | ---------------------------------------------------------------------------- |
| Hotel-style redesign drifts into fake features         | Scope limit in §2; every section is backed by real API data or existing copy |
| Cormorant is thin at small sizes                       | Used only for display / h1 / h2 and numbers ≥ 20 px; UI text stays Inter     |
| Gold text contrast                                     | `accent-text` #7D5F2C on ivory (≈ 5.2:1); bright gold only on navy           |
| `animation-timeline` unsupported in some browsers      | Wrapped in `@supports`, so content is visible without it                     |
| Transparent header unreadable over light photos        | Navy scrim on the hero; header turns solid after 24 px of scroll             |
| Stock photos implying a specific hostel                | Used only for marketing sections; hostel pages show the owner's photos only  |
| API down → empty landing sections                      | Every fetch has `.catch(() => [])`, and the sections render conditionally    |
| `next build` breaks the user's running dev server (D7) | Build in an isolated copy for verification; tell the user                    |
| Theme now differs from the dashboard (D8)              | Documented; the dashboard app is out of scope for this repo                  |
