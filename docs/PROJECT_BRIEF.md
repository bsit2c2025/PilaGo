# PilaGo project brief

## Product purpose

PilaGo is a prototype queue and fare-recording system for a Philippine tricycle terminal. It replaces an informal paper-based pila with a digital queue managed by an authorized terminal administrator. The system gives passengers a digital trip ticket with a QR code and shows the approved fare before boarding.

PilaGo organizes the queue and records the approved fare. It does not process payments, guarantee that a passenger pays the displayed fare, or replace LGU enforcement.

## Problem

Traditional terminal queues can be difficult to verify. Passengers may bypass the line, drivers may be called out of order, and dispatchers may have difficulty proving what happened during a disputed trip. Fare information may also be unclear to passengers. Paper records are difficult to search and can be lost or duplicated.

## Primary audience

The primary service users are passengers who need a clear queue position, destination-based fare information, and proof of their trip ticket.

The operating user is the combined PilaGo administrator role. In this prototype, the same authorized account may act as the LGU administrator, terminal dispatcher, and system administrator. Drivers are recorded in the queue and assigned to tickets. The prototype is designed for one terminal first.

## MVP goals

PilaGo version 1 will:

- create passenger tickets through the dispatcher after asking for destination and party count;
- support groups of up to four passengers;
- calculate the approved fare per passenger from the selected destination and party count;
- issue a one-time digital QR ticket;
- maintain an ordered driver queue with explicit states: waiting, called, boarded, completed, skipped, absent, and removed;
- record queue overrides with the administrator, timestamp, previous position, new position, and reason;
- show queue and fare information on a public read-only display;
- retain ticket, fare, assignment, status, override, use, and removal history;
- support offline-first operation across terminal devices, with synchronization after reconnection;
- provide basic operational logs and reports.

## Success criteria

The pilot is successful when completed trips have corresponding digital tickets, ticket IDs are never duplicated, and queue changes are properly ordered and attributable to an administrator account. Every ticket must show an approved fare before boarding. The system must retain enough history to investigate a queue or fare dispute.

The initial performance targets are: ticket creation in under 60 seconds; at least 95% of completed trips recorded with tickets; zero duplicate ticket IDs; and all queue changes attributable to an administrator account. These targets should be confirmed with pilot stakeholders before implementation.

## In scope

The first release covers one terminal, approved destinations and fares, both destination-based and single general queue configurations, dispatcher-created group tickets, driver queue management, QR ticket display and one-time verification, public fare and queue display, offline-first storage and later synchronization, manual fallback logging, six-month data retention, and basic administrator reports.

## Out of scope

The first release will not include online booking, GPS tracking, cashless or in-app payment, passenger accounts, passenger names or phone numbers, automated fare collection, driver ratings, multi-terminal operations, or a native iOS application. Printed tickets are reserved for a future implementation. Rate limiting is also deferred because passengers do not create tickets directly in the MVP.

## Key assumptions and risks

The pilot location is not yet selected. The system assumes that the terminal has authorized staff who can register drivers, operate the queue, maintain the fare table, and use a paper log during device failure. Offline multi-device synchronization is the highest technical risk because simultaneous ticket creation and queue changes require conflict handling. The prototype should define a synchronization authority and collision-safe ticket numbering before development begins.

## Delivery boundary

PilaGo is a planning baseline for a later build by a solo developer. The recommended implementation boundary is one terminal, one combined administrator role, one dispatcher workflow, approved destinations and fares, driver queue states, tickets for up to four passengers, a public display, offline-first storage, synchronization, and basic audit reporting.
