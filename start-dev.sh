#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_PID=""

cleanup() {
  if [[ -n "$BACKEND_PID" ]] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    kill "$BACKEND_PID" 2>/dev/null || true
    wait "$BACKEND_PID" 2>/dev/null || true
  fi
}

trap cleanup EXIT INT TERM

[[ -d "$ROOT_DIR/backend/node_modules" ]] || {
  printf 'Backend dependencies are missing. Run: npm --prefix backend install\n' >&2
  exit 1
}

[[ -d "$ROOT_DIR/node_modules" ]] || {
  printf 'Angular dependencies are missing. Run: npm install\n' >&2
  exit 1
}

printf 'Starting backend API on port 3100...\n'
npm --prefix "$ROOT_DIR/backend" run dev &
BACKEND_PID=$!

printf 'Starting Angular on http://localhost:%s...\n' "${FRONTEND_PORT:-3333}"
npm --prefix "$ROOT_DIR" start -- --host 0.0.0.0 --port "${FRONTEND_PORT:-3333}"