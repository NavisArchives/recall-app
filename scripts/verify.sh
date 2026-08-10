#!/usr/bin/env bash
#
# The release gate, as one command.
#
# There is no hosted CI (the tree deliberately has no remote), so this is the
# gate: run it before any release, and a release is only a release if every
# section passes. Each check is something a scanner or an audit has already
# caught this project missing once — the list is scar tissue, not ceremony.
#
#   ./scripts/verify.sh
#
# The staging integration suite is not here because it needs credentials and
# a scratch project; run it deliberately when the database contract changed:
#
#   STAGING_SUPABASE_URL=... STAGING_SUPABASE_SERVICE_ROLE_KEY=... \
#   STAGING_PROJECT_REF=... npm --prefix backend run test:staging

set -euo pipefail
cd "$(dirname "$0")/.."

step() { printf '\n\033[1m── %s\033[0m\n' "$1"; }

step "backend: typecheck"
npm --prefix backend run typecheck

step "backend: tests"
npm --prefix backend test

step "backend: dependency audit (high+)"
npm --prefix backend audit --audit-level=high

step "frontend: typecheck"
npm --prefix frontend run typecheck

step "frontend: tests"
npm --prefix frontend test

step "frontend: build"
npm --prefix frontend run build

step "frontend: dependency audit (high+)"
npm --prefix frontend audit --audit-level=high

step "secrets: nothing sensitive staged"
# .env files are gitignored; this catches the day one is forced through, and
# obvious key material in anything about to ship.
if git ls-files | grep -E '(^|/)\.env(\..*)?$' | grep -v '\.example$'; then
  echo "ERROR: an .env file is tracked by git." >&2
  exit 1
fi
if git grep -nE 'sb_secret_|service_role_key|-----BEGIN (RSA |EC )?PRIVATE KEY-----' -- \
  ':!*.md' ':!scripts/verify.sh' ':!backend/src/__tests__/*' ; then
  echo "ERROR: something above looks like a committed secret." >&2
  exit 1
fi
echo "clean"

printf '\n\033[1mAll gates passed.\033[0m\n'
