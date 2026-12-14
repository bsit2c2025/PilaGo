# PilaGo technical design document

## 1. Technical direction

PilaGo will be an installable React Progressive Web App backed by a Django REST API. The React application will continue operating on Android devices when the internet is unavailable. It will store working data and pending actions in IndexedDB, then synchronize those actions with Django when connectivity returns.

Django will remain the server authority for shared terminal data. The server will validate commands, assign server sequence numbers, resolve or reject conflicts, and expose the resulting state to all connected devices. PostgreSQL will store the durable server copy. Tailwind CSS will provide the interface styling.

The MVP will use one combined administrator role. The design keeps terminal, user, and permission boundaries in the data model so that separate LGU, dispatcher, and system-admin roles can be introduced later without replacing the core architecture.

## 2. Design goals and constraints

The design must:

- support one terminal first while leaving a path to multiple terminals;
- allow the dispatcher workflow to continue during temporary internet loss;
- prevent duplicate ticket identifiers across devices;
- preserve ticket fare snapshots and queue history;
- make every administrative action attributable to an account;
- provide a read-only public ticket view and TV display;
- work on Android devices through a modern browser or installed PWA;
- remain understandable and maintainable for a solo developer;
- avoid collecting passenger names and phone numbers;
- avoid payment processing, GPS tracking, and native mobile applications.

The design does not promise that every feature is equally available offline. Staff operations are the offline priority. A passenger’s browser may be unable to open a hosted ticket link while the passenger’s phone has no internet, but the ticket QR code will contain enough compact information to display the core ticket details when scanned locally.

## 3. Proposed stack

### Frontend

- React with TypeScript.
- Vite for development and production bundling.
- React Router for administrator, public ticket, and public display routes.
- Tailwind CSS for responsive layouts.
- TanStack Query for server-state fetching and cache invalidation.
- Dexie over IndexedDB for local records, the outbox, sync metadata, and audit events.
- `vite-plugin-pwa` or an equivalent service-worker setup for installability and static asset caching.
- A QR-code generation library for ticket QR output.
- A QR scanning library using the Android camera where supported.

### Backend

- Python with Django.
- Django REST Framework for JSON APIs.
- PostgreSQL for durable server data.
- Django migrations for schema changes.
- Argon2 or Django’s recommended password hashing configuration for administrator passwords.
- Celery is not required for the MVP. Background work will be handled by explicit client synchronization and ordinary Django requests.

### Deployment

- Docker Compose for local development and repeatable deployment.
- Nginx or a managed reverse proxy for HTTPS and static-file delivery.
- Django application server using Gunicorn.
- PostgreSQL as a managed database or a separate protected container for the prototype.
- One HTTPS origin for the API and PWA where possible.
- A daily PostgreSQL backup for deployed environments.

## 4. High-level architecture

```mermaid
flowchart LR
    A[Android dispatcher device] --> B[React PWA]
    C[Second terminal device] --> D[React PWA]
    E[Passenger phone] --> F[Public ticket route or QR data]
    G[Terminal TV] --> H[Read-only display route]
    B --> I[(IndexedDB local database)]
    D --> J[(IndexedDB local database)]
    B --> K[Sync engine]
    D --> L[Sync engine]
    K --> M[Django REST API]
    L --> M
    M --> N[(PostgreSQL)]
    M --> O[Audit log and conflict records]
```

The React PWA has three operating surfaces:

1. **Administrator surface.** Authenticated screens for drivers, queues, tickets, fares, logs, and reports.
2. **Public ticket surface.** Read-only ticket details opened from a QR code or link.
3. **Public display surface.** Read-only queue and fare information for a TV or shared screen.

The administrator surface reads from IndexedDB first. It displays the latest local state immediately, shows pending synchronization, and refreshes from the server after a successful sync.

## 5. Frontend architecture

### 5.1 Application layers

The frontend should be divided into these layers:

- **Routes and screens:** page-level React components and route protection.
- **Domain actions:** functions such as `createTicket`, `enqueueDriver`, `callNextDriver`, `transitionDriver`, and `overrideQueue`.
- **Local repository:** IndexedDB reads and writes through Dexie.
- **Outbox:** durable commands waiting to reach the server.
- **Sync engine:** uploads pending commands, downloads server changes, applies acknowledgements, and records conflicts.
- **Presentation state:** derived queue, ticket, fare, and sync status used by the UI.
- **API client:** authenticated HTTP requests with timeout, retry, and response normalization.

React components must not write directly to IndexedDB or call fetch from arbitrary event handlers. They should call domain actions so that online and offline behavior remains consistent.

### 5.2 Local-first write flow

Every administrator write follows the same sequence:

1. Validate the form locally.
2. Create a client-generated command ID.
3. Apply the expected change to the local database in a transaction.
4. Append the command to the outbox with `pending` status.
5. Update the screen immediately with a pending-sync indicator.
6. Attempt synchronization when online or when the user presses retry.
7. Mark the command acknowledged after the server accepts it.
8. Replace optimistic local data with the server result and sequence number.
9. Mark the command conflicted if the server rejects it because the shared state has changed.

The local database must never delete a pending command just because a request timed out. A timeout means the result is unknown. The sync engine must retry with the same command ID so that the server can treat duplicate submissions as idempotent.

### 5.3 Local data stores

The minimum IndexedDB tables are:

- `terminal`: terminal settings and selected queue mode;
- `drivers`: driver records and current queue information;
- `queues`: queue definitions and current version;
- `queueEntries`: driver positions and states;
- `tickets`: ticket details and current status;
- `fares`: active fare configuration and historical snapshots needed locally;
- `auditEvents`: locally visible audit records;
- `outbox`: pending commands;
- `syncState`: device ID, last server cursor, last sync time, and pending counts;
- `conflicts`: rejected commands and server snapshots needed for review.

Every local record must include a server ID or client ID, `updatedAt`, and a synchronization state where relevant. Local IDs must never be reused.

## 6. Backend architecture

### 6.1 Django modules

A practical Django project structure is:

```text
pilago/
  config/              settings, URLs, WSGI/ASGI
  accounts/            administrator accounts and authentication
  terminals/           terminals, destinations, fares
  drivers/             driver records and queue entries
  tickets/             passenger tickets and ticket status
  sync/                commands, cursors, acknowledgements, conflicts
  audit/               append-only audit events
  reports/             operational summaries and exports
```

The project may begin with fewer Django apps if speed is more important than separation. The domain boundaries should still be kept in the models and service layer.

### 6.2 Service layer

Queue and ticket rules should live in explicit Django service functions rather than in view functions. Suggested services include:

- `TicketService.create_ticket()`;
- `QueueService.enqueue_driver()`;
- `QueueService.call_next()`;
- `QueueService.transition_driver()`;
- `QueueService.override_position()`;
- `TicketService.assign_driver()`;
- `TicketService.mark_used()`;
- `SyncService.apply_command()`.

Each service must validate the current state, write the domain change, and create the audit event inside one database transaction.

## 7. Data model

### 7.1 Core entities

**Administrator**

- `id`;
- username;
- password hash;
- active flag;
- created and updated timestamps.

**Terminal**

- `id`;
- name;
- location label;
- queue mode: `general` or `destination`;
- active flag;
- created and updated timestamps.

**Destination**

- `id`;
- terminal;
- name;
- active flag;
- created and updated timestamps.

**Fare**

- `id`;
- terminal;
- destination, nullable for a configured free-text rule if needed;
- amount per passenger;
- effective-from timestamp;
- active flag;
- created by;
- created and updated timestamps.

**Driver**

- `id`;
- terminal;
- display name or driver label;
- plate number or unit identifier;
- active flag;
- created and updated timestamps.

**QueueEntry**

- `id`;
- terminal;
- queue identifier;
- driver;
- position or ordering key;
- state;
- entered-at timestamp;
- exited-at timestamp, nullable;
- current version;
- created and updated timestamps.

**Ticket**

- `id` as a UUID;
- human-readable ticket number;
- terminal;
- destination snapshot;
- party count;
- fare per passenger snapshot;
- total fare snapshot;
- assigned driver, nullable;
- status;
- QR token or QR payload reference;
- created-at timestamp;
- used-at timestamp, nullable;
- created by;
- updated timestamp.

**AuditEvent**

- `id` as a UUID;
- terminal;
- event type;
- entity type and entity ID;
- actor administrator, nullable only for explicitly documented system events;
- event timestamp;
- client timestamp, nullable;
- command ID;
- before snapshot or relevant previous values;
- after snapshot or relevant new values;
- device ID;
- synchronization status.

**SyncCommand**

- `command_id` as a UUID with a unique constraint;
- terminal;
- device ID;
- actor administrator;
- command type;
- payload JSON;
- client-created timestamp;
- received timestamp;
- processing status;
- rejection or conflict reason;
- resulting server sequence number.

### 7.2 Queue ordering

The server should not rely on client-provided integer positions as the only ordering mechanism. The recommended approach is a server-managed ordering key, such as a decimal rank or an integer sequence that is recomputed transactionally after insert, skip, removal, or override.

For the MVP, a simple transaction that locks the terminal queue, reads active entries, applies the command, and rewrites contiguous positions is acceptable. This favors correctness over high throughput and is appropriate for one terminal.

All queue mutations must use a database transaction and a row or terminal-level lock so two server requests cannot produce the same final queue order.

## 8. Synchronization design

### 8.1 Server authority

The server is authoritative after a command is accepted. A client may optimistically show a change while offline, but the final shared order, ticket status, and fare configuration come from the server response.

The client must send commands instead of sending arbitrary full-database replacements. Commands are easier to validate, retry, audit, and conflict-check.

### 8.2 Command envelope

Each command should use a shape similar to:

```json
{
  "commandId": "uuid",
  "deviceId": "uuid",
  "terminalId": "uuid",
  "actorId": "uuid",
  "type": "QUEUE_OVERRIDE",
  "clientCreatedAt": "2026-12-10T12:00:00Z",
  "expectedVersions": {
    "queue": 42,
    "queueEntry": 17
  },
  "payload": {
    "driverId": "uuid",
    "newPosition": 2,
    "reasonCode": "dispatcher_instruction"
  }
}
```

The server must return an acknowledgement containing the command ID, processing status, resulting entity state, audit event ID, and server sequence number.

### 8.3 Synchronization cycle

1. The client checks authentication and connectivity.
2. The client uploads pending commands in creation order, or in an explicit dependency order when one command depends on another.
3. The server checks the command ID for prior processing.
4. The server validates the actor, terminal, current versions, and business rules.
5. The server commits accepted changes and audit events in one transaction.
6. The server returns an acknowledgement or a conflict response.
7. The client marks accepted commands complete and applies server state.
8. The client stores rejected commands in `conflicts` for administrator review.
9. The client downloads server changes after its last cursor.
10. The client applies changes idempotently and updates its cursor.

### 8.4 Conflict policy

The MVP should use explicit conflict handling rather than silently merging operational commands.

- **Ticket creation:** accept if the UUID and command ID are new. Ticket IDs are client-generated UUIDs, so disconnected devices can create tickets without collisions.
- **Fare changes:** server accepts the first valid change by server processing order. A later command based on an old fare version becomes a conflict and must be retried after review.
- **Queue transition:** accept only if the queue entry is in an allowed current state and the expected version matches. Otherwise reject with the current entry state.
- **Queue override:** accept only if the queue version matches. Otherwise reject and require the administrator to review the current queue before retrying.
- **Ticket use:** only one successful `MARK_TICKET_USED` command is allowed. Later attempts return `already_used` with the original use event.
- **Driver registration:** accept different driver UUIDs. Duplicate plate or unit identifiers should produce a reviewable validation error.

The conflict screen must show the command, the current server state, the reason for rejection, and the available action: dismiss, refresh, or retry with updated information.

### 8.5 Synchronization status

The administrator interface must show:

- last successful synchronization time;
- online or offline state;
- number of pending commands;
- number of conflicts;
- failed synchronization with retry action.

The application must never show a green or “synced” state while unsent commands remain.

## 9. Ticket and QR design

### 9.1 Ticket identifier

The database primary key and synchronization identity should be a UUID generated on the client. The human-readable number may use a local date and short sequence for display, but it must not be used as the database uniqueness key.

### 9.2 QR payload

The QR code should contain a compact payload with:

- ticket UUID;
- human-readable ticket number;
- destination;
- party count;
- per-passenger fare;
- total recorded fare;
- creation timestamp;
- ticket state indicator;
- a version field.

When connectivity exists, the QR may also contain a public HTTPS ticket URL. When the ticket was created offline, the QR must still display the encoded core details when scanned locally. The encoded data is informational until the administrator verifies the ticket against the local or server record.

The public ticket route must be read-only. It must not expose administrator identity, internal audit data, or unrelated tickets.

## 10. API outline

The API should be versioned under `/api/v1/`.

### Authentication

- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`

For a PWA, use short-lived access tokens with a refresh mechanism stored in a secure strategy appropriate to the deployment. Do not place long-lived administrator secrets in ordinary local storage. If same-origin deployment is used, an HttpOnly secure session cookie is preferred.

### Configuration

- `GET /terminals/current`
- `PATCH /terminals/current`
- `GET /destinations`
- `POST /destinations`
- `PATCH /destinations/{id}`
- `GET /fares`
- `POST /fares`

### Drivers and queues

- `GET /drivers`
- `POST /drivers`
- `PATCH /drivers/{id}`
- `GET /queues/current`
- `POST /queues/commands`
- `GET /queues/events`

Queue commands should include enqueue, call-next, transition, remove, restore, and override operations rather than exposing unrestricted position updates.

### Tickets

- `POST /tickets`
- `GET /tickets/{id}`
- `GET /tickets/public/{token}`
- `POST /tickets/commands`
- `GET /tickets?status=completed`

### Synchronization

- `POST /sync/push`
- `GET /sync/pull?cursor={cursor}`
- `GET /sync/conflicts`
- `POST /sync/conflicts/{id}/retry`

The push endpoint must be idempotent by `commandId`. The pull endpoint must return a cursor and changes that can be applied repeatedly without corrupting local state.

## 11. Authentication and authorization

The MVP has one administrator role, but every write must still carry an authenticated actor. The backend must enforce authorization rather than relying only on hidden frontend buttons.

Recommended authentication behavior:

- administrator login with username and password;
- password hashes stored with Argon2 or Django’s secure default configuration;
- short-lived authenticated sessions or access tokens;
- refresh or re-authentication when a session expires;
- logout that invalidates the current session;
- server-side terminal scoping on every query and command;
- no passenger login;
- public ticket access through an opaque token or encoded ticket payload;
- no public ability to mutate a ticket or queue.

Offline authentication requires a defined policy. For the prototype, the device may allow an already authenticated administrator to continue working offline for a limited local session. The application should require a successful online login before first use and should lock the local administrator surface after the configured offline session expires. This limit must be documented to users because a fully offline first-time login would require a separate credential-verification design.

## 12. Public display and TV mode

The TV route is read-only and should use a display token or a deliberately public terminal route. It should show the active queue, currently called driver, and approved fare information without exposing account controls.

The display should poll or synchronize periodically when online. When disconnected, it should continue showing the last known state and a visible “last updated” time. It must not claim to show current information if it has not synchronized recently.

## 13. Deployment setup

### 13.1 Local development

Use Docker Compose with:

- Django development container;
- PostgreSQL container;
- optional frontend development container;
- shared environment configuration through `.env` files that are never committed;
- migration and seed commands;
- a sample administrator, terminal, destinations, fares, drivers, and test tickets for development only.

### 13.2 Prototype deployment

A simple deployment can use one Linux host or managed container service with:

- HTTPS reverse proxy;
- Django running under Gunicorn;
- React static build served by Nginx or the same reverse proxy;
- PostgreSQL on a private network;
- environment variables for database URL, secret key, allowed hosts, CORS/CSRF settings, and public base URL;
- automated database backup;
- application logs and an error log;
- a health endpoint that checks application and database readiness.

### 13.3 Production-hardening items for later

The prototype is not production-ready without further work on device management, role separation, monitoring, backup restoration tests, key rotation, rate controls for public ticket routes, privacy review, and deployment failover.

## 14. Security and privacy controls

The MVP collects no passenger name or phone number. It should still protect operational information.

Required controls:

- HTTPS for all network traffic;
- CSRF protection if cookie sessions are used;
- strict CORS configuration if frontend and API use different origins;
- server-side validation of all command payloads;
- unique constraints for command IDs and ticket UUIDs;
- authorization checks on every write endpoint;
- audit logging for every queue and ticket mutation;
- safe handling of public ticket tokens;
- no secrets in the React bundle;
- no administrator data in public ticket responses;
- database backups protected from public access;
- six-month operational retention with administrator-controlled export and deletion.

The QR payload should not contain more information than the passenger needs. Since it contains fare and destination information, the application should treat it as a shareable ticket, not as a secret credential.

## 15. Testing strategy

### Unit tests

Test fare calculation, party-count validation, ticket status transitions, driver state transitions, queue ordering, override reason requirements, UUID uniqueness, and six-month retention rules.

### API tests

Test authentication, authorization, terminal scoping, validation failures, idempotent command submission, ticket-use exclusivity, audit creation, and public read-only routes.

### Synchronization tests

Test:

- creating tickets on two disconnected devices;
- reconnecting in either order;
- retrying after a request timeout;
- submitting the same command twice;
- conflicting queue transitions;
- conflicting queue overrides;
- marking one ticket used from two devices;
- server cursor replay;
- partial sync failure;
- local pending commands surviving an application restart.

### End-to-end tests

Test the dispatcher flow from driver registration through ticket creation, driver call, assignment, boarding, completion, ticket verification, public display update, and report generation.

### Device tests

Test on the target Android browser with poor connectivity, airplane mode, app reload, device restart, camera QR scanning, screen sizes, and a TV or large-screen browser.

## 16. Observability and recovery

The application should log server errors, rejected commands, sync failures, conflict counts, and database migration failures. Logs must not include administrator passwords or unnecessary passenger data.

The administrator UI should expose only operational diagnostics needed for the prototype: pending command count, last sync time, conflict count, and retry action. A health endpoint should report application readiness and database connectivity.

The recovery process is:

1. preserve the local IndexedDB and outbox;
2. use the paper fallback if the device or application cannot operate;
3. restore the backend database from the latest backup if required;
4. re-sync pending commands using their original command IDs;
5. review conflicts and outage-recovery entries;
6. verify queue and ticket reports against the paper log.

## 17. Implementation order

1. Create Django project, PostgreSQL models, migrations, administrator authentication, and seed data.
2. Build the React PWA shell, Tailwind layout, route protection, and IndexedDB repository.
3. Implement destinations, fares, drivers, and basic queue operations online first.
4. Implement ticket creation, fare snapshots, QR generation, public ticket view, and one-time use.
5. Add audit events and basic reports.
6. Add the outbox and idempotent command API.
7. Add pull/push synchronization, cursors, conflict records, and retry behavior.
8. Add public TV mode and offline status indicators.
9. Test poor connectivity, duplicate commands, queue conflicts, and application restarts.
10. Deploy a seeded prototype and verify the paper fallback workflow.

## 18. Technical decisions that must be confirmed before coding

The following decisions are intentionally explicit because they affect implementation:

- the exact offline session duration for an already authenticated administrator;
- the selected browser and Android versions;
- the final driver fields shown to passengers;
- the allowed free-text destination and fare-entry rules;
- the queue reason-code list;
- the exact ticket status transition diagram;
- whether the prototype has one dispatcher device or multiple concurrently writing devices;
- the synchronization authority and conflict-review screen;
- the public TV refresh interval;
- the database hosting and backup provider;
- whether the passenger must open a hosted link or can rely on the QR’s self-contained data while offline.

The recommended default is one shared Django server, multiple installable React PWA clients, IndexedDB outboxes on each device, UUID-based ticket identities, server-authoritative queue commands, and explicit conflict records rather than silent merges.
