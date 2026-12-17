# CLAUDE.md — Hostel Avenue public site (`hostel-avenue-web`)

Rules for every task in this repository, for every AI agent and developer. If a task seems to require breaking one, **stop and ask**.

This app is the **public site + student app** of Hostel Avenue: Next.js 15 on port **3000**. It serves **guests and `STUDENT` users only**.

| Sibling project                  | Where                                                                                     | Notes                                                                                         |
| -------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| API (NestJS)                     | `../Hostel Avenue BE` — `http://localhost:4000`, Swagger at `/docs`, spec at `/docs-json` | **Read only** from here. Its `docs/` are the product spec                                     |
| Owner / warden / admin dashboard | `../Hostel Avenue Admin FE` — port 3001                                                   | Separate app. **No dashboard code in this repo.** Link to it with `NEXT_PUBLIC_DASHBOARD_URL` |

Never edit files outside this folder. Never commit or push unless asked. Never commit `.env*` files (only `.env.example`).

| Doc                                                               | Read it when                                                                        |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `docs/README.md`                                                  | Index of the docs and how task status is tracked                                    |
| `docs/IMPLEMENTATION_PLAN.md` / `docs/IMPLEMENTATION_PROGRESS.md` | Starting any task — roadmap, known debt, and the live status of every task          |
| `docs/FRONTEND_PLAN.md`                                           | Feature scope W1–W10 mapped to backend FRs                                          |
| `API_GAPS.md`                                                     | An endpoint is missing or misbehaves — append it there (the backend agent reads it) |
| `../Hostel Avenue BE/docs/TECH_STACK.md` §2.2, §5.2, **§13.7**    | Any code change (frontend rules)                                                    |
| `../Hostel Avenue BE/docs/APPLICATION_FLOWS.md`                   | Building a screen — follow the flow for that FR (Module 10, FR-100, FR-94/95/96)    |
| `../Hostel Avenue BE/docs/REQUIREMENTS.md`                        | Scope / phase of a feature                                                          |

---

## 1. Stack

Next.js 15 App Router · React 19 · TypeScript strict · Tailwind CSS v4 (tokens in `src/app/globals.css`) · next-intl (single `en` locale for now — English only, LTR; Urdu/RTL to be added later) · TanStack Query (client server-state) · React Hook Form + Zod (forms) · lucide-react (icons) · Leaflet / react-leaflet (map, dynamic import only) · Serwist (PWA). npm only.

## 2. Layout

```
src/
├── app/
│   ├── [locale]/
│   │   ├── (site)/           # pages with header + footer: home, hostels, h/[slug], account, privacy, terms
│   │   └── (auth)/           # login, signup, forgot-password, reset-password (minimal chrome)
│   ├── api/revalidate/       # on-demand ISR called by the API
│   ├── manifest.ts, sw.ts, robots.ts, sitemap.ts
│   └── globals.css           # design tokens + utilities (Avenue Luxe)
├── components/
│   ├── ui/                   # design-system primitives (button, input, dialog/sheet, toast, skeleton…)
│   ├── layout/               # header (+ HeaderShell), footer, logo, error view, support button
│   └── features/             # hostel-card, seat-tile, room-list, filters, contact-owner, map…
├── assets/photos/            # licensed marketing photos (static imports, see CREDITS.md)
├── config/env.ts             # ONLY place that reads process.env (Zod-validated)
├── lib/api/                  # schema.d.ts (generated) · types.ts (aliases) · browser.ts / server.ts clients · endpoints/
├── lib/utils/                # display helpers only (format, cn, safe-next)
├── hooks/                    # TanStack Query hooks per feature
├── i18n/                     # next-intl routing / navigation / request
├── messages/                 # en.json — every user-facing string (typed via i18n/app-config.d.ts)
└── middleware.ts             # locale routing only (no auth checks — see §4)
```

## 3. Rules (from TECH_STACK §13.7 — mandatory)

- **Env** is read only in `src/config/env.ts` (ESLint enforces it). Server-only values never get `NEXT_PUBLIC_`.
- **One API client**: `lib/api/browser.ts` (Client Components) and `lib/api/server.ts` (Server Components). Components never call `fetch` with a URL.
- **Types only from the OpenAPI spec**: `npm run api:types` (API must run on :4000, or set `API_SPEC_URL`). Add friendly aliases in `lib/api/types.ts`. **Never hand-write API types.** If the spec lacks something, add it to `API_GAPS.md` — do not work around it.
- **No business logic** in the frontend. Seat status, gender rule, limits, prices come from the API. Display helpers only.
- API error `code` → translated message (`errors.*` in `en.json`, `useErrorMessage`). `400 VALIDATION_ERROR` details → form fields.
- **i18n**: every user-facing string in `en.json` (no hardcoded copy — keeps Urdu a drop-in later). In `generateMetadata` pass the `locale` to `getTranslations`, and call `setRequestLocale` in every layout/page — otherwise next-intl reads headers and the page loses static rendering / ISR. A route-level `not-found.tsx` gets no `params`, so if it is translated make it a Client Component. Tailwind logical utilities only (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`) — never `ml-/mr-/pl-/pr-/left-/right-`. Numbers, prices, phones: wrap in `.ltr-nums`.
- **Performance**: Server Components by default; `"use client"` as low as possible. Public pages use ISR (`revalidate`, tags). Heavy libs (Leaflet) via `next/dynamic` with `ssr: false`. `next/image` for photos. Mobile-first from **360 px**.
- **State**: server state → TanStack Query / Server Components; URL state → finder filters; form state → RHF; small Context for UI. No Redux / Zustand.
- No server-side in-memory state. No hardcoded URLs, ports, prices or limits.

## 4. Auth

- Cookies `ha_at` (access, 15 min) / `ha_rt` (refresh, path `/api/v1/auth`) are httpOnly on the API domain. Browser calls use `credentials: 'include'`; every mutation sends `Content-Type: application/json` (API CSRF guard).
- On `401` the browser client runs **one** `POST /auth/refresh` (single-flight) and retries once.
- `middleware.ts` does **not** check auth (the web can't see the refresh cookie). Student pages use `useRequireStudent()` → guests go to `/login?next=…`.
- After login: `STUDENT` → `next` (or `/hostels`); `OWNER` / `STAFF` / `SUPER_ADMIN` → `NEXT_PUBLIC_DASHBOARD_URL`.

## 5. Design system — "Avenue Luxe"

Boutique-hotel look for the public site (the dashboard app still uses its own "Avenue Teal"). Tokens live in `globals.css` (`@theme inline` → CSS variables) with light + dark values. Use the tokens (`bg-primary`, `text-heading`, `text-accent-text`, `border-control`, `bg-seat-available` …), never raw hex in components.

- Palette: midnight navy `#101C2C` (primary) · warm ivory `#F8F6F0` (bg) · champagne gold `#C6A56B` (accent — thin rules, eyebrows, one key CTA per view; never large fills) · soft beige `#E9E1D4` (borders) · charcoal `#242424` (text). Gold **as text** on light surfaces is `accent-text` `#7D5F2C` (AA).
- Type: **Cormorant Garamond** for `text-display` / `text-h1` / `text-h2` (serif, ≥ 20 px only) · **Inter** for everything else. Eyebrows: `text-eyebrow` + `gold-rule`. Use `SectionHeading` for section titles. The custom sizes are registered in `cn()` (tailwind-merge) — always merge classes with `cn`, not template strings.
- Shape: 6 px cards (`--radius-card`), 4 px controls (`--radius-control`); buttons are uppercase + letter-spaced (`buttonClasses`). Pills only for chips/badges.
- Seat status — identical everywhere (tiles, pins, badges): available `#16A34A`, next month `#D97706`, occupied `#E11D48`, unknown `#94A3B8`. Always pair colour with text/icon (colour-blind users).
- Imagery: marketing photos only from `src/assets/photos` (static import → blur placeholder) with `photo-scrim` for text on top; hostel pages show the owner's photos only.
- Motion 150–700 ms, CSS only: `reveal` (scroll-driven, inside `@supports`), hover zoom on photos, `ken-burns` on the hero; skeletons instead of spinners; reduced motion respected globally.
- Accessibility (WCAG AA): two-tone focus ring (`--focus-ring` + `--focus-gap`, visible on ivory and navy); form fields use `border-control` (3:1); one `h1` per page; labels on every control.

## 6. Definition of done (every task)

`npm run lint` ✅ · `npm run typecheck` ✅ · `npm run build` ✅ · checked in the browser at 360 px and desktop (light + dark) · `docs/IMPLEMENTATION_PROGRESS.md` updated (task `[x]` only after verification) · new API problems in `API_GAPS.md`.
