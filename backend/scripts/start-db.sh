#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$(cd -- "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="${ENV_FILE:-$BACKEND_DIR/.env}"

fail() {
  printf 'ERROR: %s\n' "$1" >&2
  exit 1
}

[[ -f "$ENV_FILE" ]] || fail "Missing $ENV_FILE. Copy .env.example to .env and configure the Oracle values."
[[ -d "$BACKEND_DIR/node_modules" ]] || fail "Backend dependencies are missing. Run: npm --prefix '$BACKEND_DIR' install"

printf 'Testing Oracle connection using %s...\n' "$ENV_FILE"

cd "$BACKEND_DIR"
ENV_FILE="$ENV_FILE" npm exec -- tsx -e '
  import "dotenv/config";
  import oracledb from "oracledb";

  (async () => {
    const required = ["ORACLE_USER", "ORACLE_PASSWORD", "ORACLE_CONNECT_STRING"];
    for (const key of required) {
      if (!process.env[key]) throw new Error(`${key} is missing from .env`);
    }

    const pool = await oracledb.createPool({
      user: process.env.ORACLE_USER,
      password: process.env.ORACLE_PASSWORD,
      connectString: process.env.ORACLE_CONNECT_STRING,
      poolMin: 1,
      poolMax: 1,
      poolIncrement: 1
    });

    const connection = await pool.getConnection();
    await connection.execute("SELECT 1 FROM dual");
    await connection.close();
    await pool.close();
    console.log("Oracle connection succeeded");
  })().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
' || fail 'Oracle connection failed. Check .env and confirm the Oracle listener is reachable.'