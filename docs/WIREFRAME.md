# PilaGo wireframes and mockups description

## 1. Purpose of this document

This document describes the proposed wireframes and mockups for the PilaGo MVP. It is intended for client approval before interface implementation.

The wireframes define screen purpose, content, actions, navigation, and important states. They do not add new product features. Visual styling may change during implementation, but the approved workflows and information shown on each screen should remain stable unless a scope change is approved.

## 2. Interface direction

PilaGo should feel clear, practical, and easy to use in a busy terminal. The administrator interface should prioritize large touch targets, short forms, visible queue order, and immediate confirmation of fare and ticket details.

The interface should use a light background, strong contrast, and a limited color system:

- **Blue:** primary actions and active navigation.
- **Green:** completed, valid, or synchronized states.
- **Amber:** pending synchronization, warning, or attention needed.
- **Red:** removed, invalid, failed, or destructive actions.
- **Gray:** inactive, historical, or secondary information.

Color must not be the only way to communicate status. Every status should also have text or an icon label.

The administrator screens should use a consistent top bar with the PilaGo name, current terminal, synchronization status, and account menu. On Android, the main navigation should be a bottom navigation bar or compact side menu with these sections:

1. Dashboard.
2. Queue.
3. Tickets.
4. Drivers.
5. Settings and reports.

Public ticket and TV screens must not show administrator navigation.

## 3. Screen inventory

The MVP wireframes cover these screens:

1. Administrator login.
2. Administrator dashboard.
3. Current queue.
4. Driver registration and driver list.
5. Queue action and state transition dialog.
6. Queue override dialog.
7. Destination management.
8. Fare management.
9. Passenger ticket creation.
10. Ticket confirmation and QR display.
11. Ticket lookup and administrator verification.
12. Public passenger ticket.
13. Public TV display.
14. Audit log and reports.
15. Synchronization status and conflict view.
16. Paper fallback and recovery entry.

Some screens may be implemented as panels, drawers, or dialogs instead of separate routes. The client is approving the workflow and information architecture, not a fixed component technology.

## 4. Navigation map

```text
Administrator login
        |
        v
Administrator dashboard
   |       |        |        |        |
 Queue  Tickets  Drivers  Reports  Settings
   |       |        |        |
   |       |        |        +--> Destinations and fares
   |       |
   |       +--> Create ticket --> Ticket confirmation / QR
   |                              |
   |                              +--> Public passenger ticket
   |
   +--> Driver action --> Assign ticket / update state
   |
   +--> Queue override --> Reason and confirmation

Any administrator screen --> Sync status / conflicts
Public ticket QR or link --> Public passenger ticket
TV display route ---------> Public TV display
```

## 5. Wireframe descriptions

### 5.1 Administrator login

**Purpose:** Authenticate the combined administrator role before allowing operational actions.

**Layout:** A centered login card with the PilaGo name, username field, password field, primary “Sign in” button, and an error message area. The screen may show the selected terminal name below the title.

**Required elements:**

- username field;
- password field;
- sign-in button;
- validation and authentication error messages;
- connection status;
- small note that first-time sign-in requires an internet connection.

**States:**

- empty form;
- validation error;
- invalid credentials;
- signing in;
- successful sign-in;
- offline after previous authentication, if the configured offline session is still valid;
- offline session expired.

**Approval question:** Confirm whether the client wants a terminal name or logo on the login screen.

### 5.2 Administrator dashboard

**Purpose:** Give the administrator a quick view of terminal operations and direct access to the most common actions.

**Layout:** The top bar shows terminal name, online/offline state, pending sync count, and account menu. The main content contains summary cards followed by action buttons and a short current-queue preview.

**Summary cards:**

- waiting drivers;
- currently called driver;
- tickets created today;
- completed trips today;
- pending synchronization actions;
- unresolved conflicts.

**Primary actions:**

- “Create passenger ticket”;
- “Open current queue”;
- “Register driver”;
- “View reports.”

**Queue preview:** Show the next few eligible drivers, their positions, names or identifiers, and states. Include a link to the full queue.

**States:**

- normal operation;
- no active drivers;
- no tickets today;
- offline with local data;
- pending synchronization;
- unresolved conflict warning.

### 5.3 Current queue

**Purpose:** Show the authoritative working order for drivers and provide queue controls.

**Layout:** The screen header contains the terminal name, queue mode selector or label, last updated time, and “Add driver” action. The main area is a vertical ordered list of driver cards.

Each driver card should show:

- queue position;
- driver name or display label;
- plate number or unit identifier;
- queue name or destination when applicable;
- current state;
- time entered;
- available action button.

The first eligible waiting driver should be visually emphasized. The currently called driver should be clearly marked.

**Primary actions:**

- call next driver;
- mark boarded;
- mark completed;
- skip;
- mark absent;
- remove;
- restore or re-add driver;
- open queue override.

**Important rule:** The interface must make it difficult to accidentally change queue order. Actions that affect order should require a confirmation or reason where required.

**States:**

- queue with waiting drivers;
- queue with no eligible drivers;
- driver called;
- driver action pending synchronization;
- queue conflict after another device changed the order;
- offline queue with last synchronized indicator.

### 5.4 Driver registration and driver list

**Purpose:** Register drivers and manage the drivers available to the terminal.

**Layout:** A searchable driver list with an “Add driver” button. Each row shows the driver display name, plate or unit identifier, active status, current queue state, and edit action.

**Driver form fields:**

- display name or driver label;
- plate number or unit identifier;
- active or disabled status.

The exact driver fields must be confirmed with the client before implementation. The form should not collect unrelated personal data.

**Actions:**

- add driver;
- edit driver;
- disable driver;
- place driver into a queue;
- view current queue entry.

**Validation:** Prevent duplicate active plate or unit identifiers where the terminal requires them.

### 5.5 Queue action and state transition dialog

**Purpose:** Confirm a state change for a driver.

**Layout:** A modal or bottom sheet showing the driver, current state, selected next state, and a short explanation of the action. The dialog contains “Confirm” and “Cancel” buttons.

**Examples:**

- waiting → called;
- called → boarded;
- boarded → completed;
- called → skipped;
- called → absent;
- called or boarded → removed.

The dialog must show a warning for actions that remove a driver from the active order. The state change should be written to the local database immediately, then show a pending-sync label if it has not reached the server.

### 5.6 Queue override dialog

**Purpose:** Allow an administrator to change queue position with an auditable reason.

**Layout:** A dialog showing the selected driver, current position, new position selector, reason-code selector, and a confirmation summary.

**Required fields:**

- affected driver;
- current position;
- new position;
- reason code;
- confirmation button.

The confirmation summary should state: “Move [driver] from position [old] to position [new]?”

**Reason codes:** The initial list may include:

- dispatcher instruction;
- driver returned after absence;
- operational adjustment;
- correction of data-entry error;
- other, with a short explanation.

The client must approve the final reason-code list. Every override must show a success message and be visible in the audit log.

### 5.7 Destination management

**Purpose:** Maintain the destination list used when creating tickets.

**Layout:** A list of active destinations with fare summary, status, and edit or disable action. An “Add destination” button opens a compact form.

**Destination form fields:**

- destination name;
- active or disabled status;
- optional note for administrator reference.

If free-text destinations are supported, the interface must make clear whether the administrator may enter a fare manually or must select an approved fare rule. The client must approve this behavior before implementation.

### 5.8 Fare management

**Purpose:** Maintain the approved fare per passenger for each destination.

**Layout:** A table or card list showing destination, current fare per passenger, effective date, last updated time, and edit action. A clear note should state that fare changes apply to new tickets only.

**Fare form fields:**

- destination;
- fare per passenger;
- effective date and time;
- confirmation of the change.

**Confirmation message:** “This fare will be used for new tickets. Existing tickets will keep their recorded fare.”

The screen must not include payment collection fields, payment buttons, or transaction status.

### 5.9 Passenger ticket creation

**Purpose:** Let the administrator create a ticket after interviewing the passenger.

**Layout:** A short step-by-step form designed for fast use at a terminal.

**Step 1: Trip details**

- destination selector;
- free-text destination option only if approved;
- party count selector from one to four.

**Step 2: Fare preview**

Show:

- selected destination;
- fare per passenger;
- party count;
- total recorded fare;
- a plain statement that the fare is recorded for the trip and PilaGo does not collect payment.

**Step 3: Confirmation**

The administrator confirms the details. The system creates the ticket, unique ID, timestamp, and QR data.

**Required behaviors:**

- do not collect passenger name or phone number;
- prevent a party count below one or above four;
- do not allow confirmation without destination and fare;
- show an offline or pending-sync notice when the ticket is created locally.

### 5.10 Ticket confirmation and QR display

**Purpose:** Show the newly created ticket and let the administrator give it to the passenger.

**Layout:** A high-contrast ticket card with a large QR code. The main information should be readable without scrolling on an Android phone.

**Ticket information:**

- ticket number;
- destination;
- party count;
- fare per passenger;
- total recorded fare;
- date and time;
- assigned driver when available;
- ticket status;
- QR code;
- share or copy link action where supported.

**Actions:**

- show QR to passenger;
- copy or share ticket link;
- open public ticket view;
- create another ticket;
- return to dashboard.

The screen must clearly distinguish “ticket created” from “ticket used.” Ticket creation does not mean payment was collected.

### 5.11 Ticket lookup and administrator verification

**Purpose:** Let the administrator inspect a ticket and mark it as used once.

**Layout:** A search field for ticket number or QR scan button at the top. The result card shows ticket details, assigned driver, current status, and audit-relevant timestamps.

**Actions:**

- scan ticket QR;
- search ticket number or ID;
- verify ticket;
- mark ticket as used;
- view status history.

**Validation states:**

- valid and unused;
- already used;
- cancelled or invalid;
- not found;
- ticket created locally and not yet synchronized;
- conflict requiring administrator review.

Only the administrator view may contain the “Mark as used” action.

### 5.12 Public passenger ticket

**Purpose:** Let a passenger view a read-only digital ticket.

**Layout:** A simple mobile-first card with the PilaGo name, ticket number, destination, party count, fare per passenger, total recorded fare, date and time, assigned driver when available, and status.

The QR code may be shown again for reference, but the page must not provide edit, cancel, or use actions.

**Status banner examples:**

- Ticket issued;
- Driver assigned;
- Boarding;
- Trip completed;
- Ticket used;
- Ticket unavailable or not yet synchronized.

If the page is loaded from self-contained QR data while offline, it should show the encoded ticket details and identify that live verification requires the administrator’s device or a connection to the system.

### 5.13 Public TV display

**Purpose:** Show queue and fare information to passengers in the terminal.

**Layout:** A large-screen, high-contrast layout divided into two main zones:

- **Queue zone:** current called driver, next eligible drivers, positions, and queue or destination labels.
- **Fare zone:** approved destinations and fare per passenger.

A footer should show the terminal name, last updated time, and a short “PilaGo digital queue” label.

The public TV must not show passenger names, phone numbers, administrator controls, audit details, or private account data.

**States:**

- current synchronized display;
- no active queue;
- no fare data configured;
- offline display using last known data;
- stale display warning after the configured update age.

### 5.14 Audit log and reports

**Purpose:** Give the administrator evidence for queue and fare disputes and basic operational totals.

**Layout:** A report header with date filter, event or status filter, and export action. The main area may use summary cards followed by a table or chronological event list.

**Summary items:**

- tickets created;
- completed trips;
- total passenger count recorded;
- recorded fares;
- skipped or absent drivers;
- removed drivers;
- queue overrides;
- unresolved synchronization conflicts.

**Audit event fields:**

- date and time;
- event type;
- affected ticket or driver;
- previous state or position;
- new state or position;
- reason where applicable;
- administrator account;
- synchronization status.

The screen should distinguish operational history from financial payment history. PilaGo records fares but does not record payments.

### 5.15 Synchronization status and conflict view

**Purpose:** Make offline operation visible and prevent staff from assuming unsent data is safely stored on the server.

**Layout:** A compact status panel accessible from the top bar. It shows:

- online or offline state;
- last successful synchronization;
- pending commands;
- failed commands;
- unresolved conflicts;
- retry synchronization action.

The conflict view should show:

- affected record;
- attempted action;
- time created on the device;
- current server state;
- reason the command was rejected;
- available action such as refresh, retry, or dismiss.

The interface must never show “synced” while pending commands remain.

### 5.16 Paper fallback and recovery entry

**Purpose:** Support manual recovery when the device or application is unavailable.

**Layout:** A simple administrator form for entering a paper-recorded ticket or queue event after the system returns.

**Fields:**

- original event date and time;
- event type;
- ticket or driver reference;
- destination and fare if the event was a ticket;
- party count if the event was a ticket;
- original queue state or position;
- short recovery note.

The system should record both the original event time and the later entry time. Recovery entries should be visually marked in reports.

## 6. Shared interaction rules

### 6.1 Confirmation and feedback

Every write action must provide visible feedback. A successful online action should show a success message. An offline action should show that it was saved locally and is waiting for synchronization. A rejected action should explain why it failed and should not silently disappear.

Destructive or order-changing actions require confirmation. These include removing a driver, marking a ticket used, deleting a destination or fare configuration, and overriding queue order.

### 6.2 Status labels

Use both a status label and a visual indicator. Recommended labels include:

- Waiting;
- Called;
- Boarded;
- Completed;
- Skipped;
- Absent;
- Removed;
- Issued;
- Assigned;
- Used;
- Pending sync;
- Conflict;
- Offline.

### 6.3 Empty states

Every list should have an intentional empty state. Examples include “No drivers are currently in the queue,” “No tickets created today,” “No conflicts require review,” and “No destinations configured.” Empty states should include the next useful action when one exists.

### 6.4 Error states

Errors should state what happened and what the administrator can do next. Avoid exposing technical stack traces. Examples include “This queue changed on another device. Refresh the queue before trying again” and “This ticket was already marked as used.”

### 6.5 Offline indicator

The top bar must always show whether the application is online, offline, or synchronizing. A pending count should be visible without opening a settings page.

## 7. Responsive behavior

### Administrator Android view

Use a single-column layout, large controls, sticky primary actions where appropriate, and forms that fit the device width. The queue should keep the position visible while the administrator scrolls through driver details.

### Public passenger view

Use a mobile-first card layout. The ticket number, destination, fare, and status must appear before secondary details.

### TV view

Use a wide layout with large type, high contrast, and minimal interaction. The display should be readable from a distance and should not require a keyboard or mouse during normal operation.

### Desktop or tablet administrator view

If used, the dashboard may use two-column layouts and side-by-side queue and ticket panels. Desktop support must not introduce new functionality beyond the Android workflow.

## 8. Accessibility and readability requirements

The prototype should use readable text, clear focus states, sufficient contrast, and touch targets large enough for Android operation. Important status information must not rely only on color. Forms should use visible labels rather than placeholder text as the only label.

The TV display should use larger text and strong contrast. QR codes must have sufficient size and whitespace for reliable scanning.

## 9. Client approval checklist

The client should approve the following before visual implementation:

- the administrator uses one combined role;
- passengers receive tickets but do not create accounts or join queues themselves;
- the ticket creation flow asks only for destination and party count;
- party count is limited to one through four;
- fare is shown per passenger and as a calculated party total;
- QR tickets are read-only for passengers;
- only the administrator can mark a ticket as used;
- queue order is visible and overrides require a reason;
- the TV display is read-only;
- offline and synchronization states are visible;
- public views do not show personal passenger data;
- payment collection, booking, GPS, printed tickets, and multi-terminal operation are excluded;
- the exact driver fields and free-text destination rules remain to be confirmed;
- the final queue reason-code list remains to be confirmed;
- the exact ticket status labels remain to be confirmed.

## 10. Approval record

**Client or project owner:** ______________________________

**Date:** ______________________________

**Approved for implementation:** Yes / No

**Requested changes:**

__________________________________________________________________

__________________________________________________________________

**Approved changes and scope impact:**

__________________________________________________________________

__________________________________________________________________

**Signature or confirmation:** ______________________________
