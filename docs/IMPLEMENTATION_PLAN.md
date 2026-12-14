# PilaGo implementation roadmap and coding AI prompt template

## 1. Purpose

This document tells a coding AI agent how to implement PilaGo from the approved planning documents without expanding the MVP. It provides the recommended build order, phase gates, implementation rules, testing expectations, and reusable prompt templates.

The agent must treat the planning documents as the source of truth. The agent must not invent payment processing, online booking, GPS tracking, passenger accounts, printed tickets, multi-terminal operations, or production-only infrastructure.

## 2. Planning documents to provide to the coding agent

Give the coding agent these files before implementation begins:

1. [Project Brief](/home/ubuntu/PilaGo_Project_Brief.md)
2. [Product Requirements Document](/home/ubuntu/PilaGo_PRD.md)
3. [Technical Design Document](/home/ubuntu/PilaGo_Technical_Design_Document.md)
4. [Scope Document / SOW](/home/ubuntu/PilaGo_Scope_Document_SOW.md)
5. [Wireframes and Mockups Description](/home/ubuntu/PilaGo_Wireframes_Mockups_Description.md)
6. [Acceptance Criteria](/home/ubuntu/PilaGo_Acceptance_Criteria.md)

The coding agent should read all six documents before modifying code. If the agent cannot access local files, paste the relevant document content or upload the files in the coding environment.

## 3. Implementation strategy

Build PilaGo in vertical slices. Each slice should run end to end before the next slice begins. Do not build every backend model first and postpone the user interface. Do not build offline synchronization before the online domain rules are correct.

The recommended order is:

1. Foundation and repository setup.
2. Django data model and administrator authentication.
3. React application shell and authenticated navigation.
4. Terminal configuration, destinations, and fares.
5. Driver registration and online queue operations.
6. Ticket creation, fare snapshots, and QR display.
7. Ticket lookup, assignment, and one-time use.
8. Public ticket and TV display.
9. Audit logs and basic reports.
10. IndexedDB local storage and offline read/write behavior.
11. Outbox and idempotent synchronization.
12. Conflict handling and recovery entry.
13. End-to-end testing, documentation, and prototype handoff.

The system should be useful after each phase. A working online prototype is more valuable than a partially implemented offline architecture.

## 4. Recommended MVP technical defaults

Use these defaults unless the project owner explicitly changes them:

- Backend: Django, Django REST Framework, PostgreSQL.
- Frontend: React with TypeScript, Vite, Tailwind CSS.
- Local storage: IndexedDB through Dexie.
- Authentication: Django session authentication when frontend and backend share an origin; use secure cookie settings. Use a token strategy only if deployment requires separate origins.
- Ticket identity: client-generated UUID as the immutable database and synchronization identity.
- Queue authority: server-authoritative queue state after command acceptance.
- Queue mutation: explicit commands handled inside Django transactions.
- Synchronization: durable local outbox, idempotent command IDs, server cursor for pull, explicit conflict records.
- Deployment: Docker Compose for local setup and a simple HTTPS prototype deployment.
- Role model: one combined administrator role.
- Terminal scope: one configured terminal, with data model fields that do not prevent later expansion.

Avoid adding Celery, Redis, native mobile applications, real-time sockets, payment integrations, or a complex event-sourcing framework unless a later approved scope change requires them.

## 5. Phase roadmap

### Phase 0: Read, reconcile, and plan

**Goal:** Convert the documents into an implementation checklist before coding.

The agent must:

- read all six planning documents;
- list the models, routes, screens, service functions, and acceptance criteria;
- identify unresolved decisions;
- identify conflicts between documents;
- state the smallest reasonable default for each unresolved decision;
- propose a file and folder structure;
- create a short implementation plan;
- wait for approval only if a decision changes scope or data behavior.

**Required output:** `IMPLEMENTATION_PLAN.md` containing the proposed architecture, milestones, unresolved decisions, and acceptance criteria mapped to phases.

**Phase gate:** No coding begins until the plan confirms that the work remains within the SOW.

### Phase 1: Repository and development foundation

**Goal:** Make the project runnable and repeatable.

Implement:

- repository structure;
- Django project and settings;
- React TypeScript application;
- Tailwind CSS;
- PostgreSQL through Docker Compose;
- environment example file;
- database migration command;
- frontend and backend health checks;
- basic README;
- formatting and linting;
- test commands.

Create a safe development seed command that creates a sample administrator, terminal, destinations, fares, drivers, and tickets without storing real credentials.

**Phase gate:** A new developer can clone the repository, configure environment variables, run the documented commands, open the frontend, reach the backend health endpoint, run migrations, and load sample data.

### Phase 2: Core domain and administrator access

**Goal:** Establish correct server-side rules before building the complex interface.

Implement Django models and migrations for:

- administrator;
- terminal;
- destination;
- fare;
- driver;
- queue and queue entry;
- ticket;
- audit event.

Implement:

- administrator login and logout;
- server-side authorization;
- terminal scoping;
- service-layer functions;
- transaction boundaries;
- model validation;
- initial API tests.

Use immutable ticket fare and destination snapshots. Add unique constraints for ticket UUIDs and command IDs before synchronization exists.

**Phase gate:** Authentication, model validation, fare calculation, ticket snapshot behavior, and basic audit creation pass automated tests.

### Phase 3: React shell and online operations

**Goal:** Provide a usable online dispatcher workflow.

Build:

- authenticated route protection;
- shared layout and navigation;
- dashboard;
- queue screen;
- driver list and registration;
- destination management;
- fare management;
- loading, empty, success, and error states;
- online status indicator.

Keep React components separate from domain actions and API calls. Use a service or repository layer so IndexedDB can be added later without rewriting every screen.

**Phase gate:** An administrator can sign in, configure a destination and fare, register drivers, and view the queue on an Android-sized screen.

### Phase 4: Queue operations

**Goal:** Implement the main operational value of PilaGo.

Implement explicit queue commands for:

- enqueue driver;
- call next driver;
- mark boarded;
- mark completed;
- skip;
- mark absent;
- remove;
- restore or re-add;
- override position with reason.

Use database transactions and locking for queue mutations. Do not allow the frontend to submit unrestricted position arrays as the source of truth.

Record all queue state changes and overrides in the audit log.

**Phase gate:** Acceptance criteria AC-15 through AC-29 pass online, including invalid transitions, queue order, no duplicate active entry, override reason, and audit evidence.

### Phase 5: Ticket workflow

**Goal:** Implement the dispatcher-created passenger ticket.

Build:

- ticket form for destination and party count one through four;
- fare preview per passenger and party total;
- ticket creation service;
- UUID-based ticket identity;
- human-readable ticket number;
- fare and destination snapshots;
- QR generation;
- ticket confirmation screen;
- administrator ticket search and lookup;
- driver assignment;
- ticket status history;
- administrator-only one-time ticket use.

Do not add passenger registration, payment collection, passenger-created tickets, or booking.

**Phase gate:** Acceptance criteria AC-30 through AC-49 pass online. Test two attempted uses of the same ticket and verify that only one succeeds.

### Phase 6: Public surfaces and reports

**Goal:** Make the system visible to passengers and useful for review.

Implement:

- read-only public ticket route;
- self-contained QR details where supported;
- read-only TV display;
- last-updated indicator;
- current queue report;
- completed trip report;
- basic daily totals;
- audit log;
- export;
- six-month retention behavior or documented prototype control.

Public responses must not expose administrator credentials, private account data, internal audit details, passenger names, or passenger phone numbers.

**Phase gate:** Acceptance criteria AC-40 through AC-62 and AC-79 through AC-80 pass for the supported test environment.

### Phase 7: Local-first frontend

**Goal:** Make the administrator workflow usable during temporary internet loss.

Implement:

- service worker and static asset caching;
- Dexie schema;
- local repository;
- local terminal, driver, queue, fare, ticket, and audit stores;
- device ID;
- local command ID generation;
- optimistic local writes;
- pending-sync state;
- persistence through application reload;
- offline read and write indicators.

Do not start with multi-device conflict resolution. First prove that one previously authenticated device can create tickets and queue actions offline and preserve them through reload.

**Phase gate:** Acceptance criteria AC-06, AC-38, AC-39, AC-63, AC-64, AC-65, AC-71, AC-76, and AC-78 pass on the target Android browser.

### Phase 8: Outbox and synchronization

**Goal:** Synchronize local commands reliably and safely.

Implement:

- command envelope;
- durable outbox;
- `POST /sync/push`;
- `GET /sync/pull` with cursor;
- idempotent server command processing;
- acknowledgements;
- pending, accepted, failed, and conflict states;
- retry with the same command ID;
- server sequence or cursor handling;
- server result replacement of optimistic local data.

Each accepted command must create its domain change and audit event in one server transaction.

**Phase gate:** Acceptance criteria AC-36, AC-66, AC-67, AC-68, AC-72, AC-83, and AC-90 pass. Simulate timeout and duplicate submission.

### Phase 9: Conflict handling and recovery

**Goal:** Make shared offline use understandable rather than silently destructive.

Implement explicit conflict behavior for:

- queue transitions;
- queue overrides;
- fare changes;
- ticket use;
- duplicate driver identifiers;
- stale ticket or queue versions.

Build a conflict view showing the attempted action, affected record, current server state, rejection reason, and retry or dismiss action.

Build paper recovery entry with original event time, later entry time, event type, reference, and recovery note.

**Phase gate:** Acceptance criteria AC-49, AC-69, AC-70, and AC-73 through AC-75 pass using two devices or two isolated browser profiles.

### Phase 10: Hardening, documentation, and handoff

**Goal:** Produce a demonstrable, reproducible prototype.

Complete:

- automated tests for core domain rules;
- API authorization tests;
- synchronization tests;
- Android browser testing;
- QR scanning test;
- TV display test;
- poor-connectivity testing;
- backup and restore instructions;
- setup and seed data instructions;
- known limitations;
- final acceptance test evidence;
- deployment notes;
- issue list separating defects from future features.

**Phase gate:** The final MVP approval gate in the Acceptance Criteria document passes, with all exceptions documented and approved.

## 6. Coding-agent operating rules

The agent must follow these rules throughout implementation:

1. Read the relevant planning documents before each major phase.
2. Treat the SOW as the scope boundary.
3. Do not add a feature because it seems useful or easy.
4. Ask before changing a data model, workflow, role, integration, or offline rule that affects another phase.
5. Prefer the smallest implementation that satisfies the acceptance criterion.
6. Implement backend validation even when the frontend already validates the same input.
7. Keep business rules in service functions, not scattered across views and components.
8. Use database transactions for queue mutations, ticket use, fare changes, and audit creation.
9. Make synchronization commands idempotent.
10. Never silently discard pending offline commands or conflicts.
11. Add or update tests with every behavior change.
12. Keep public routes read-only.
13. Never place secrets in source code, frontend bundles, seed data, or committed environment files.
14. Use sample data only and avoid hard-coding a municipality, barangay, fare schedule, or LGU policy.
15. Report assumptions and unresolved decisions at the end of every phase.
16. Stop and report when a requested feature conflicts with the approved scope.

## 7. Definition of a good phase response from the coding agent

At the end of each implementation phase, the agent must report:

- what was implemented;
- files created or changed;
- database migrations added;
- API routes added or changed;
- tests added or changed;
- tests run and their results;
- acceptance criteria now satisfied;
- known defects;
- unresolved assumptions;
- commands needed to run or review the work;
- whether the next phase is safe to begin.

The agent must not claim completion based only on code generation. It must run the relevant tests or state exactly why a test could not run.

## 8. Master coding-agent prompt template

Copy the prompt below into the coding AI agent after attaching the six planning documents.

```text
You are the implementation agent for PilaGo, a prototype tricycle queue and fare-recording system.

Read these planning documents completely before modifying code:

1. Project Brief
2. Product Requirements Document
3. Technical Design Document
4. Scope Document / SOW
5. Wireframes and Mockups Description
6. Acceptance Criteria

Your job is to implement only the approved MVP. The fixed scope is:

- one terminal;
- one combined administrator role;
- administrator-created tickets for one to four passengers;
- destination and approved fare management;
- driver registration and ordered queue management;
- queue states waiting, called, boarded, completed, skipped, absent, and removed;
- queue overrides that require a reason and create an audit event;
- digital QR tickets with one-time administrator verification;
- read-only public passenger ticket and TV display;
- audit logs and basic reports;
- offline-first administrator workflow using IndexedDB;
- later synchronization through an idempotent outbox and explicit conflicts;
- Android browser or installable PWA support.

Do not add online booking, passenger accounts, passenger names or phone numbers, GPS tracking, payments, printed tickets, driver ratings, multi-terminal support, external integrations, native mobile apps, or advanced analytics.

Technical defaults:

- Django and Django REST Framework backend;
- PostgreSQL database;
- React with TypeScript and Vite;
- Tailwind CSS;
- Dexie over IndexedDB;
- Docker Compose for local development;
- UUID ticket and command identities;
- server-authoritative queue commands;
- explicit conflict records;
- one combined administrator role.

Before coding:

1. Inspect the repository and identify existing code.
2. Summarize the current architecture.
3. Map requirements to models, services, API routes, screens, and tests.
4. List unresolved decisions and choose conservative defaults that do not expand scope.
5. Propose the smallest implementation plan for this phase.

For this phase, implement only:

[PHASE NAME]

Phase goal:
[PHASE GOAL]

Included acceptance criteria:
[ACCEPTANCE CRITERIA IDS]

Expected deliverables:
[DELIVERABLES]

Implementation rules:

- Preserve existing working behavior.
- Do not rewrite unrelated files.
- Keep business rules in service functions.
- Validate all writes on the backend.
- Use transactions for queue mutations, ticket use, fare changes, and audit creation.
- Add automated tests for every new business rule.
- Add loading, empty, error, offline, pending, and conflict states where relevant.
- Never silently discard data or pending commands.
- Do not add excluded features.

Before finalizing:

1. Run formatting, linting, type checks, migrations, and relevant tests.
2. Test the main happy path and at least one failure path.
3. Verify that no secrets or real personal data were added.
4. Review the diff for accidental scope expansion.
5. Update setup or usage documentation if behavior changed.

Report:

- implementation summary;
- changed files;
- migrations;
- API and UI changes;
- tests run and results;
- acceptance criteria passed;
- known issues;
- assumptions;
- next recommended phase;
- exact commands to run the result.
```

## 9. Phase prompt examples

### 9.1 Foundation prompt

```text
Use the master PilaGo implementation instructions.

Phase: Foundation and repository setup.

Goal: Create a runnable Django, PostgreSQL, React, TypeScript, Vite, and Tailwind project with Docker Compose, environment examples, migrations, health checks, seed data, linting, formatting, and test commands.

Do not implement queue synchronization, payments, booking, GPS, passenger accounts, or advanced UI yet.

Acceptance criteria for this phase: AC-86, AC-87, AC-88, and the repository setup portion of AC-90.

Stop after the foundation is runnable and documented. Report the commands used to verify it.
```

### 9.2 Core domain prompt

```text
Use the master PilaGo implementation instructions.

Phase: Core domain and administrator access.

Goal: Implement administrator authentication, terminal, destination, fare, driver, queue, ticket, and audit models with migrations, service functions, API validation, and tests.

Implement fare snapshots, UUID ticket identity, terminal scoping, and one combined administrator role. Do not build offline synchronization yet.

Acceptance criteria: AC-01 through AC-14, AC-15, AC-16, AC-30 through AC-37, AC-55, AC-57, AC-81 through AC-85.

Stop when the backend domain rules are tested and the API can be exercised with sample data.
```

### 9.3 Online vertical-slice prompt

```text
Use the master PilaGo implementation instructions.

Phase: Online dispatcher vertical slice.

Goal: Build the React authenticated shell and implement the online workflow from administrator login to destination and fare setup, driver registration, queue management, passenger ticket creation, QR display, ticket lookup, driver assignment, ticket use, audit log, and basic reports.

Use the approved wireframe descriptions. Keep the interface Android-first and include loading, empty, validation, success, and error states.

Acceptance criteria: AC-01 through AC-62, excluding offline-only criteria.

Do not implement public payment, booking, GPS, passenger accounts, or new roles.

Stop after the end-to-end online flow passes.
```

### 9.4 Offline synchronization prompt

```text
Use the master PilaGo implementation instructions.

Phase: Offline-first storage and synchronization.

Goal: Add Dexie IndexedDB storage, device identity, durable outbox, optimistic local writes, synchronization push and pull, idempotent command processing, server cursors, pending state indicators, retry behavior, and explicit conflict records.

First verify that the online domain operations and tests pass. Then add offline behavior without bypassing backend validation.

Test at minimum:

- ticket creation while offline;
- queue action while offline;
- application reload with pending commands;
- reconnection synchronization;
- request timeout and retry;
- duplicate command submission;
- two-device ticket creation;
- conflicting queue updates;
- concurrent ticket use;
- cursor replay.

Acceptance criteria: AC-06, AC-36, AC-38, AC-39, AC-49, AC-63 through AC-72, AC-83.

Do not silently merge conflicting queue operations. Do not delete pending commands after a timeout.
```

## 10. Review prompt for a second AI agent

Use this prompt to review implementation quality after a phase:

```text
You are reviewing a PilaGo implementation against the attached Project Brief, PRD, Technical Design Document, SOW, Wireframes Description, and Acceptance Criteria.

Review only the current repository. Do not implement changes yet.

Check:

1. Does the code remain within the approved MVP scope?
2. Do authentication and backend authorization protect every write?
3. Are queue mutations transactional and deterministic?
4. Are fare and destination snapshots immutable on tickets?
5. Are ticket use and command processing idempotent?
6. Are audit events created for all included administrative actions?
7. Does the public surface remain read-only and privacy-safe?
8. Does offline data survive reload?
9. Are synchronization failures and conflicts visible?
10. Are the Android and TV layouts usable?
11. Do tests cover happy paths, invalid actions, retries, conflicts, and recovery?
12. Are there secrets, unsafe defaults, or accidental production claims?

Return a prioritized review with:

- critical defects;
- acceptance criteria that fail;
- scope violations;
- security concerns;
- data-integrity concerns;
- missing tests;
- documentation gaps;
- lower-priority improvements.

Do not recommend new features unless they are required to satisfy an approved acceptance criterion.
```

## 11. Change-request prompt

Use this prompt whenever the coding agent requests a new feature or the project owner proposes one:

```text
Evaluate this requested change against the approved PilaGo SOW and Acceptance Criteria.

Requested change:
[DESCRIBE CHANGE]

Return:

1. Whether it is already in scope.
2. Which planning document and acceptance criteria it affects.
3. Screens, models, APIs, tests, and offline behavior it would change.
4. Security and data-retention implications.
5. Estimated implementation complexity: small, medium, or large.
6. The existing feature that should be removed or deferred under the “swap, do not stack” rule.
7. A recommended decision: accept, defer, reject, or request clarification.

Do not implement the change until the project owner approves the scope decision.
```

## 12. Suggested first instruction to the coding agent

Start with this short command after attaching the planning documents:

```text
Read all attached PilaGo planning documents. Do not code yet. Inspect the repository, reconcile requirements, identify unresolved decisions, and produce IMPLEMENTATION_PLAN.md with a phase-by-phase plan mapped to acceptance criteria. Confirm that the plan stays inside the SOW. Stop for review after writing the plan.
```

## 13. Final handoff checklist

Before the coding agent is considered finished, confirm that:

- the repository starts from documented commands;
- migrations run from a clean database;
- seed data supports a complete demo;
- administrator login works;
- the online queue and ticket workflow works;
- QR tickets are readable;
- ticket use is one-time;
- public screens are read-only;
- fare snapshots are preserved;
- audit history is visible;
- offline actions survive reload;
- synchronization is idempotent;
- conflicts are visible;
- paper fallback and recovery entry are documented;
- Android and TV views have been checked;
- acceptance test evidence is recorded;
- known limitations are listed;
- no excluded feature was quietly added;
- no real credentials or unnecessary passenger data are present.
