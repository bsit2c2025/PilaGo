# PilaGo

PilaGo is a prototype for recording tricycle terminal fares, driver queues, and digital trip tickets. The approved MVP is scoped to one terminal and one combined administrator role, without payment processing or passenger names and phone numbers. Drivers are records managed by the administrator; they do not sign in.

The repository contains a Django REST backend and a React, Vite, and Tailwind frontend. For the capstone demo, run Django with local SQLite and the frontend with Vite. Docker Compose is not part of the demo workflow.

## Start the local demo

Requirements: Python 3, Node.js, and npm.

```bash
cp .env.example .env
python3 -m venv backend/venv
backend/venv/bin/pip install -r backend/requirements.txt
(cd frontend && npm install)
./start.sh
```

`start.sh` applies database migrations, loads synthetic demo data, and starts both servers. Create your administrator account in another terminal after the first startup:

```bash
backend/venv/bin/python backend/manage.py createsuperuser
```

Open the app at <http://localhost:5173>. The backend is at <http://127.0.0.1:8000/>. Press Ctrl+C in the terminal running `start.sh` to stop both servers.

The Vite server proxies API and WebSocket requests to Django. Useful frontend commands, run from `frontend/`, include:

```bash
npm run build
npm run typecheck
npm run lint
npm run format:check
```

Run backend checks from `backend/`:

```bash
venv/bin/python manage.py test
```

## Demo data

`seed_data` is safe to rerun. It creates one sample terminal, three configured destination fares, three synthetic drivers, and one sample ticket. Set a local demo password in `.env` as `DEMO_ADMIN_PASSWORD` before starting; the password is not stored in source control. The seeded account is `sample-admin`.

Reset only disposable sample records before a clean presentation:

```bash
backend/venv/bin/python backend/manage.py seed_data --reset
```

The reset deletes only records under the `sample-terminal` demo terminal and preserves unrelated database records and administrator accounts.

## Driver profiles

Sign in as the administrator, open **TODA Fleet & Drivers**, and add, edit, check in, suspend, or delete driver profiles. A profile stores the driver's name, license, tricycle body number, plate number, and assigned terminal. It does not create a login account. Profiles with trip history cannot be deleted so that dispatch records remain intact.

## Configuration

Copy `.env.example` to `.env` for local Django settings. The default database is SQLite at `backend/db.sqlite3`; `.env` and local credentials are ignored by Git. Keep this configuration local to the demo.

## Current implementation status

The repository includes earlier passenger workflows. The implementation roadmap in [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) sequences the remaining work for the approved single-administrator MVP.

The frontend caches the app shell and previously loaded terminal, fare, fleet, queue, ticket, and audit data in IndexedDB. An administrator who has signed in online can use the local queue workflow for up to 8 hours without a connection. Offline walk-up tickets and queue actions remain in a visible local outbox and survive reload. When connectivity returns, `/api/sync/push/` uploads commands in order and `/api/sync/pull/` retrieves replayable server changes. Django records command IDs for idempotent retries and rejects stale fare or queue actions instead of silently overwriting server state. Rejected commands remain visible in the sync panel; the dedicated conflict review and recovery workflow is still a later phase. Review [docs/SOW.md](docs/SOW.md), [docs/PRD.md](docs/PRD.md), and [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md) for the full scope and acceptance criteria.
