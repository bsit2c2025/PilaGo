# PilaGo product requirements document

## 1. Product definition

PilaGo is a prototype queue and fare-recording system for one Philippine tricycle terminal. An authorized administrator operates the queue, registers drivers, maintains approved destinations and fares, creates passenger tickets, and records trip progress.

Passengers do not create accounts or join the queue themselves. The administrator interviews the passenger, selects the destination, records the party count, and creates a digital ticket. The passenger receives a ticket link or QR code on their phone. The ticket shows the approved fare before boarding.

PilaGo organizes the queue and records the approved fare. It does not process payments, provide online booking, track vehicles by GPS, or replace LGU enforcement.

## 2. Product goals

PilaGo must make the terminal queue visible and ordered. It must reduce disputes about which driver should be served next. It must give passengers a clear record of the destination, party count, fare, ticket status, and assigned driver. It must preserve an audit trail that explains changes to tickets and queue positions.

The first release must be small enough for a solo developer to build and extend. It targets one terminal, one combined administrator role, and a later build rather than a production rollout.

## 3. Users and permissions

### 3.1 Combined administrator

The version 1 system has one authenticated administrator role. This role combines LGU administrator, terminal dispatcher, and system administrator responsibilities.

The administrator can:

- sign in and sign out;
- create, edit, disable, and register driver records;
- create and manage terminal destinations;
- create and change the approved fare for each destination;
- choose whether a terminal uses one general queue or separate queues by destination;
- create passenger tickets;
- view and manage the driver queue;
- call, assign, skip, mark absent, remove, and restore drivers according to the queue rules;
- assign a driver to a ticket;
- record ticket and trip status changes;
- override queue order by selecting a reason;
- verify and mark a ticket as used;
- view operational logs and reports;
- export or delete retained records;
- enter records from the paper fallback after an outage.

### 3.2 Driver

Drivers are represented in the queue. Version 1 does not require drivers to sign in or operate the system directly. The administrator may register a driver with the identifying information needed by the terminal, such as name, plate number, or unit identifier.

### 3.3 Passenger

Passengers do not need an account. A passenger receives a digital ticket through a link or QR code after the administrator creates it. The passenger can view the ticket details and ticket status. A passenger cannot change the ticket, alter the fare, move a driver in the queue, or mark a ticket as used.

## 4. Core concepts

### 4.1 Terminal

A terminal is the operating location where drivers wait and passengers are dispatched. The MVP supports one terminal.

### 4.2 Destination

A destination may be selected from an approved list or entered as free text. The administrator controls which destinations are available. A destination may be disabled without deleting historical ticket records.

### 4.3 Fare

The administrator maintains the approved fare for each destination. The fare is charged per passenger for recording purposes. The system calculates the recorded total as the approved fare per passenger multiplied by the party count.

The fare used on a ticket is a snapshot. Later fare-table changes must not alter the fare shown on an existing ticket.

### 4.4 Party

A party is the group represented by one ticket. The MVP supports one to four passengers per party. The system stores the party count and does not collect passenger names or phone numbers.

### 4.5 Driver queue

The driver queue is an ordered list of registered drivers waiting to receive trips. The administrator may operate one general queue or separate queues by destination. The chosen queue mode is a terminal setting.

A driver can have one active position in a queue. A driver who is removed from the queue must be re-added through the normal registration or queue-entry process before receiving a new position.

### 4.6 Ticket

A ticket represents one passenger party and its intended trip. A ticket includes a one-time QR code or QR-linked page. The ticket records the destination, party count, fare, creation time, assigned driver, queue position where applicable, and status history.

## 5. Functional requirements

### 5.1 Authentication and account access

**PR-01.** The system must require an administrator account for operational actions.

**PR-02.** The administrator must be able to sign in and sign out.

**PR-03.** The system must deny unauthenticated users access to administration screens and write actions.

**PR-04.** The system must attribute every queue, ticket, fare, and configuration change to the signed-in administrator account.

### 5.2 Terminal and configuration setup

**PR-05.** The administrator must be able to create or configure the pilot terminal.

**PR-06.** The administrator must be able to choose a general queue or destination-based queues.

**PR-07.** The administrator must be able to add, edit, disable, and view destinations.

**PR-08.** The administrator must be able to set the approved fare per passenger for each active destination.

**PR-09.** The system must preserve the fare and destination values used by historical tickets when configuration changes later.

**PR-10.** The system must not allow a ticket to be created without a destination and an approved fare, unless the administrator explicitly records a free-text destination and fare according to the prototype’s configuration rules.

### 5.3 Driver registration and queue entry

**PR-11.** The administrator must be able to register a driver and record the driver information displayed to passengers and administrators.

**PR-12.** The administrator must be able to place a registered driver at the end of the appropriate queue.

**PR-13.** The system must display each active driver’s queue position, identity, queue, and current state.

**PR-14.** The system must prevent the same driver from having more than one active position in the same queue.

**PR-15.** The system must record the time and administrator account associated with a driver entering a queue.

### 5.4 Queue state management

**PR-16.** The system must support these driver states: waiting, called, boarded, completed, skipped, absent, and removed.

**PR-17.** A waiting driver must appear in queue order.

**PR-18.** The administrator must be able to call the next eligible driver.

**PR-19.** When a driver is called, the system must record the driver, time, queue, and administrator account.

**PR-20.** The administrator must be able to mark a called driver as boarded, completed, skipped, absent, or removed as applicable.

**PR-21.** A skipped or absent driver must not remain ahead of eligible waiting drivers.

**PR-22.** A removed driver must not receive a new ticket assignment until the administrator places the driver back into a queue.

**PR-23.** The system must retain every driver state change in the history for that queue entry.

**PR-24.** The system must allow an administrator to override queue order only after selecting a reason code.

**PR-25.** A queue override must record the administrator, time, old position, new position, affected driver, and reason.

**PR-26.** The active queue must remain ordered after an override, skip, absence, removal, or restoration.

### 5.5 Passenger ticket creation

**PR-27.** The administrator must be able to create a ticket after interviewing the passenger.

**PR-28.** Ticket creation must require a destination and party count from one to four passengers.

**PR-29.** The system must select or calculate the approved fare for the selected destination.

**PR-30.** The system must calculate and display the recorded total fare for the party.

**PR-31.** The ticket must include a unique ticket ID, destination, party count, per-passenger fare, total recorded fare, creation date and time, QR code or QR-linked URL, and current status.

**PR-32.** The system must provide the passenger with a link or QR code that can be opened on the passenger’s phone.

**PR-33.** The system must not require a passenger name, phone number, or passenger account.

**PR-34.** The system must not allow a ticket ID to be reused, including after offline synchronization.

**PR-35.** The system must preserve the fare shown at ticket creation even if an administrator later changes the fare table.

### 5.6 Ticket assignment and use

**PR-36.** The administrator must be able to assign an eligible driver to a ticket.

**PR-37.** The system must record the assigned driver and assignment time.

**PR-38.** The passenger must be able to view the ticket’s current status without editing it.

**PR-39.** A ticket QR scan by a passenger must be view-only.

**PR-40.** Only the administrator may verify and mark a ticket as used.

**PR-41.** A used ticket must not be accepted as a new valid ticket.

**PR-42.** The system must record the administrator, time, and device or session that marked a ticket as used when that information is available.

**PR-43.** The system must support a clear ticket lifecycle. The initial statuses should be issued, assigned, boarded, completed, cancelled, and used, subject to refinement during technical design.

### 5.7 Public display

**PR-44.** The system must provide a read-only display suitable for a terminal TV or shared screen.

**PR-45.** The display must show the active queue or currently called driver according to the selected queue mode.

**PR-46.** The display must show approved fare information for available destinations.

**PR-47.** The public display must not expose administrator credentials, private account data, audit controls, or passenger personal information.

**PR-48.** The administrator must be able to open or refresh the public display without giving the public permission to change records.

### 5.8 Logs and reports

**PR-49.** The system must log ticket creation, fare at creation, driver assignment, every driver and ticket status change, queue overrides, ticket use, and driver removal.

**PR-50.** Each log entry must include the event type, timestamp, affected record, and administrator account when the action was performed by an administrator.

**PR-51.** The administrator must be able to view the current queue.

**PR-52.** The administrator must be able to view completed trips and their recorded fares.

**PR-53.** The administrator must be able to view skipped, absent, removed, and overridden queue events.

**PR-54.** The administrator must be able to view basic daily operational totals.

**PR-55.** Operational records must be retained for six months unless an administrator deletes them according to the prototype’s data-management rules.

### 5.9 Offline operation and synchronization

**PR-56.** The application must remain usable when the terminal temporarily loses internet access.

**PR-57.** The offline system must store ticket creation, queue changes, assignments, status changes, and audit events locally until synchronization is available.

**PR-58.** The system must synchronize locally stored records after reconnection.

**PR-59.** Synchronization must use collision-safe ticket IDs so that two devices cannot create the same ticket ID.

**PR-60.** The technical design must define which device or service is authoritative when two devices change the same queue or ticket while offline.

**PR-61.** The system must not silently discard an offline change. Conflicts must be recorded for administrator review or resolved by an explicit rule.

**PR-62.** If synchronization fails, the system must show that records remain pending and must allow a later retry.

**PR-63.** When the application or device fails, staff must be able to use a paper log and later encode the missing records.

### 5.10 Data and privacy

**PR-64.** The system must store only the passenger party count and trip information needed for the MVP.

**PR-65.** The system must not collect passenger names or phone numbers.

**PR-66.** Administrative actions must require authentication.

**PR-67.** Public ticket views must not expose administrator account information or internal audit details.

**PR-68.** The administrator must be able to export operational records for review.

**PR-69.** The administrator must be able to delete records subject to the six-month retention rule and the final technical design.

## 6. Main user flows

### 6.1 Create a passenger ticket

1. The administrator signs in.
2. The administrator asks the passenger for the destination and party count.
3. The administrator selects an approved destination or enters a permitted free-text destination.
4. The system shows the per-passenger fare and calculated party total.
5. The administrator confirms the ticket details.
6. The system creates a unique ticket ID and QR-linked ticket.
7. The administrator gives the QR code or link to the passenger.
8. The ticket starts in the issued state and appears in the operational record.

### 6.2 Serve the next driver

1. The administrator opens the active queue.
2. The system shows the next eligible waiting driver.
3. The administrator calls the driver.
4. The system records the called state and time.
5. The administrator assigns the driver to the relevant ticket or tickets.
6. The administrator marks the driver boarded and later completed, skipped, absent, or removed.
7. The system records each state change and updates the public display.

### 6.3 Verify a ticket

1. The administrator scans or opens the ticket QR code.
2. The system shows ticket details and current status.
3. The administrator confirms that the ticket is valid and has not been used.
4. The administrator marks the ticket as used.
5. The system records the use event.
6. A later scan shows that the ticket has already been used.

### 6.4 Override queue order

1. The administrator opens the queue.
2. The administrator selects the driver and new position.
3. The system requires a reason code.
4. The administrator confirms the change.
5. The system records the old position, new position, reason, administrator, and time.
6. The system displays the updated queue order.

### 6.5 Recover from an outage

1. Staff record tickets and queue events in a paper log while the application or device is unavailable.
2. When the application becomes available, the administrator enters the missing records.
3. The administrator identifies each record as an outage-recovery entry where possible.
4. The system records the entry time and the original event time from the paper log.

## 7. Non-functional requirements

### 7.1 Usability

The ticket-creation flow should be usable by a dispatcher who is serving passengers in a busy terminal. It should require as few screens and fields as possible. The fare and party total must be visible before confirmation.

### 7.2 Performance

The initial target is ticket creation in under 60 seconds under normal terminal conditions. Queue updates and ticket status changes should appear without requiring a full manual page reload where the device and connection allow it.

### 7.3 Reliability

The application must preserve local changes during temporary internet loss. It must prevent duplicate ticket IDs. It must show pending synchronization or failed synchronization instead of presenting unsaved data as complete.

### 7.4 Security

Administrative screens and write actions must require authentication. Public ticket and display views must be read-only. The system must avoid exposing personal passenger information because the MVP does not collect it.

### 7.5 Compatibility

The prototype must work on Android devices used by terminal staff and on a browser or display suitable for the public TV. The final supported browser and Android versions will be confirmed in the technical design.

### 7.6 Data retention

Operational records must be retained for six months. The system must preserve historical fare snapshots and audit events for the retained period.

## 8. Out-of-scope features

The following are excluded from version 1:

- online passenger booking;
- passenger accounts and self-service queue joining;
- GPS or live vehicle tracking;
- cashless, in-app, or integrated payment;
- automated fare collection;
- printed tickets;
- driver ratings;
- passenger names and phone numbers;
- multi-terminal operations;
- native iOS application;
- passenger-created ticket rate limiting;
- advanced analytics;
- integrations with external LGU systems;
- production-grade role separation between LGU, dispatcher, and system administrator.

## 9. Product risks and unresolved design decisions

The most serious technical risk is offline-first synchronization across multiple devices. The technical design must specify local storage, synchronization authority, conflict handling, retry behavior, and collision-safe identifiers before implementation.

The pilot location has not yet been selected. The exact driver fields, destination rules for free-text entries, queue reason codes, and ticket lifecycle statuses must be confirmed against the selected terminal workflow.

The success phrase “all queues are properly lined” must be converted into an observable test. A practical interpretation is that the system always shows one deterministic order for eligible waiting drivers and that every order change has a recorded administrator action or approved automatic transition.

## 10. Outcome measures

The pilot should measure:

- percentage of completed trips with a digital ticket;
- number of duplicate ticket IDs;
- number of queue-order disputes with a traceable audit history;
- number of queue overrides and their reasons;
- average ticket-creation time;
- number of tickets and queue events entered through outage recovery;
- number of unresolved synchronization conflicts;
- percentage of queue changes attributable to an administrator account.

Initial targets are at least 95% of completed trips with tickets, zero duplicate ticket IDs, and attributable records for all queue changes. The pilot owner should confirm the measurement period and reporting method before implementation.
