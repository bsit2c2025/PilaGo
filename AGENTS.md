# Repository Guidelines

## Project Structure & Module Organization

PilaGo is a Django and React application. The backend lives in `backend/`: `pilago_core/` contains project configuration, and `accounts/`, `terminals/`, `drivers/`, and `trips/` contain domain code and tests. The Vite frontend is in `frontend/src/`, organized into `api/`, `context/`, `components/`, and `pages/`. Architecture, fare, queue, and UI requirements are in `docs/specs/`; consult the relevant spec before changing behavior or design. `scripts/demo_flow.py` supports the demo workflow.

## Build, Test, and Development Commands

- Backend setup: `cd backend && python3 -m venv venv`, activate the environment, then `pip install -r requirements.txt`.
- Initialize and run backend: from `backend/`, use `python manage.py migrate`, `python manage.py seed_data`, and `python manage.py runserver 8000`.
- Run backend tests: from `backend/`, use `python manage.py test`.
- Run frontend locally: from `frontend/`, use `npm install` and `npm run dev`.
- Build frontend: from `frontend/`, use `npm run build`.
- Run both containers: from the repository root, use `docker compose up --build`.

## Coding Style & Naming Conventions

Follow the surrounding Django and React patterns. Use four spaces for Python indentation; keep Django app modules and migrations with their app. Use PascalCase for React components and camelCase for JavaScript variables and functions. Keep UI colors in `frontend/tailwind.config.js`, follow `docs/PilaGo_Design_System.md`, and use tabular numerals for queue numbers and fares. No formatter or linter is configured in `frontend/package.json`.

## Testing Guidelines

Backend tests are colocated with their apps and include `tests.py` and focused `test_*.py` modules. Add regression tests near the code they cover, using descriptive `test_` names. Run `python manage.py test` for backend changes and `npm run build` for frontend changes; no frontend test script is currently configured.

## Commit & Pull Request Guidelines

Use Conventional Commit prefixes, as in the existing history: `feat:`, `fix:`, `docs:`, or `test:`. Branch names should follow `feature/<name>`, `bugfix/<name>`, or `docs/<name>`. PRs should summarize the change, identify the relevant spec when applicable, and report the backend tests and frontend build checks run. Include screenshots for visible UI changes.
