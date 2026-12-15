# AGENTS.md

Local-only event/volunteer coordination demo app (fictional data only). No web
framework: Python stdlib `http.server` + Jinja2 templates + SQLite. README is
Traditional Chinese; app UI is English.

## Commands

Python >= 3.14 required; uv manages dependencies (`uv.lock`, `.venv`).
Deps: jinja2, argon2-cffi, pillow, pypdf.

    uv run start_demo.py           # demo server on 127.0.0.1:8000 (random port if busy)
    uv run python -m tests                                   # unit + integration + system(HTTP); writes test-results/report.md
    uv run python -m tests unit                              # single level: unit|integration|system
    uv run --group test python -m tests system-browser       # Playwright layout suite; needs `test` dep group
    uv run --group test python -m tests acceptance           # Playwright journeys; needs `test` dep group
    uv run --group test python -m tests all                 # all five suites
    uv run python -m tests unit.test_event_rules             # single module, console only (no report write)

- Run everything from the repo root: flat app imports (`from server import ...`) rely on
  the root being importable; the `tests/` package anchors file reads/writes
  (`schema.sql`, `static/`, `test-results/`) to its own `REPO_ROOT`, defined once in
  `tests/__init__.py`.
- The four-level `tests/` package: `unit/` (pure logic, <1s), `integration/` (real
  SQLite + real HTTP per subsystem), `system/` (whole-app posture/concurrency/golden
  path + Chromium layout), `acceptance/` (README-traced Playwright journeys). Shared
  client/fixtures/harness live in `tests/support/`; suite registry is the static
  `SUITES` dict in `tests/support/harness.py` (register new modules there).
- All suites build throwaway temp SQLite DBs (process-cached seeded baseline, copied
  per test/class) and never touch `instance/`.
- Every official whole-level run rewrites only its `<!-- suite:X -->` block in
  `test-results/report.md` (other suites keep their last-run state). Module-targeted
  and native `python -m unittest` runs never touch the report.
- Browser suites without the `test` dependency group print a remediation hint and
  exit 2 (environment error, distinct from test failure's 1).
- No lint config files exist. djlint is a uv dev-group dep (`uv run --group dev djlint
  templates --check`); templates do not currently pass it without flags. ruff is a
  uv `test` dep group entry.

## Architecture

- Entry: `start_demo.py` -> `server.build_server()` -> `Handler(WorkflowsMixin,
  ContractorReviewMixin, CoreHandler)` (server.py:303). Routing is hand-rolled:
  `CoreHandler.get()/post()` regex-match `self.path_only`. Contractor review endpoints
  live in the `contractor_review.py` mixin; evidence submission/download in
  `evidence_routes.py`; workflow/event-detail pages in the `workflows.py` mixin;
  event image upload/serve in `event_media.py`; visibility/status rules in
  `event_rules.py`.
- Migrations: `database.initialise()` executes `schema.sql`, then idempotent
  `ALTER TABLE` column adds (events database.py:45, contractor_evidence :55,
  users :59). New columns must go in both places.
- Audit trail: `database.log()` inserts into `audit`; triggers in `schema.sql` keep it
  append-only.
- Static files are a hardcoded whitelist (server.py:45). Adding a static asset
  requires editing that dict.
- `security.py`: Argon2id hashing; session tokens stored as SHA-256 digests.

## Gotchas

- `instance/eventcrew.sqlite3` persists across restarts; restarting never resets
  accounts. Do not delete the DB to recover credentials (README warns against this).
  Demo credentials live in `instance/DEMO-ACCOUNTS.txt` (written on first seed only).
- Login rate limit: 8 attempts / 15 min per IP and per account. Repeated manual
  logins will lock you out mid-testing.
- Host header must be exactly `127.0.0.1:<port>` or `localhost:<port>`; anything
  else gets 400. Affects manual curl testing.
- Every POST needs a CSRF token scraped from the prior GET's form; cross-origin
  `Origin` headers are rejected.
- Uploads: max 5 MiB, PDF/PNG/JPEG only, extension must match MIME; images
  re-validated with Pillow (<=10M pixels), PDFs parsed with pypdf (1-30 pages, no
  encryption). Stored with random names + SHA-256 under `instance/private/evidence/`;
  integrity failure yields 409. Event images go to `instance/private/event-media/`.
- TLS only when `EC_TLS_CERT` + `EC_TLS_KEY` env vars are set; otherwise plain HTTP.
- Code style is dense and comment-free, and differs by file (server.py/tests*.py:
  single quotes, minimal spacing; contractor_review.py/evidence_routes.py: PEP8-ish
  double quotes). Match the style of the file you are editing.
- `TEST-RESULTS.json` is a committed snapshot of a past delivery run, not live
  state. `examples/organisation.png`, referenced by the README manual test script,
  does not exist in the repo. `MANIFEST-SHA256.json` lists `CHANGELOG-zh.md`,
  `CHANGES.patch` and `UPGRADE-zh.md` which are absent from the repo.
