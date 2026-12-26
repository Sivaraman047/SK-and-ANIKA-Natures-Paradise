#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$(cd -- "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="${ENV_FILE:-$BACKEND_DIR/.env}"
BASE_URL="${BASE_URL:-}"
LOGIN_USER="${LOGIN_USER:-Siva}"
LOGIN_PASSWORD="${LOGIN_PASSWORD:-Siva@123}"

fail() {
  printf 'ERROR: %s\n' "$1" >&2
  exit 1
}

get_env_value() {
  local key="$1"
  [[ -f "$ENV_FILE" ]] || return 0
  sed -n -E "s/^[[:space:]]*${key}[[:space:]]*=[[:space:]]*([^#]*).*$/\1/p" "$ENV_FILE" | head -n 1 | sed -e 's/[[:space:]]+$//' -e 's/^['\''"]//' -e 's/['\''"]$//'
}

check_command() {
  command -v "$1" >/dev/null 2>&1 || fail "Required command '$1' is not installed"
}

check_command curl
check_command sed

[[ -f "$ENV_FILE" ]] || fail "Missing $ENV_FILE. Copy .env.example to .env and configure it first."

jwt_secret="$(get_env_value JWT_SECRET)"
oracle_user="$(get_env_value ORACLE_USER)"
oracle_password="$(get_env_value ORACLE_PASSWORD)"
oracle_connect_string="$(get_env_value ORACLE_CONNECT_STRING)"
configured_port="$(get_env_value PORT)"

[[ -n "$jwt_secret" ]] || fail 'JWT_SECRET is missing from .env'
(( ${#jwt_secret} >= 32 )) || fail 'JWT_SECRET must contain at least 32 characters'
[[ "$jwt_secret" != 'replace-with-at-least-32-random-characters' ]] || fail 'JWT_SECRET still has the .env.example placeholder value'
[[ -n "$oracle_user" && -n "$oracle_password" && -n "$oracle_connect_string" ]] || fail 'ORACLE_USER, ORACLE_PASSWORD, and ORACLE_CONNECT_STRING must all be configured'
[[ "$oracle_password" != 'replace-me' ]] || fail 'ORACLE_PASSWORD still has the .env.example placeholder value'

BASE_URL="${BASE_URL:-http://localhost:${PORT:-${configured_port:-3100}}}"
BASE_URL="${BASE_URL%/}"

printf 'Checking API at %s\n' "$BASE_URL"

api_body="$(mktemp)"
health_body="$(mktemp)"
login_body="$(mktemp)"
trap 'rm -f "$api_body" "$health_body" "$login_body"' EXIT

api_status="$(curl --silent --show-error --output "$api_body" --write-out '%{http_code}' "$BASE_URL/api")" || fail "Cannot reach $BASE_URL. Start the backend with: npm --prefix '$BACKEND_DIR' run dev"
printf 'GET /api: %s\n' "$api_status"
[[ "$api_status" == '200' ]] || { sed -n '1,8p' "$api_body"; fail 'Backend metadata endpoint is not healthy'; }

health_status="$(curl --silent --show-error --output "$health_body" --write-out '%{http_code}' "$BASE_URL/api/health")" || true
printf 'GET /api/health: %s\n' "$health_status"
if [[ "$health_status" != '200' ]]; then
  printf 'Health response:\n'
  sed -n '1,12p' "$health_body"
  printf 'Oracle may be unavailable; built-in login should still be tested below.\n'
fi

login_status="$(curl --silent --show-error --output "$login_body" --write-out '%{http_code}' \
  --header 'Content-Type: application/json' \
  --data "{\"username\":\"$LOGIN_USER\",\"password\":\"$LOGIN_PASSWORD\"}" \
  "$BASE_URL/api/auth/login")" || fail 'Login request could not be sent'

printf 'POST /api/auth/login as %s: %s\n' "$LOGIN_USER" "$login_status"
if [[ "$login_status" != '200' ]]; then
  printf 'Login response:\n'
  sed -n '1,20p' "$login_body"
  case "$login_status" in
    500) printf 'Likely causes: invalid JWT_SECRET, backend runtime error, or a database failure for a non-built-in user. Check the backend terminal output and .env.\n' ;;
    401) printf 'The API is working; credentials were rejected.\n' ;;
    400) printf 'The API is working; request validation rejected the payload.\n' ;;
  esac
  exit 1
fi

printf 'Login succeeded. The 500 is likely caused by the frontend proxy or by different credentials than this check.\n'