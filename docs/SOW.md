# PilaGo scope document and statement of work

## 1. Purpose

This document defines the committed scope for the PilaGo minimum viable prototype. It is intended to prevent scope creep and give a future implementation agent a fixed delivery boundary.

PilaGo is an offline-first queue and fare-recording prototype for one Philippine tricycle terminal. It will be built with a Django REST backend, React and Tailwind CSS frontend, PostgreSQL, and IndexedDB-based local storage.

This SOW describes a prototype for demonstration and evaluation. It is not a commitment to a production-ready LGU deployment, a payment platform, or a multi-terminal commercial product.

## 2. Project objective

The project will deliver a working prototype that allows one authorized administrator to register drivers, maintain destinations and fares, create passenger group tickets, manage an ordered driver queue, show fare and queue information publicly, and preserve an audit history.

The prototype must continue the core dispatcher workflow during temporary internet loss and synchronize pending records after reconnection. It must use collision-safe ticket identifiers and must not silently overwrite conflicting queue or ticket actions.

## 3. Delivery boundary

The committed delivery boundary is:

> One terminal, one combined administrator role, one dispatcher workflow, approved destinations and fares, driver queue states, tickets for one to four passengers, public ticket and TV display, offline-first storage, later synchronization, and basic audit reporting.

The boundary applies to the prototype only. It does not imply production readiness, legal compliance certification, or operational approval by an LGU.

## 4. In-scope deliverables

### 4.1 Planning and design deliverables

The project includes these planning artifacts:

1. Project Brief.
2. Product Requirements Document.
3. Technical Design Document.
4. Scope Document / SOW.
5. Wireframes or mockups for the agreed MVP screens.
6. Acceptance Criteria for the agreed MVP features.

The planning documents must remain consistent with one another. If a conflict is found, this SOW controls delivery scope, the PRD controls product behavior, and the Technical Design Document controls implementation approach unless a written change is approved.

### 4.2 Authentication and administrator access

The prototype will provide administrator sign-in and sign-out. It will use one combined administrator role representing the LGU administrator, terminal dispatcher, and system administrator.

The administrator will be able to perform all included operational and configuration actions. Separate role permissions are not part of this MVP.

### 4.3 Terminal configuration

The administrator will be able to configure one terminal, maintain destinations, and maintain approved fares per passenger. The terminal may use one general driver queue or separate queues by destination.

Historical ticket records must preserve the destination and fare used when the ticket was created. Changing the fare table must not rewrite historical ticket fares.

### 4.4 Driver and queue management

The prototype will allow the administrator to register drivers and place them into a queue. It will support these driver states:

- waiting;
- called;
- boarded;
- completed;
- skipped;
- absent;
- removed.

The administrator will be able to call the next eligible driver, advance a driver through the included states, remove a driver, and restore a driver by placing the driver back into a queue.

The administrator may override queue order only by selecting a reason. The system must record the old position, new position, affected driver, reason, administrator, and time.

### 4.5 Passenger tickets

The administrator will create each ticket after asking the passenger for the destination and party count. A ticket may represent one to four passengers.

The ticket will contain:

- unique ticket ID;
- human-readable ticket number;
- destination;
- party count;
- approved fare per passenger;
- calculated party total;
- creation date and time;
- QR code or QR-linked ticket;
- assigned driver when available;
- current ticket status.

The passenger will not need an account. The system will not collect a passenger name or phone number.

The QR ticket will be viewable by the passenger. Only the administrator may verify and mark a ticket as used. A used ticket must not be accepted as a new valid ticket.

### 4.6 Public display

The prototype will include read-only public views for:

- a passenger ticket opened through a QR code or link;
- a terminal TV or shared screen showing current queue and fare information.

The public views must not expose administrator controls, credentials, private account data, or internal audit details.

### 4.7 Offline-first operation

The administrator interface will use IndexedDB for local data and pending commands. The application will remain usable for included dispatcher operations during temporary internet loss after the device has completed an online sign-in.

The system will synchronize accepted local commands after reconnection. Ticket identifiers must be collision-safe across devices. Queue and ticket conflicts must be rejected or recorded for review rather than silently overwritten.

If the application or device cannot operate, staff may use a paper log and the administrator may enter the missing records later.

### 4.8 Audit logs and reports

The system will record:

- ticket creation;
- fare used at ticket creation;
- driver assignment;
- every driver and ticket status change;
- queue overrides;
- ticket use;
- driver removal;
- offline synchronization conflicts and recovery entries where applicable.

The administrator will be able to view the current queue, completed trips, recorded fares, skipped or absent drivers, removed drivers, queue overrides, and basic daily totals.

Operational records will be retained for six months in the prototype. The administrator will have basic export and deletion controls subject to the implementation design.

## 5. Required screens

The prototype must include, at minimum:

1. Administrator login.
2. Administrator dashboard.
3. Current queue view.
4. Driver registration and driver list.
5. Queue action controls.
6. Queue override flow with reason selection.
7. Destination management.
8. Fare management.
9. Passenger ticket creation form.
10. Ticket confirmation and QR display.
11. Ticket lookup and administrator verification.
12. Public passenger ticket view.
13. Public TV display.
14. Audit log and basic reports.
15. Offline and synchronization status indicator.
16. Synchronization conflict or failed-command view.

The wireframes may combine screens where that improves the prototype. A screen is not a separate scope item if it represents the same committed function.

## 6. Technical deliverables

The implementation agent is expected to produce:

- Django project and REST API;
- React and Tailwind CSS frontend;
- PostgreSQL schema and migrations;
- IndexedDB local data layer;
- outbox and synchronization mechanism;
- authentication and authorization checks;
- QR generation and read-only public routes;
- audit event storage;
- basic reports and export;
- seed data for demonstration;
- environment configuration examples;
- setup and run instructions;
- automated tests for core rules and synchronization behavior.

The prototype may use Docker Compose for repeatable local setup. The final technical design must identify all required environment variables and database migration steps.

## 7. Explicit exclusions

The following items are outside the committed MVP and may not be added without a scope change:

- online booking;
- passenger self-service queue joining;
- passenger accounts;
- passenger names or phone numbers;
- GPS or live vehicle tracking;
- cashless, in-app, or integrated payments;
- automated fare collection;
- printed tickets;
- driver ratings;
- passenger complaints workflow;
- native Android or iOS applications;
- multi-terminal operation;
- production-grade separation of LGU, dispatcher, and system administrator roles;
- external LGU, payment, SMS, email, or government integrations;
- advanced analytics or forecasting;
- automatic rate limiting for passenger-created tickets;
- real-time push notifications;
- biometric authentication;
- deployment to a production government environment;
- legal, privacy, security, or accessibility certification;
- guaranteed operation during total device failure without manual fallback;
- unlimited offline synchronization throughput;
- multi-region hosting or high-availability infrastructure.

A request that improves styling, changes labels, or corrects a defect remains in scope only if it does not add a new workflow, role, integration, data type, or deployment requirement.

## 8. Out-of-scope interpretation rules

The following interpretations apply when requirements are ambiguous:

- “Fare management” means configuring and displaying fare records. It does not mean collecting money.
- “QR ticket” means a readable digital ticket and administrator-verifiable ticket record. It does not mean a payment QR code.
- “Offline-first” means staff can continue included operations locally and synchronize later. It does not mean first-time authentication, public hosted links, or every external device must work without internet.
- “Queue enforcement” means the system records and displays order. It does not physically prevent a passenger or driver from bypassing a terminal process.
- “Reports” means basic operational views and exports. It does not mean a full analytics platform.
- “Admin” means one combined prototype account role. It does not mean a production permission model.
- “One terminal” means one configured operating location. It does not prevent multiple queues within that terminal.

## 9. Deliverable acceptance conditions

The MVP is ready for review when:

1. The application can be installed or opened on a supported Android browser.
2. An administrator can sign in and reach the dashboard.
3. The administrator can configure destinations and fares.
4. The administrator can register drivers and place them in a queue.
5. The administrator can call and transition the next driver.
6. The administrator can create a ticket for one to four passengers.
7. The ticket shows destination, party count, per-passenger fare, total fare, time, ID, status, and QR code or link.
8. A passenger can view the ticket through the public route or QR data.
9. Only the administrator can mark a ticket used.
10. A second use attempt is visibly rejected.
11. Queue overrides require a reason and produce an audit entry.
12. Fare changes do not alter existing ticket fare snapshots.
13. The administrator can view the current queue, completed trips, fare records, and basic totals.
14. The administrator can see offline, pending-sync, and conflict states.
15. A ticket created on two disconnected devices does not produce a duplicate ticket ID.
16. A repeated command submission does not create a duplicate record.
17. A conflicting queue action is rejected or recorded for review.
18. The system preserves audit records for the included actions.
19. The paper fallback and later manual entry process is documented.
20. Setup, seed data, testing, and run instructions are included.

These conditions define prototype acceptance. They do not guarantee production performance or readiness for real-world terminal operations.

## 10. Milestones and sequencing

The work should proceed in the following order:

### Milestone 1: Scope and screen baseline

Complete the planning documents, wireframes, acceptance criteria, data dictionary, and final decisions on queue states, ticket states, fare rules, reason codes, and offline limits.

### Milestone 2: Foundation

Create the Django project, PostgreSQL schema, migrations, administrator authentication, React shell, Tailwind styling, IndexedDB setup, and seed data.

### Milestone 3: Core operations

Implement destination and fare management, driver registration, queue display, queue state transitions, queue overrides, ticket creation, fare snapshots, and QR generation.

### Milestone 4: Public and audit features

Implement public ticket view, ticket verification and one-time use, TV display, audit events, reports, and export.

### Milestone 5: Offline and synchronization

Implement the outbox, idempotent commands, local pending states, synchronization cursors, conflict records, retry handling, and offline indicators.

### Milestone 6: Review and handoff

Run acceptance tests, test Android and poor connectivity behavior, verify seed data, document known limitations, and hand off the repository and setup instructions.

Milestones are sequencing aids, not authorization to add work. A later milestone does not expand the feature list.

## 11. Project constraints

The project is being prepared by one developer with no implementation budget and a short planning deadline. The prototype is intended for another AI agent or developer to implement later.

The first supported device category is Android. The first deployment target may be a development or prototype environment. The pilot terminal location has not yet been selected. The implementation must therefore use configurable sample terminal data and must not hard-code a specific municipality, barangay, fare schedule, or LGU policy.

## 12. Responsibilities

### Project owner

The project owner is responsible for approving the planning baseline, supplying or approving sample terminal data, confirming the intended queue workflow, reviewing wireframes, and deciding whether proposed changes are worth their scope impact.

### Implementation agent

The implementation agent is responsible for following the approved requirements, documenting assumptions, protecting data integrity, writing tests for queue and synchronization rules, and identifying conflicts before coding around them. The agent may not add excluded features because they appear technically convenient.

### Terminal or LGU representative

If a real pilot is later selected, the representative must confirm driver identifiers, destinations, fare rules, queue practices, override reasons, retention expectations, and the manual outage process.

## 13. Change-control process

Any proposed change must be recorded with:

- the requested change;
- the reason;
- the affected screens, data, APIs, or workflows;
- the additional implementation and testing effort;
- the effect on offline synchronization and security;
- the feature or deliverable that will be removed, deferred, or otherwise affected;
- an explicit approval decision.

A change is automatically considered out of scope if it adds a new user role, external integration, payment behavior, passenger-collected data, multi-terminal behavior, a new operational workflow, or a new deployment requirement.

For this solo-developer MVP, the preferred change rule is “swap, do not stack”: a new feature may enter only when an equal or larger feature is removed or deferred. Bug fixes, security fixes, and corrections needed to satisfy an existing acceptance condition do not require a scope change.

## 14. Definition of done

A deliverable is done when its documented behavior is implemented, its main failure path is handled, its acceptance conditions are testable, and its setup or usage instructions are updated.

The whole MVP is done when the committed screens and workflows operate together in a seeded environment, core queue and ticket rules are tested, offline commands survive a reload, synchronization is idempotent, conflicts are visible, and the prototype can be demonstrated from administrator login through ticket completion and reporting.

## 15. Known risks and accepted limitations

Offline multi-device synchronization is the highest technical risk. The prototype will use server-authoritative commands and explicit conflict records, but this does not remove the need for operational review when two devices change the same queue while disconnected.

The passenger’s hosted ticket link may not load while the passenger has no internet. The QR code will carry compact ticket information for local viewing, but the administrator’s local or server record remains the authoritative verification source.

A single combined administrator role is acceptable for the capstone prototype but is not suitable for a production LGU deployment without role separation and stronger access controls.

The public TV may show the last synchronized state during an outage. It must show a last-updated indicator rather than claiming that the display is current.

## 16. Scope baseline approval

The following statement is the baseline for implementation:

> Build only the one-terminal PilaGo prototype described in this SOW. Prioritize dispatcher queue operations, fare snapshots, digital QR tickets, auditability, and offline-first synchronization. Do not add payments, booking, GPS, passenger accounts, printed tickets, multi-terminal support, or production-only infrastructure without an approved scope change.
