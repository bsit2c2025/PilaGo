# PilaGo acceptance criteria

## 1. Purpose

This document defines when the PilaGo MVP is considered complete and acceptable for prototype review. The criteria are written so that a developer, tester, project owner, or another AI implementation agent can verify them without guessing the intended behavior.

These criteria apply to the approved scope: one terminal, one combined administrator role, dispatcher-created tickets for one to four passengers, driver queue management, approved fare recording, QR tickets, public displays, offline-first storage, later synchronization, and basic audit reporting.

Passing these criteria demonstrates prototype completion. It does not certify production readiness, legal compliance, government deployment approval, or real-world operational performance.

## 2. Test assumptions

Unless a criterion states otherwise, testing uses:

- one configured terminal;
- one combined administrator account;
- sample destinations and fares;
- sample drivers;
- an Android browser or installed PWA;
- a Django backend with PostgreSQL;
- a React and Tailwind frontend;
- a working network connection for online tests;
- a deliberately disabled or unavailable network for offline tests.

The tester must record the test date, environment, browser or device, test data, result, and evidence for each failed or blocked criterion.

## 3. Acceptance result categories

Each criterion receives one of these results:

- **Pass:** behavior matches the criterion.
- **Fail:** behavior does not match the criterion.
- **Blocked:** the test could not be run because of an environment or dependency problem.
- **Not applicable:** the project owner explicitly confirms that the criterion is not included in the approved prototype.

A blocked criterion is not a pass. It must be resolved or formally accepted as a known limitation before final approval.

## 4. Authentication and access

### AC-01: Administrator sign-in

**Given** an active administrator account exists,

**when** the administrator enters valid credentials,

**then** PilaGo signs the administrator in and opens the dashboard.

### AC-02: Invalid credentials

**Given** the administrator is signed out,

**when** invalid credentials are submitted,

**then** PilaGo rejects the attempt, shows a clear error, and does not open administrator screens.

### AC-03: Protected administration screens

**Given** a user is not authenticated,

**when** the user attempts to open a dashboard, queue, fare, driver, ticket-management, report, or configuration route,

**then** PilaGo denies access and directs the user to sign in.

### AC-04: Sign-out

**Given** the administrator is signed in,

**when** the administrator signs out,

**then** the authenticated session is ended and protected write actions are no longer available.

### AC-05: Administrator attribution

**Given** an administrator performs a queue, ticket, fare, driver, configuration, or recovery action,

**when** the action is stored,

**then** the action records the administrator account that performed it.

### AC-06: Offline session policy

**Given** the administrator has previously completed an online sign-in on the device,

**when** the device goes offline within the allowed offline session period,

**then** the administrator can access the included offline workflow.

**Given** the offline session has expired,

**when** the administrator attempts to use protected offline features,

**then** PilaGo locks the protected area and explains that online authentication is required.

## 5. Terminal, destination, and fare configuration

### AC-07: Terminal setup

**Given** no terminal has been configured,

**when** the administrator enters the required terminal information,

**then** PilaGo creates one active terminal and displays it in the administrator interface.

### AC-08: Queue mode

**Given** the terminal is configured,

**when** the administrator selects general queue or destination-based queues,

**then** PilaGo stores the selected queue mode and displays the corresponding queue structure.

### AC-09: Destination creation

**Given** the administrator is authenticated,

**when** the administrator creates a destination with valid required information,

**then** the destination appears as an available option for new tickets.

### AC-10: Destination disablement

**Given** an active destination exists,

**when** the administrator disables it,

**then** it is unavailable for new tickets but remains visible in historical records that used it.

### AC-11: Fare creation

**Given** an active destination exists,

**when** the administrator enters a valid fare per passenger,

**then** PilaGo stores the fare and shows it in the fare table and public fare display.

### AC-12: Fare validation

**Given** the administrator is entering a fare,

**when** the value is missing, invalid, negative, or otherwise outside the configured monetary format,

**then** PilaGo rejects the value and explains what must be corrected.

### AC-13: Fare snapshot

**Given** a ticket was created with a fare of X,

**when** the administrator changes the active fare to Y,

**then** the existing ticket continues to show fare X and new tickets use fare Y.

### AC-14: No payment processing

**Given** the administrator views fare or ticket screens,

**when** the administrator completes a ticket workflow,

**then** PilaGo records and displays the fare but does not request, process, confirm, or reconcile a payment.

## 6. Driver registration and queue management

### AC-15: Driver registration

**Given** the administrator is authenticated,

**when** the administrator enters valid driver information,

**then** PilaGo creates an active driver record.

### AC-16: Driver validation

**Given** a driver with the same required unique identifier already exists,

**when** the administrator attempts to create a duplicate active driver,

**then** PilaGo rejects the duplicate and identifies the conflicting record.

### AC-17: Add driver to queue

**Given** an active driver exists,

**when** the administrator places the driver into a queue,

**then** PilaGo adds the driver at the end of the appropriate active queue and records the entry time and administrator.

### AC-18: No duplicate active queue entry

**Given** a driver already has an active queue position,

**when** the administrator attempts to add the same driver again to that queue,

**then** PilaGo rejects the action and preserves the existing position.

### AC-19: Queue order

**Given** several eligible drivers are waiting,

**when** the administrator opens the queue,

**then** PilaGo displays one deterministic order with a visible position for every eligible driver.

### AC-20: Call next driver

**Given** at least one eligible waiting driver exists,

**when** the administrator selects “Call next,”

**then** PilaGo selects the first eligible driver, changes the driver to called, records the time and administrator, and updates the queue display.

### AC-21: No eligible driver

**Given** no eligible waiting driver exists,

**when** the administrator selects “Call next,”

**then** PilaGo does not create a false assignment and explains that there is no eligible driver.

### AC-22: Allowed driver states

**Given** a driver is in the queue,

**when** the administrator performs a valid state transition,

**then** PilaGo supports the states waiting, called, boarded, completed, skipped, absent, and removed.

### AC-23: Invalid state transition

**Given** a driver is in a state that does not allow the requested next state,

**when** the administrator attempts the transition,

**then** PilaGo rejects the action and leaves the current state unchanged.

### AC-24: Skipped or absent driver

**Given** a called driver is skipped or marked absent,

**when** the state change is confirmed,

**then** the driver no longer blocks eligible waiting drivers and the event is stored in the driver history.

### AC-25: Removed driver

**Given** a driver is marked removed,

**when** the removal is confirmed,

**then** the driver leaves the active queue and cannot receive a new assignment until the administrator places the driver back into a queue.

### AC-26: Queue restoration

**Given** a driver is no longer active in a queue,

**when** the administrator restores or re-adds the driver,

**then** PilaGo creates a new active queue position according to the queue-entry rule and preserves the earlier history.

### AC-27: Queue override reason

**Given** the administrator attempts to change a driver’s position,

**when** no reason is selected,

**then** PilaGo prevents confirmation.

**Given** a valid reason is selected,

**when** the override is confirmed,

**then** PilaGo updates the order and records the old position, new position, driver, reason, time, and administrator.

### AC-28: Queue integrity after change

**Given** a queue override, skip, absence, removal, restoration, or state change has been accepted,

**when** the queue reloads,

**then** positions are unique, ordered, and consistent with the current active states.

### AC-29: Multiple queues

**Given** destination-based queue mode is active,

**when** the administrator views the queue,

**then** PilaGo separates or clearly labels queue entries by destination.

**Given** general queue mode is active,

**when** the administrator views the queue,

**then** PilaGo displays one general ordered queue.

## 7. Passenger ticket creation

### AC-30: Ticket form fields

**Given** the administrator opens ticket creation,

**when** the form is displayed,

**then** it requests destination and party count and does not require passenger name, passenger phone number, or passenger account.

### AC-31: Party count range

**Given** the administrator is creating a ticket,

**when** the party count is below one, above four, or missing,

**then** PilaGo prevents ticket creation and shows the valid range.

### AC-32: Destination requirement

**Given** the administrator is creating a ticket,

**when** no valid destination and fare are selected or entered according to the approved configuration,

**then** PilaGo prevents ticket creation.

### AC-33: Fare preview

**Given** a valid destination and party count are selected,

**when** the ticket form reaches fare preview,

**then** PilaGo shows the destination, fare per passenger, party count, and calculated party total before confirmation.

### AC-34: Fare calculation

**Given** the fare per passenger is P and the party count is N,

**when** the ticket is confirmed,

**then** the recorded total is P multiplied by N, subject to the configured monetary format.

### AC-35: Ticket creation

**Given** valid destination, fare, and party count details are confirmed,

**when** the administrator submits the ticket,

**then** PilaGo creates one ticket with a unique ticket ID, human-readable ticket number, destination, party count, fare per passenger, total fare, creation timestamp, QR data, and initial status.

### AC-36: Ticket identifier uniqueness

**Given** tickets are created on one or more devices, including disconnected devices,

**when** the tickets synchronize,

**then** no two tickets have the same database or synchronization identifier.

### AC-37: Ticket fare snapshot

**Given** a ticket has been created,

**when** its fare table entry changes,

**then** the ticket continues to display the fare and total recorded at its creation.

### AC-38: Local ticket creation

**Given** the administrator has an active offline session,

**when** the administrator creates a valid ticket while offline,

**then** PilaGo stores the ticket locally, displays it to the administrator, marks it pending synchronization, and preserves it after an application reload.

### AC-39: Ticket creation feedback

**Given** a ticket is created online or offline,

**when** the operation completes locally,

**then** the interface clearly states whether the ticket is synchronized or pending synchronization.

## 8. QR ticket and passenger view

### AC-40: QR contents

**Given** a ticket exists,

**when** the ticket confirmation screen is opened,

**then** it displays a readable QR code or QR-linked ticket containing or resolving to the ticket’s core details.

### AC-41: Passenger ticket details

**Given** a passenger opens the public ticket view,

**when** the ticket is valid and readable,

**then** the view shows ticket number, destination, party count, fare per passenger, total fare, date and time, current status, and assigned driver when available.

### AC-42: Public ticket is read-only

**Given** a passenger is viewing a public ticket,

**when** the passenger interacts with the page,

**then** no edit, cancel, queue-change, or mark-used action is available.

### AC-43: Offline QR information

**Given** a ticket QR contains self-contained core ticket data,

**when** it is scanned or opened without internet,

**then** the core encoded details can be displayed, and the interface states that live verification requires the administrator’s local or server record.

### AC-44: Invalid or unavailable ticket

**Given** a ticket ID, token, or QR payload is invalid or unavailable,

**when** a user attempts to open it,

**then** PilaGo shows a clear unavailable or invalid message and does not display another passenger’s ticket.

## 9. Ticket assignment and one-time use

### AC-45: Driver assignment

**Given** an eligible driver and valid ticket exist,

**when** the administrator assigns the driver to the ticket,

**then** PilaGo records the driver, assignment time, administrator, and updated ticket status.

### AC-46: Administrator ticket verification

**Given** the administrator scans or searches a ticket,

**when** the ticket exists,

**then** PilaGo displays its details, current status, and relevant status history.

### AC-47: Mark ticket used

**Given** a valid unused ticket is displayed in the administrator view,

**when** the administrator confirms “Mark as used,”

**then** PilaGo changes the ticket to used, records the administrator and time, and shows confirmation.

### AC-48: Prevent reuse

**Given** a ticket has already been marked used,

**when** an administrator or device attempts to use it again,

**then** PilaGo rejects the second use and displays that the ticket was already used.

### AC-49: Concurrent ticket use

**Given** two devices attempt to mark the same ticket used while disconnected,

**when** both commands synchronize,

**then** only one command succeeds and the other is rejected or recorded as already used with the original use event preserved.

## 10. Public TV and display

### AC-50: Public display access

**Given** the public display route is opened,

**when** a visitor views it without an administrator session,

**then** the visitor can see the intended queue and fare information but cannot access administrator controls.

### AC-51: Queue display

**Given** active queue data exists,

**when** the TV display loads or refreshes,

**then** it shows the current called driver, eligible next drivers or positions, and queue or destination labels according to terminal mode.

### AC-52: Fare display

**Given** active fare data exists,

**when** the TV display loads or refreshes,

**then** it shows approved destinations and fare per passenger.

### AC-53: Stale or offline TV state

**Given** the TV loses connection,

**when** it continues displaying cached data,

**then** it shows the last updated time and does not claim that the displayed state is current.

### AC-54: Public data privacy

**Given** a passenger or visitor views the TV or public ticket route,

**when** the content loads,

**then** it does not reveal administrator credentials, private account data, passenger names, passenger phone numbers, or internal audit details.

## 11. Audit logs and reports

### AC-55: Required event logging

**Given** an included ticket, fare, driver, queue, assignment, status, override, use, removal, or recovery action is accepted,

**when** the action is committed locally or by the server,

**then** PilaGo creates an audit event with the event type, affected record, timestamp, and administrator where applicable.

### AC-56: Queue override audit

**Given** a queue override is accepted,

**when** the administrator opens the audit log,

**then** the log shows the affected driver, old position, new position, reason, time, and administrator.

### AC-57: Fare history audit

**Given** a fare is changed,

**when** the administrator views the fare history or a related report,

**then** the system preserves the prior fare and identifies the change time and administrator.

### AC-58: Current queue report

**Given** the administrator opens reports or the queue dashboard,

**when** current queue data exists,

**then** the administrator can see current positions, drivers, queue or destination, and states.

### AC-59: Completed trip report

**Given** completed tickets or trips exist,

**when** the administrator filters completed activity,

**then** PilaGo shows the ticket, destination, party count, recorded fare, assigned driver, and relevant completion status.

### AC-60: Basic daily totals

**Given** activity exists for a selected day,

**when** the administrator opens the daily report,

**then** PilaGo shows basic totals for tickets, completed trips, passenger count, recorded fares, queue exceptions, and synchronization conflicts where available.

### AC-61: Export

**Given** the administrator is viewing operational records,

**when** the administrator requests an export,

**then** PilaGo produces a readable export containing the selected records and does not expose administrator passwords or unnecessary passenger data.

### AC-62: Six-month retention

**Given** operational records are within the configured six-month retention period,

**when** the administrator views reports or audit history,

**then** the records remain available unless explicitly deleted according to the approved data-management rule.

## 12. Offline-first behavior and synchronization

### AC-63: Local read availability

**Given** the administrator previously synchronized terminal data,

**when** the device goes offline,

**then** the administrator can view the locally available terminal, fares, drivers, queues, and tickets.

### AC-64: Local write availability

**Given** the administrator has an active offline session,

**when** the administrator performs an included offline action,

**then** PilaGo applies the action locally, adds a pending command to the outbox, and shows the pending state.

### AC-65: Pending actions survive reload

**Given** one or more commands are pending synchronization,

**when** the application is closed or reloaded before reconnection,

**then** the commands remain in the local outbox and are available for later synchronization.

### AC-66: Reconnection synchronization

**Given** accepted local commands are pending,

**when** the device reconnects to the backend,

**then** PilaGo uploads the commands, receives acknowledgements, applies server results, and reduces the pending count.

### AC-67: Idempotent retry

**Given** a sync request times out or is submitted again,

**when** the same command ID reaches the server more than once,

**then** the server processes it at most once and does not create duplicate tickets, audit events, or state changes.

### AC-68: Sync failure visibility

**Given** synchronization fails,

**when** the administrator opens the sync status,

**then** PilaGo shows the failed or pending command, keeps the data available locally, and provides a retry action.

### AC-69: Queue conflict

**Given** two devices change the same queue or queue entry while offline,

**when** their commands synchronize,

**then** the server applies the valid command according to the version and authority rules, rejects or records the conflicting command, and does not silently overwrite the accepted result.

### AC-70: Conflict review

**Given** a command is rejected as a conflict,

**when** the administrator opens the conflict view,

**then** PilaGo shows the attempted action, affected record, current server state, rejection reason, and available retry or dismissal action.

### AC-71: Synchronization status indicator

**Given** the administrator is on an operational screen,

**when** the application is online, offline, synchronizing, or has pending work,

**then** the top-level interface shows the current state and pending count where applicable.

### AC-72: Server cursor replay

**Given** the client requests changes using a previously used synchronization cursor,

**when** the server returns changes,

**then** the client can apply the changes repeatedly without creating duplicate local records or corrupting order.

## 13. Paper fallback and recovery

### AC-73: Manual fallback documentation

**Given** the application or device cannot be used,

**when** staff follow the documented fallback process,

**then** they can record tickets and queue events on paper using the required reference fields.

### AC-74: Recovery entry

**Given** paper records exist from an outage,

**when** the administrator enters them after recovery,

**then** PilaGo stores the original event time, later entry time, event details, and recovery note where applicable.

### AC-75: Recovery visibility

**Given** outage-recovery records have been entered,

**when** the administrator views reports or audit history,

**then** the records are visibly identified as recovery entries.

## 14. Usability, performance, and device criteria

### AC-76: Android usability

**Given** the application is opened on the supported Android browser or installed PWA,

**when** the administrator uses the core workflow,

**then** the forms, queue controls, ticket details, and status indicators are usable without horizontal scrolling or inaccessible controls.

### AC-77: Ticket creation time

**Given** the administrator has normal access to the ticket form and fare data,

**when** the administrator creates a ticket using valid sample data,

**then** the flow can be completed in under 60 seconds during a representative test.

### AC-78: Touch targets and readability

**Given** the application is viewed on an Android device,

**when** the administrator uses buttons, selectors, and status controls,

**then** controls are readable, touchable, labeled, and not dependent on color alone.

### AC-79: QR readability

**Given** a ticket is displayed on a supported Android screen,

**when** the administrator or passenger scans the QR code under ordinary indoor conditions,

**then** the code can be read reliably without requiring repeated resizing or navigation.

### AC-80: TV readability

**Given** the public TV display is viewed at a reasonable terminal distance,

**when** the queue and fare screen is shown,

**then** the primary driver, queue, destination, fare, and last-updated information are legible and clearly separated.

## 15. Security and data criteria

### AC-81: HTTPS and protected transport

**Given** the prototype is deployed to a network environment,

**when** a user accesses the application,

**then** administrator traffic uses HTTPS and the deployment does not expose passwords or session data over plain HTTP.

### AC-82: Server-side authorization

**Given** a user attempts a protected write request without valid administrator authorization,

**when** the request reaches the API,

**then** the backend rejects it even if the frontend control was bypassed.

### AC-83: Ticket and command uniqueness

**Given** ticket and synchronization records are stored,

**when** duplicate IDs or command IDs are submitted,

**then** database constraints or idempotent processing prevent duplicate records.

### AC-84: No unnecessary passenger data

**Given** the administrator creates or views a ticket,

**when** the ticket is stored or displayed,

**then** PilaGo does not require or expose passenger names or phone numbers.

### AC-85: Protected secrets

**Given** the frontend bundle, logs, public ticket route, or database exports are inspected,

**when** the system is reviewed,

**then** administrator passwords, secret keys, and private deployment credentials are not exposed.

## 16. Documentation and handoff criteria

### AC-86: Setup instructions

**Given** a new developer receives the project repository,

**when** the developer follows the setup instructions,

**then** the developer can configure the environment, install dependencies, run migrations, seed sample data, start the backend and frontend, and sign in to the prototype.

### AC-87: Environment documentation

**Given** the project requires environment variables,

**when** the developer reviews the example configuration,

**then** required variables, safe example values, database setup, migration steps, and public URL configuration are documented without including real secrets.

### AC-88: Seed data

**Given** the prototype is started in a demonstration environment,

**when** seed data is loaded,

**then** the environment contains one sample terminal, administrator account instructions, sample destinations, fares, drivers, and tickets suitable for demonstration.

### AC-89: Known limitations

**Given** the prototype is handed off,

**when** the receiving developer reviews the documentation,

**then** the documentation identifies offline session limits, synchronization risks, public ticket limitations, single-role access, manual fallback, and excluded production features.

### AC-90: Test evidence

**Given** the implementation is submitted for acceptance,

**when** the project owner reviews it,

**then** the submission includes automated test results or manual evidence for core queue, fare, ticket, QR, audit, and synchronization criteria.

## 17. End-to-end acceptance scenarios

### Scenario A: Create and display a ticket

1. Sign in as administrator.
2. Open ticket creation.
3. Select an approved destination.
4. Select a party count of three.
5. Confirm the displayed fare per passenger and total.
6. Create the ticket.
7. Verify the ticket number, destination, party count, fare, total, timestamp, status, and QR code.
8. Open the public ticket view.
9. Confirm that the passenger can see the ticket and cannot edit or use it.

**Expected result:** AC-30 through AC-44 pass for the tested flow.

### Scenario B: Manage the queue

1. Register three sample drivers.
2. Add them to a queue.
3. Confirm positions one, two, and three.
4. Call the first driver.
5. Mark the driver boarded and completed.
6. Confirm that the remaining queue is correctly ordered.
7. Override the second driver’s position with a reason.
8. Review the audit record.

**Expected result:** AC-15 through AC-29 pass for the tested flow.

### Scenario C: Verify one-time ticket use

1. Create or select a valid unused ticket.
2. Open it in the administrator verification screen.
3. Mark it used.
4. Scan or open the same ticket again.
5. Attempt to mark it used again.

**Expected result:** The first use succeeds, the second use is rejected, and the original use event remains in history.

### Scenario D: Work offline and synchronize

1. Sign in while online.
2. Synchronize the device.
3. Disable the network.
4. Create a ticket and perform a valid queue action.
5. Reload the application.
6. Confirm the records and pending count remain.
7. Restore the network.
8. Synchronize.
9. Confirm server records, audit events, and local records match.
10. Submit or retry one command twice.
11. Confirm no duplicate records are created.

**Expected result:** AC-38, AC-63 through AC-72 pass for the tested flow.

### Scenario E: Resolve a queue conflict

1. Synchronize two devices.
2. Disconnect both devices.
3. Apply incompatible queue changes to the same queue entry.
4. Reconnect and synchronize the devices.
5. Open the conflict view.
6. Review the accepted server state and rejected command.

**Expected result:** One valid result becomes authoritative, the conflict is visible, and no change is silently lost.

### Scenario F: Recover from an outage

1. Simulate application or device failure.
2. Record a ticket and queue event using the paper fallback.
3. Restore access to the application.
4. Enter the paper records.
5. View the report and audit history.

**Expected result:** The recovered records contain original event time, later entry time, recovery identification, and required operational details.

## 18. Final MVP approval gate

The project owner may approve the MVP when all of the following are true:

1. No critical acceptance criterion is failed.
2. No duplicate ticket or command IDs are produced in the tested scenarios.
3. The queue remains deterministic after normal actions and approved overrides.
4. Fare snapshots remain correct after fare changes.
5. Ticket QR details are readable and public views are read-only.
6. A used ticket cannot be reused.
7. Offline actions survive reload and synchronize idempotently.
8. Queue and synchronization conflicts are visible rather than silently overwritten.
9. Audit records identify included administrative actions.
10. The Android workflow is usable for ticket creation and queue management.
11. Basic reports and exports are available.
12. Setup, seed data, fallback, limitations, and test evidence are handed over.
13. All requested additions outside this document are handled through the approved change-control process.

## 19. Approval record

**Project:** PilaGo Tricycle Queue and Fare Management System

**Prototype version:** ______________________________

**Reviewer:** ______________________________

**Review date:** ______________________________

**Decision:** Approved / Approved with listed exceptions / Not approved

**Accepted exceptions:**

__________________________________________________________________

__________________________________________________________________

**Required corrections before approval:**

__________________________________________________________________

__________________________________________________________________

**Reviewer signature or confirmation:** ______________________________

**Project owner signature or confirmation:** ______________________________
