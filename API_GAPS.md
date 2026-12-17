# API gaps — found by the public-site (`Hostel Avenue FE`) agent

Endpoints the public / student web app needs that are missing or behave differently from `docs/APPLICATION_FLOWS.md`. The frontend does **not** work around these; the affected UI shows a "coming soon" state until the endpoint exists in `/docs-json`.

Status: ⬜ open · ✅ resolved (keep for history)

| # | Needed for | Endpoint (per docs) | Problem | Status |
|---|---|---|---|---|
| G1 | FR-101 "Request this seat", account → "My requests" (cancel) | `POST /student/seat-requests`, `GET /student/seat-requests`, `POST /student/seat-requests/:id/cancel` | Not in the spec (backend task 4.3). | ⬜ |
| G2 | FR-70 click tracking (page view, call / WhatsApp click) | `POST /public/events` `{hostelId, type, source}` | Not in the spec (backend task 4.4). | ⬜ |
| G3 | FR-63 map view | `GET /public/hostels/map?bbox=…&<filters>` → pins with `pinColor` | Not in the spec (task 4.7). Until then the web map shows only the hostels already loaded in the list (search cards carry `location`). | ⬜ |
| G4 | FR-64 radius / draw-area search | `near=lat,lng&radiusKm=` / `polygon=` on search + map | Not in the spec (task 4.7). | ⬜ |
| G5 | FR-13 nearby landmarks on `/h/[slug]` | `landmarks` field in `GET /public/hostels/:slug` | Field missing (task 4.6). | ⬜ |
| G6 | FR-19 seat photos | photo list per seat in the public seat view | Missing (task 4.2, in progress). | ⬜ |
| G7 | FR-100 student profile edit | `GET / PATCH /student/profile` | Not in the spec. The account page can show the profile from `GET /me` but cannot edit it. | ⬜ |
| G8 | Account → "My hostel" (student linked to a live stay) | `GET /me` → current stay / hostel | `MeResponseDto` has no stay field (docs FR-100 step 4: "GET /me returns … the hostel they live in"). | ⬜ |
| G9 | FR-94 landing "pricing example" | Public plan list, e.g. `GET /public/plans` (name, maxSeats, ratePerSeat, packages, trial days, minimum seats) | No public endpoint; per-seat rate not decided yet (A2). The landing page shows the pricing model without a number until this exists. | ⬜ |
