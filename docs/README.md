# Hostel Avenue public site — documentation

This folder holds the plan and the live status for `hostel-avenue-web`, the public site and student app of Hostel Avenue (Next.js 15, port 3000). It serves guests and `STUDENT` users only. The owner / admin dashboard is a separate app (`../Hostel Avenue Admin FE`), and the API lives in `../Hostel Avenue BE`.

## Start here

| Document                                                   | What it is                                                                                      | Read it when                                               |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| [`../CLAUDE.md`](../CLAUDE.md)                             | Repository rules: stack, folder layout, API/auth/i18n rules, design system, definition of done  | Before any change. The rules are mandatory                 |
| [`IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md)         | Project analysis, roadmap (phases → tasks), dependencies, testing strategy, risks, known debt   | Planning work or picking the next task                     |
| [`IMPLEMENTATION_PROGRESS.md`](IMPLEMENTATION_PROGRESS.md) | Live status of every task, the decisions log and the test log                                   | Before starting and after finishing a task                 |
| [`FRONTEND_PLAN.md`](FRONTEND_PLAN.md)                     | Feature scope W1–W10 mapped to backend requirements (FR-…)                                      | Checking what a feature must do                            |
| [`../API_GAPS.md`](../API_GAPS.md)                         | Endpoints that are missing or misbehave (G1…). The backend team reads it                        | An API problem blocks you. Append it, don't work around it |
| `../Hostel Avenue BE/docs/`                                | Product spec: `REQUIREMENTS.md`, `APPLICATION_FLOWS.md`, `TECH_STACK.md` (§13.7 frontend rules) | Building a screen. Follow its flow                         |

## How work is tracked

Every task in `IMPLEMENTATION_PLAN.md` has an ID (`T3.4` …) and a **"done when"** criterion. Its status lives in `IMPLEMENTATION_PROGRESS.md`:

| Status | Meaning                                                    |
| ------ | ---------------------------------------------------------- |
| `[ ]`  | Pending                                                    |
| `[~]`  | In progress (or partly done; the note says what's missing) |
| `[x]`  | Done **and verified** against its "done when" criterion    |
| `[!]`  | Blocked, usually on an API gap (`G…` in `API_GAPS.md`)     |

Rules:

1. One task at a time, in plan order. Check its dependencies first.
2. Mark `[x]` only after verifying it. Record how it was verified in the progress note and the test log.
3. A new problem found along the way gets a debt ID (`D…`) in the plan and, if needed, a new task. It's never fixed silently.
4. Decisions (scope, design, trade-offs) go in the progress file's decisions log, with the date.

## Run and check

```bash
npm install
cp .env.example .env.local      # then fill in the values (never commit .env files)
npm run dev                     # http://localhost:3000 — needs the API on :4000
npm run api:types               # regenerate API types (API must be running)

npm run lint                    # ESLint (0 warnings) + Prettier check
npm run typecheck               # tsc --noEmit
npm run build                   # production build
```

> `npm run build` rewrites `.next/` and breaks a running `npm run dev`. Restart the dev server after a build, or build in a separate copy.

**Definition of done** (see `CLAUDE.md` §6): lint ✅ · typecheck ✅ · build ✅ · checked in the browser at 360 px and desktop · these docs updated · new API problems in `API_GAPS.md`.

## Current state (summary)

- **Built:** landing, finder (list + map), hostel page, student auth, account, seat requests, legal pages and PWA. All are on the **Avenue Luxe** design system: midnight navy, ivory, champagne gold; Cormorant Garamond headings with Inter body text.
- **English only for now:** a single `en` locale is kept in next-intl, so Urdu can be added later.
- **API ready, UI to build:** click tracking, map bounding-box / radius search, landmarks, seat photos, profile edit and "my hostel".
- **Blocked on the API:** live pricing (G9) and floor order (G10); see `API_GAPS.md`.
- **Open technical items:** see "Technical debt" in `IMPLEMENTATION_PLAN.md` and any `[~]` tasks in `IMPLEMENTATION_PROGRESS.md`.
