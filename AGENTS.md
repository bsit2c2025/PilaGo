# Repository Guidelines

## Project Structure & Module Organization

PilaGo is a Django and React application. The backend lives in `backend/`: `pilago_core/` contains project configuration, and `accounts/`, `terminals/`, `drivers/`, and `trips/` contain domain code and tests. The Vite frontend is in `frontend/src/`, organized into `api/`, `context/`, `components/`, and `pages/`. Architecture, fare, queue, and UI requirements are in `docs/specs/`; consult the relevant spec before changing behavior or design. `scripts/demo_flow.py` supports the demo workflow.

## Build, Test, and Development Commands

- Do not use Docker or Docker Compose for this project. Keep the demo local and simple: Django, SQLite, and Vite.
- Setup: copy `.env.example` to `.env`, create `backend/venv`, install `backend/requirements.txt`, and run `npm install` in `frontend/`.
- Start the demo from the repository root with `./start.sh`. It applies migrations, loads sample data, and starts both local servers.
- Create an administrator with `backend/venv/bin/python backend/manage.py createsuperuser` after the first startup.
- Run backend tests: from `backend/`, use `python manage.py test`.
- Run frontend locally: from `frontend/`, use `npm install` and `npm run dev`.
- Build frontend: from `frontend/`, use `npm run build`.

Avoid adding containers, database services, or setup layers unless the user explicitly asks for them.

## Coding Style & Naming Conventions

Follow the surrounding Django and React patterns. Use four spaces for Python indentation; keep Django app modules and migrations with their app. Use PascalCase for React components and camelCase for JavaScript variables and functions. Keep UI colors in `frontend/tailwind.config.js`, follow `docs/PilaGo_Design_System.md`, and use tabular numerals for queue numbers and fares. No formatter or linter is configured in `frontend/package.json`.

## Testing Guidelines

Backend tests are colocated with their apps and include `tests.py` and focused `test_*.py` modules. Add regression tests near the code they cover, using descriptive `test_` names. Run `python manage.py test` for backend changes and `npm run build` for frontend changes; no frontend test script is currently configured.

## Commit & Pull Request Guidelines

Use Conventional Commit prefixes, as in the existing history: `feat:`, `fix:`, `docs:`, or `test:`. Branch names should follow `feature/<name>`, `bugfix/<name>`, or `docs/<name>`. PRs should summarize the change, identify the relevant spec when applicable, and report the backend tests and frontend build checks run. Include screenshots for visible UI changes.
