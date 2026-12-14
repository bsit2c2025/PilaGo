#!/usr/bin/env bash
set -euo pipefail

root_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

if [[ -f "$root_dir/.env" ]]; then
  # Read dotenv values as data; sourcing the file would expand '$' in secrets.
  line_number=0
  while IFS= read -r line || [[ -n "$line" ]]; do
    line_number=$((line_number + 1))
    line="${line#"${line%%[![:space:]]*}"}"
    [[ -z "$line" || "$line" == \#* ]] && continue

    if [[ "$line" == export[[:space:]]* ]]; then
      line="${line#export}"
      line="${line#"${line%%[![:space:]]*}"}"
    fi

    if [[ "$line" != *=* ]]; then
      printf 'Invalid .env entry on line %d; expected KEY=VALUE.\n' "$line_number" >&2
      exit 1
    fi

    key="${line%%=*}"
    value="${line#*=}"
    key="${key%"${key##*[![:space:]]}"}"
    value="${value#"${value%%[![:space:]]*}"}"
    value="${value%"${value##*[![:space:]]}"}"

    if [[ ! "$key" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]]; then
      printf 'Invalid variable name in .env on line %d.\n' "$line_number" >&2
      exit 1
    fi

    if [[ "$value" == \"*\" || "$value" == \'*\' ]]; then
      value="${value:1:${#value}-2}"
    elif [[ "$value" =~ [[:space:]]# ]]; then
      value="${value%%[[:space:]]#*}"
      value="${value%"${value##*[![:space:]]}"}"
    fi

    export "$key=$value"
  done < "$root_dir/.env"
fi

if [[ -z "${DJANGO_SECRET_KEY:-}" ]]; then
  printf 'Missing DJANGO_SECRET_KEY. Set it in the environment or copy .env.example to .env.\n' >&2
  exit 1
fi

python=python3
if [[ -x "$root_dir/backend/venv/bin/python" ]]; then
  python="$root_dir/backend/venv/bin/python"
fi

printf 'Preparing the local demo database...\n'
(cd "$root_dir/backend" && "$python" manage.py migrate --noinput)
(cd "$root_dir/backend" && "$python" manage.py seed_data)

backend_pid=
frontend_pid=

cleanup() {
  for pid in "$backend_pid" "$frontend_pid"; do
    if [[ -n "$pid" ]]; then
      kill "$pid" 2>/dev/null || true
      wait "$pid" 2>/dev/null || true
    fi
  done
}

trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

(cd "$root_dir/backend" && exec "$python" manage.py runserver 127.0.0.1:8000) &
backend_pid=$!
(cd "$root_dir/frontend" && exec npm run dev -- --host 127.0.0.1 --port 5173 --strictPort) &
frontend_pid=$!

printf 'Backend:  http://127.0.0.1:8000/\nFrontend: http://localhost:5173/\nPress Ctrl+C to stop both.\n'
wait -n "$backend_pid" "$frontend_pid"
