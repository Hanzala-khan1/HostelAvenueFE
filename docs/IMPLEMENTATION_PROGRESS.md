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
- [~] **T3.4** Hostel page. _(in progress)_ Heading done. Open: **D3** dev-overlay "1 issue", **D4** room-type cell wraps at 390 px, sticky contact bar styling, gallery, seat sheet.
- [~] **T3.5** Auth pages. Photo split layout + serif titles; signup verified at 390 px. Still to verify: login / forgot / reset at 390 + 1440 px, error display.
- [ ] **T3.6** Account page (needs a student session).
- [~] **T3.7** Legal pages. Code done; not yet viewed.
- [ ] **T3.8** System states (404, error, loading, toast, dialog).

## Phase 4 — Responsive, accessibility & motion QA

- [ ] **T4.1** 360 px sweep of every route.
- [ ] **T4.2** Dark-mode sweep.
- [ ] **T4.3** Accessibility (contrast, focus, alt, headings, reduced motion).
- [ ] **T4.4** Browser console clean on every route.

## Phase 5 — Quality gates

- [ ] **T5.1** `npm run format` + `npm run lint`
- [ ] **T5.2** `npm run typecheck`
- [ ] **T5.3** `npm run build` (isolated copy)

## Phase 6 — Documentation sync

- [ ] **T6.1** `CLAUDE.md` (English-only, Avenue Luxe)
- [ ] **T6.2** `FRONTEND_PLAN.md` statuses + log
- [ ] **T6.3** `API_GAPS.md` review
- [ ] **T6.4** Final review + summary

## Phase 7 — Blocked on the API

- [!] **T7.1** Seat requests + "My requests". G1
- [!] **T7.2** Click tracking. G2
- [!] **T7.3** Map bbox / radius / draw. G3, G4
- [!] **T7.4** Landmarks + seat photos. G5, G6
- [!] **T7.5** Profile edit / "My hostel". G7, G8
- [!] **T7.6** Live pricing on the landing page. G9

---

## Decisions log

| Date       | Decision                                                                                                                                                                                                 |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-18 | English only for now; next-intl kept with a single `en` locale (user request).                                                                                                                            |
| 2026-12-18 | "Midnight & Champagne" replaced by **Avenue Luxe** (user's luxury-hotel brief + palette). Cormorant Garamond + Inter.                                                                                     |
| 2026-12-18 | Hotel-only features (date booking, spa, dining, testimonials, about/gallery/offers pages) **not built**: no API or content behind them; they would be fake (plan §2).                                    |
| 2026-12-18 | Scroll reveals use CSS `animation-timeline: view()` inside `@supports`, so there is no JS cost and content still shows where unsupported.                                                                 |
| 2026-12-18 | Photos are static imports from `src/assets/photos` (blur placeholder, no remote host config).                                                                                                             |
| 2026-12-18 | Visual QA uses DevTools device emulation; headless `--window-size` clamps at 500 px and gave false "overflow" crops.                                                                                       |

## Test log

| Date       | Task       | Check                                   | Result                                                        |
| ---------- | ---------- | --------------------------------------- | ------------------------------------------------------------- |
| 2026-12-18 | T2.1–T3.1  | `npx tsc --noEmit`                      | ✅ 0 errors                                                   |
| 2026-12-18 | T3.1       | `/` at 1440 × full page, 390 × full page | ✅ scrollWidth 1440 / 390                                     |
| 2026-12-18 | T2.2       | Section titles size                      | ❌ → fixed (`extendTailwindMerge`) → ✅                       |
| 2026-12-18 | T2.4       | Mobile header                            | ❌ "For hostel owners" visible → fixed with `cn()` → ✅      |
| 2026-12-18 | T3.1       | API stopped: `/`, `/hostels`, `/h/…`      | ✅ 200 everywhere; featured hidden; finder shows "could not load"; hostel page served from ISR cache |
| 2026-12-18 | T3.4       | `/h/margalla…` at 390 px                 | ⚠️ dev overlay "1 issue" (D3), table wrap (D4), still open   |
