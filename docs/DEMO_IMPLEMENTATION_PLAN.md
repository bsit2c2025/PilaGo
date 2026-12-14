# PilaGo Demo Implementation Plan

## Goal and deadline

Deliver a polished, dependable local demo by tomorrow. The evaluator should be able to follow one complete staff workflow and see the result in the public ticket and TV board. This is a prototype demonstration, not completion of every production-oriented item in the broader planning documents.

## Product decisions from the owner

- Main demo: staff sign-in → dashboard → create passenger ticket → dispatch driver → show the public ticket and TV board.
- Persistence: all demo actions must save through Django using the repository's local SQLite setup.
- Visual direction: keep and polish PilaGo's blue and gold identity.
- Required navigation: dashboard, queue, ticket creation/QR, driver list, fares, and TV board.
- One staff account controls the workflow. Drivers are queue records; passengers do not sign in or self-join the queue.
- Optimize the operator experience for laptop/desktop presentation. The TV board should open fullscreen.
- Ticket fare: use the configured approved per-passenger fare for the destination, multiplied by party size. Preserve the fare recorded on an existing ticket if the configured fare later changes.

## Scope for tomorrow

### Must work in the demo

1. Sign in with username and password; no role selector.
2. Land on a coherent dispatcher dashboard with visible navigation and useful seeded terminal data.
3. View the driver queue, call the next eligible driver, and visibly update its state/order.
4. Create a ticket by selecting a destination and party size from one to four. Show the configured per-passenger fare and party total before confirmation.
5. Save the ticket to Django/SQLite and show its number, destination, party size, fare snapshot, status, and QR code/link.
6. Open the ticket's public read-only view.
7. Open the fullscreen public TV board and show the latest dispatch/queue state.
8. View/manage the driver roster and configured destinations/fare values needed by the demo.

### Defer for this deadline

- Passenger accounts, passenger self-service joining, and separate driver sign-in.
- Full offline-first synchronization and multi-device conflict resolution.
- Production-grade role separation, multi-terminal workflows, payments, GPS, external integrations, extensive analytics, and full SOW acceptance certification.
- Rebuilding working backend domains or adding new architecture where a smaller fix to existing code is sufficient.

## Implementation strategy

Work frontend-first, but keep the final demo connected to the existing Django backend. Start by simplifying and polishing the visible navigation and screens using a small, explicit demo-data/service boundary. Then connect those same actions to the existing API and verify persistence. Do not create a parallel fake-only workflow that differs from the backend behavior.

Use the project's local run instructions: Django, SQLite, and Vite. Do not add Docker or Docker Compose. Use the existing administrator account and seed command/data where suitable. Provide a repeatable way to reset/load demo data without putting real credentials in source control.

## Ordered work plan

### Phase 1 — Audit the demo path

- Trace the current sign-in, `/dispatcher`, admin dashboard, queue, ticket, fare, driver, QR, and TV-board paths.
- Identify dead links, blank/loading states, duplicate navigation, and actions that currently fail or don't persist.
- Keep changes focused on the chosen demo path; avoid broad rewrites of the monolithic landing page unless needed to make routes reliable.
- Confirm the Django API and sample data used by each required screen.

**Gate:** Every required screen and transition has a concrete current route/component/API owner and identified blocker.

### Phase 2 — Frontend navigation and visual pass

- Make staff sign-in lead to the dispatcher dashboard and make `/dispatcher` render a clear, useful page for an authenticated administrator.
- Build a consistent desktop operator shell with clear active navigation for Dashboard, Queue, Tickets, Drivers, and Fares; keep TV Board as an obvious public/fullscreen action.
- Apply the current blue/gold tokens consistently; improve hierarchy, spacing, tables/cards, status labels, empty/loading/error states, and responsive behavior.
- Remove or hide navigation for unfinished flows so every visible control works in the demo.
- Seed realistic sample data in the frontend view layer only as a temporary presentation aid; keep the same data contract planned for the API connection.

**Gate:** A reviewer can navigate all six required areas without dead ends or blank screens, even before API integration is complete.

### Phase 3 — Connect the main workflow to Django/SQLite

- Verify that a Django superuser can authenticate from the frontend. Confirm the login response and profile response expose the staff/superuser flags expected by the frontend. Confirm API write permissions accept the account used for the demo.
- Use seeded terminal, destination/fare, and driver data; do not rely on manually entering all demo records during presentation.
- Connect dashboard metrics, queue/driver reads, fare reads, ticket creation, dispatch actions, and public board/ticket reads to existing API endpoints.
- Ticket form: destination + party size 1–4; calculate total as saved approved per-passenger fare × party size. Store the per-passenger and total fare snapshots on the ticket.
- Keep errors visible and actionable. Do not silently replace API failures with fake success.

**Gate:** A ticket and a dispatch created from the UI appear in the backend and remain present after refreshing the app.

### Phase 4 — Make the demo story reliable

- Run the exact presentation path from a clean/reset demo database: sign in → dashboard → ticket → queue/dispatch → public ticket → TV board.
- Confirm that UI state reflects persisted API results after navigation and reload.
- Add a clear way to load/reset only disposable sample/demo data; preserve the administrator account and avoid destructive reset of unrelated data.
- Fix any blocking defects found in this exact path before adding polish outside it.

**Gate:** The end-to-end story can be repeated without editing the database manually or relying on stale browser state.

### Phase 5 — Handoff

- Provide run/start commands for this repository's local setup, demo login prerequisite (never commit a password), sample-data setup/reset steps, and exact presentation script.
- List known limitations honestly, especially deferred offline sync and any demo actions that are read-only or simulated.
- Report frontend build and relevant backend verification that were actually run; do not claim unverified acceptance criteria as complete.

## Design and behavior rules

- Follow `docs/PilaGo_Design_System.md` and the approved blue/gold visual identity.
- Follow the approved scope in `docs/SOW.md` and behavior in `docs/PRD.md`. Treat the older `docs/specs/IMPLEMENTATION_PLAN.md` as legacy where it conflicts with the one-admin, staff-created-ticket MVP.
- Keep the administrator/dispatcher as the operator. Do not restore role selection to the sign-in form.
- Use large tabular numerals for queue numbers and fares.
- Keep ticket QR and TV views public and read-only; never expose staff controls there.
- Fare is a configured destination fare per passenger; party total is that value multiplied by party size. Do not silently switch to the older distance formula or discount workflow for this demo.
- Prefer simple synchronous API calls or existing polling for this deadline. Do not make WebSockets or offline synchronization a prerequisite for the demo path if the current implementation cannot support them reliably.
- Keep backend validation and authorization in place; frontend-only gating is not sufficient.

## Demo acceptance checklist

- [ ] A staff member can sign in with username and password; an administrator/superuser is recognized.
- [ ] `/dispatcher` shows the operator dashboard or a clear sign-in/loading/error state; it is never blank.
- [ ] All required navigation items open usable screens and indicate the active section.
- [ ] The queue shows seeded drivers in a deterministic order; calling the next driver changes persisted state.
- [ ] Ticket form limits party size to 1–4 and shows destination fare and party total before saving.
- [ ] Ticket creation persists to Django/SQLite and returns a readable unique ticket number and QR/link.
- [ ] Refreshing does not lose the created ticket or dispatch.
- [ ] Public ticket view is read-only and displays the ticket's saved fare snapshot.
- [ ] Fullscreen TV board shows the persisted current queue/dispatch state.
- [ ] The demo can be reset and repeated with documented local commands.
- [ ] Deferred features and any simulated behavior are disclosed in the handoff.
