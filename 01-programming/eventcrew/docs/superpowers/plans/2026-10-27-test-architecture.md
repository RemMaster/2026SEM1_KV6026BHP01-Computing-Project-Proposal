# Test Architecture Engineering Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the five flat test scripts into a four-level `tests/` package (unit / integration / system / acceptance) with a single custom runner that writes one unified Markdown report, migrating all 170 legacy traceability items with unchanged assertion semantics.

**Architecture:** A `tests/` package owns all test code. `tests/support/` holds the HTTP `Client`, process-cached seeded-DB fixtures, and two server base classes (`IsolatedServerTestCase` per-method, `ScenarioServerTestCase` per-class ordered). `tests/__main__.py` is the only official runner; it writes `test-results/report.md` in anchor-delimited sections per suite. Old flat files stay green during migration via transitional re-exports in `tests/__init__.py`, then are deleted.

**Tech Stack:** Python 3.14 stdlib `unittest`, `http.server` via `server.build_server`, SQLite, Jinja2, Pillow, pypdf; Playwright (uv `test` dep group) for browser/acceptance suites; uv as runner.

**Spec:** `docs/superpowers/specs/2026-10-27-test-architecture-design.md` (this plan argues from the spec; the §10 traceability tables are normative for what migrates where)

## Global Constraints

- Style for every new file: single quotes, 4-space indent, no inline comments, one-line module docstring (spec §14).
- `PASSWORD = 'Test-only!Password492'` — value copied verbatim, never changed.
- App code (`server.py`, `database.py`, `workflows.py`, `event_media.py`, `event_rules.py`, `evidence_routes.py`, `contractor_review.py`, `uploads.py`, `security.py`, `schema.sql`, `templates/`, `static/`) is NEVER modified. Verification §12.8 of spec: no app diff.
- `REPO_ROOT` is defined ONLY in `tests/__init__.py`. All file reads/writes anchor to it — no CWD-relative paths (spec §4).
- Five suites, exact names: `unit`, `integration`, `system`, `system-browser`, `acceptance` (spec §7).
- Exit codes: 0 pass, 1 any test failure, 2 environment error (missing Playwright) with the exact message:
  ```
  Browser suites require the test dependency group.
  Run: uv run --group test python -m tests all
  ```
- Report only written by whole-suite official runs (`<level>`, `all`, no-arg). Module-targeted and native `unittest` runs never touch report (spec §7).
- Run everything from repo root (`uv run`).
- `TEST-RESULTS.json` stays untouched; `test-results/` is gitignored.
- Legacy check assertion semantics must not change — migration is mechanical transformation (recipe below), not re-design.

## Legacy Migration Recipe (applies to Tasks 9–16)

Source code of every legacy check stays in the repo until Task 17 (old files are deleted last). Locate a check by its unique name via grep, e.g. `grep -n "concurrent_last_slot_acceptance" tests.py`.

Transform `tests.py` / `tests_evidence.py` style:

```
check('name', lambda: equal(A, B))      →  def test_name(self): self.assertEqual(A, B)
check('name', lambda: true(X))         →  def test_name(self): self.assertTrue(X)
check('name', lambda: CODE) (bare)     →  def test_name(self): CODE
check('name', fn_def) (local function) →  def test_name(self): <inline fn_def body>
compound check (tuple lambda)           →  one method, asserts in original order
check('name', lambda: X == Y)          →  self.assertEqual(X, Y)      [tests_evidence style]
```

Transform `tests_new_features.py` style: `assert X` → `self.assertTrue(X)` or a precise `assertEqual` — grouped into named scenario methods (mapping given in the task).

Transform `tests_workflows.py` style: methods are already unittest — copy the method body verbatim into the new module, re-parent the class onto the new base class, replace `BaseClient` subclassing with direct `Client` use, and port helpers (`upload`, `application`, `multipart`, `image_bytes`) to the shared support module or the module-level helper defined in the task.

Transform `tests_browser.py` style: each `record('name', fn)` → ordered `def test_NN_name(self)` method with fn's body; `check(X)` → `self.assertTrue(X)`; DB asserts replaced per spec §6.4 UI-equivalent table (navigate + assert, never just delete).

Scenario classes: methods MUST be named `test_01_…` onward — unittest runs alphabetically, numbering is the ordering mechanism (spec §5.3).

Independent classes use `IsolatedServerTestCase`; scenario classes use `ScenarioServerTestCase` (spec §6.2, §10 "(順序)" markers).

---

## Task 1: tests package skeleton + shared Client

**Files:**
- Create: `tests/__init__.py`
- Create: `tests/unit/__init__.py`, `tests/integration/__init__.py`, `tests/system/__init__.py`, `tests/acceptance/__init__.py`, `tests/support/__init__.py` (all empty)
- Create: `tests/support/client.py`

**Interfaces:**
- Produces: `REPO_ROOT: Path` (tests/__init__.py), `Client` (attrs `port/cookie/csrf/last_headers/body`; methods `request(method, path, data=None, extra=None)->(code,body)`, `get(path)`, `post(path, data=None, **kwargs)`, `raw(method, path, body=None, headers=None)->(code,bytes)`, `login(email)`), `PASSWORD: str`

- [ ] **Step 1: Write `tests/__init__.py`**

```python
"""Test package: REPO_ROOT anchor and legacy import compatibility."""
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from tests.client import Client, PASSWORD
```

(The last line is a transitional re-export: old flat files do `from tests import Client, PASSWORD`; once `tests/` exists, the package shadows root `tests.py`, so these imports must resolve to the package. Removed in Task 17.)

- [ ] **Step 2: Write `tests/support/client.py`**

```python
"""Shared HTTP client with cookie, CSRF, login, and raw-request support."""
import http.client
import re
from urllib.parse import urlencode

PASSWORD = 'Test-only!Password492'


class Client:
    def __init__(self, port):
        self.port = port
        self.cookie = ''
        self.csrf = ''
        self.last_headers = {}
        self.body = ''

    def request(self, method, path, data=None, extra=None):
        headers = {'Cookie': self.cookie}
        if data is not None:
            headers['Content-Type'] = 'application/x-www-form-urlencoded'
            data = urlencode(data)
        if extra:
            headers.update(extra)
        connection = http.client.HTTPConnection('127.0.0.1', self.port, timeout=20)
        connection.request(method, path, body=data, headers=headers)
        response = connection.getresponse()
        body = response.read().decode('utf8')
        headers = dict(response.getheaders())
        code = response.status
        connection.close()
        self.last_headers = headers
        self.body = body
        if 'Set-Cookie' in headers:
            self.cookie = headers['Set-Cookie'].split(';')[0]
        match = re.search('name="csrf" value="([^"]+)"', body)
        if match:
            self.csrf = match[1]
        return (code, body)

    def get(self, path):
        return self.request('GET', path)

    def post(self, path, data=None, **kwargs):
        payload = {'csrf': self.csrf}
        if data:
            payload.update(data)
        payload.update(kwargs)
        return self.request('POST', path, payload)

    def raw(self, method, path, body=None, headers=None):
        connection = http.client.HTTPConnection('127.0.0.1', self.port, timeout=20)
        connection.request(method, path, body, {'Cookie': self.cookie, **(headers or {})})
        response = connection.getresponse()
        result = (response.status, response.read())
        connection.close()
        return result

    def login(self, email):
        self.get('/login')
        code, _ = self.post('/login', email=email, password=PASSWORD)
        if code != 303:
            raise AssertionError(('login', email, code, self.body))
        code, _ = self.get('/dashboard')
        if code != 200:
            raise AssertionError(('dashboard', code, self.body))
```

Compatibility notes (verified against old files): old `tests.py` uses `post(path, **data)` — kwargs path ✓; old `tests_workflows.py` subclass calls `super().post(path, **(data or {}), **kwargs)` and defines its own `raw()` — both still work unchanged ✓.

- [ ] **Step 3: Verify old files still import and new package resolves**

Run: `uv run python -c "import tests; from tests import Client, PASSWORD; import tests_workflows, tests_evidence, tests_new_features; print('ok', tests.REPO_ROOT.name)"`
Expected: `ok Eventcrew_v2`

- [ ] **Step 4: Verify old core suite still passes**

Run: `uv run tests.py` → Expected: `"passed": 59, "failed": 0` and exit code 0.

- [ ] **Step 5: Commit**

```bash
git add tests/
git commit -m "add tests package with shared http client"
```

---

## Task 2: Shared fixtures

**Files:**
- Create: `tests/support/fixtures.py`

**Interfaces:**
- Consumes: `tests.REPO_ROOT`, `tests.client.PASSWORD`
- Produces: `baseline() -> Path` (seeded DB, process-cached, atexit-cleaned), `fresh_db(dest: Path) -> Path` (copy of baseline at dest), `image_bytes() -> bytes` (32×24 PNG), `pdf_bytes(pages=1) -> bytes`, `multipart(fields: dict, files: list[tuple]) -> (bytes, str)` where files are `(field, filename, mime, data)`

- [ ] **Step 1: Write `tests/support/fixtures.py`**

```python
"""Seeded baseline cache and in-memory upload fixtures."""
import atexit
import io
import secrets
import shutil
import tempfile
from pathlib import Path

from PIL import Image
from pypdf import PdfWriter

from database import initialise
from tests.client import PASSWORD

_BASELINE = None
_TEMP = None


def baseline():
    global _BASELINE, _TEMP
    if _BASELINE is None:
        _TEMP = tempfile.TemporaryDirectory()
        _BASELINE = Path(_TEMP.name) / 'baseline.sqlite3'
        initialise(_BASELINE, seed=True, test_password=PASSWORD)
        atexit.register(_TEMP.cleanup)
    return _BASELINE


def fresh_db(dest):
    dest = Path(dest)
    shutil.copy2(baseline(), dest)
    return dest


def image_bytes():
    stream = io.BytesIO()
    Image.new('RGB', (32, 24), '#226655').save(stream, 'PNG')
    return stream.getvalue()


def pdf_bytes(pages=1):
    writer = PdfWriter()
    for _ in range(pages):
        writer.add_blank_page(width=300, height=300)
    stream = io.BytesIO()
    writer.write(stream)
    return stream.getvalue()


def multipart(fields, files):
    boundary = 'EventcrewTest' + secrets.token_hex(12)
    chunks = []
    for key, value in fields.items():
        chunks.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{key}"\r\n\r\n{value}\r\n'.encode())
    for key, name, mime, data in files:
        chunks.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{key}"; filename="{name}"\r\nContent-Type: {mime}\r\n\r\n'.encode())
        chunks.append(data)
        chunks.append(b'\r\n')
    chunks.append(f'--{boundary}--\r\n'.encode())
    return b''.join(chunks), 'multipart/form-data; boundary=' + boundary
```

- [ ] **Step 2: Verify baseline caching, copy isolation, and fixtures**

Run:
```bash
uv run python -c "
import sys
from pathlib import Path
import tempfile
from tests.fixtures import baseline, fresh_db, image_bytes, pdf_bytes, multipart
first, second = baseline(), baseline()
assert first == second
assert image_bytes().startswith(b'\x89PNG')
assert pdf_bytes(3) != pdf_bytes()
body, ctype = multipart({'a': '1'}, [('f', 'x.png', 'image/png', b'xy')])
assert b'name="a"' in body and 'boundary=' in ctype
with tempfile.TemporaryDirectory() as t:
    copy = fresh_db(Path(t) / 'c.sqlite3')
    assert copy.exists() and copy.stat().st_size > 0
print('fixtures ok')
"
```
Expected: `fixtures ok`

- [ ] **Step 3: Commit**

```bash
git add tests/support/fixtures.py
git commit -m "add shared test fixtures"
```

---

## Task 3: Server harness base classes

**Files:**
- Create: `tests/support/harness.py`

**Interfaces:**
- Consumes: `tests.fixtures.fresh_db`, `database.connect`, `server.build_server`
- Produces: `IsolatedServerTestCase` (per test method: `self.path` DB copy, `self.db` connection, `self.server`, `self.thread`; test run on random port via `self.server.server_port`), `ScenarioServerTestCase` (same attributes, class-level, `cls.*`)

- [ ] **Step 1: Write `tests/support/harness.py` (base classes only; report writer comes in Task 4)**

```python
"""Server fixtures, report writer, and the official suite runner."""
import re
import tempfile
import threading
import unittest
from datetime import datetime, timezone
from pathlib import Path

from database import connect
from server import build_server
from tests import REPO_ROOT
from tests.fixtures import fresh_db


class IsolatedServerTestCase(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.path = Path(self.tmp.name) / 'test.sqlite3'
        fresh_db(self.path)
        self.db = connect(self.path)
        self.server = build_server(self.path)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=3)
        self.db.close()
        self.tmp.cleanup()


class ScenarioServerTestCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.path = Path(cls.tmp.name) / 'scenario.sqlite3'
        fresh_db(cls.path)
        cls.db = connect(cls.path)
        cls.server = build_server(cls.path)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=3)
        cls.db.close()
        cls.tmp.cleanup()
```

- [ ] **Step 2: Commit**

```bash
git add tests/support/harness.py
git commit -m "add server test harness base classes"
```

(Verification happens in Task 4's smoke test — no test module exists yet to exercise these classes.)

---

## Task 4: Report writer + official runner + smoke round-trip

**Files:**
- Modify: `tests/support/harness.py` (append report writer, runner, registry)
- Create: `tests/__main__.py`
- Throwaway (never committed): `tests/unit/test_smoke.py`

**Interfaces:**
- Produces: `SUITES: dict[str, list[str]]` (suite name → dotted module names; starts empty, extended by Tasks 5–16), `REPORT: Path` (`REPO_ROOT/'test-results'/'report.md'`), `run_suite(suite, modules, write=True) -> int`, `write_report(suite, entries)`, `playwright_ready() -> bool`
- `tests/__main__.py` CLI: no arg / `http` → unit+integration+system; `<level>` → one suite; `all` → all five; `<level>.<module>` → console-only; returns 0/1/2 per Global Constraints

- [ ] **Step 1: Append report writer and runner to `tests/support/harness.py`**

```python
REPORT = REPO_ROOT / 'test-results' / 'report.md'
SUITES = {}
SUITES_ORDER = ['unit', 'integration', 'system', 'system-browser', 'acceptance']


def now_utc():
    return datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')


class CollectingResult(unittest.TextTestResult):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.entries = []

    def addSuccess(self, test):
        super().addSuccess(test)
        self.entries.append({'id': test.id(), 'status': 'passed'})

    def addFailure(self, test, err):
        super().addFailure(test, err)
        self.entries.append({'id': test.id(), 'status': 'failed', 'trace': self._exc_info_to_string(err, test)})

    def addError(self, test, err):
        super().addError(test, err)
        self.entries.append({'id': test.id(), 'status': 'error', 'trace': self._exc_info_to_string(err, test)})

    def addSkip(self, test, reason):
        super().addSkip(test, reason)
        self.entries.append({'id': test.id(), 'status': 'skipped'})

    def addSubTest(self, test, subtest, err):
        super().addSubTest(test, subtest, err)
        if err is not None:
            self.entries.append({'id': subtest.id(), 'status': 'failed', 'trace': self._exc_info_to_string(err, subtest)})


def _empty_report():
    rows = ''.join(f'| {name} | {len(SUITES.get(name, []))} | — | — | — | — | — | never |\n' for name in SUITES_ORDER)
    sections = ''.join(f'<!-- suite:{name} -->\n## {name}\nRun: never\n<!-- /suite:{name} -->\n\n' for name in SUITES_ORDER)
    return ('# Test Report\n\n| Level | Modules | Executed | Passed | Failed | Errors | Skipped | Last run (UTC) |\n'
            '|-------|---------|----------|--------|--------|--------|---------|----------------|\n'
            + rows + '\n' + sections)


def _suite_section(suite, entries):
    passed = sum(e['status'] == 'passed' for e in entries)
    failed = sum(e['status'] == 'failed' for e in entries)
    errors = sum(e['status'] == 'error' for e in entries)
    skipped = sum(e['status'] == 'skipped' for e in entries)
    lines = [f'<!-- suite:{suite} -->', f'## {suite}',
             f'Run: {now_utc()} · {passed}/{len(entries)} passed ({failed} failed, {errors} errors, {skipped} skipped)']
    modules = {}
    for entry in entries:
        modules.setdefault(entry['id'].split('.')[2], []).append(entry)
    for module in SUITES[suite]:
        rows = modules.get(module, [])
        ok = sum(e['status'] == 'passed' for e in rows)
        lines.append(f'### {module} — {ok}/{len(rows)}')
        lines.append('<details><summary>Passed tests</summary>')
        lines.extend('' for _ in ())
        lines.append('')
        lines.extend(f'- {entry["id"].split(".", 3)[3]}' for entry in rows if entry['status'] == 'passed')
        lines.append('</details>')
    lines.append('### Failures')
    bad = [entry for entry in entries if entry['status'] in ('failed', 'error')]
    if not bad:
        lines.append('(none)')
    for entry in bad:
        lines.append(f'- `{entry["id"]}`')
        lines.append('')
        lines.append('```')
        lines.append(entry.get('trace', '').strip())
        lines.append('```')
    lines.append(f'<!-- /suite:{suite} -->')
    return '\n'.join(lines) + '\n'


def write_report(suite, entries):
    REPORT.parent.mkdir(exist_ok=True)
    section = _suite_section(suite, entries)
    summary = (f'| {suite} | {len(SUITES[suite])} | {len(entries)} | '
               f'{sum(e["status"] == "passed" for e in entries)} | '
               f'{sum(e["status"] == "failed" for e in entries)} | '
               f'{sum(e["status"] == "error" for e in entries)} | '
               f'{sum(e["status"] == "skipped" for e in entries)} | {now_utc()} |')
    if REPORT.exists():
        text = REPORT.read_text(encoding='utf8')
        block = re.compile(f'<!-- suite:{re.escape(suite)} -->.*?<!-- /suite:{re.escape(suite)} -->', re.S)
        row = re.compile(rf'\| {re.escape(suite)} \| [^\n]*')
        text = block.sub(section.replace('\\', '\\\\'), text)
        text = row.sub(summary.replace('\\', '\\\\'), text)
    else:
        text = _empty_report()
        for name in SUITES_ORDER:
            if name == suite:
                block = re.compile(f'<!-- suite:{name} -->.*?<!-- /suite:{name} -->', re.S)
                row = re.compile(rf'\| {name} \| [^\n]*')
                text = block.sub(section.replace('\\', '\\\\'), text)
                text = row.sub(summary.replace('\\', '\\\\'), text)
    REPORT.write_text(text, encoding='utf8')


def run_suite(suite, modules, write=True):
    loader = unittest.TestLoader()
    combined = unittest.TestSuite()
    try:
        for module in modules:
            combined.addTests(loader.loadTestsFromName(module))
    except ImportError:
        print('Browser suites require the test dependency group.')
        print('Run: uv run --group test python -m tests all')
        return 2
    runner = unittest.TextTestRunner(verbosity=2, resultclass=CollectingResult)
    result = runner.run(combined)
    if write and suite is not None:
        write_report(suite, result.entries)
    return 0 if result.wasSuccessful() else 1


def playwright_ready():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        return False
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--no-sandbox'])
        browser.close()
    return True


BROWSER_SUITES = {'system-browser', 'acceptance'}


def env_error():
    print('Browser suites require the test dependency group.')
    print('Run: uv run --group test python -m tests all')
    return 2
```

- [ ] **Step 2: Write `tests/__main__.py`**

```python
"""Official runner: python -m tests [<level>|all|<level>.<module>]."""
import sys

from tests.harness import BROWSER_SUITES, SUITES, env_error, playwright_ready, run_suite


def main(argv):
    target = argv[1] if len(argv) > 1 else 'http'
    if '.' in target:
        return run_suite(None, ['tests.' + target], write=False)
    suites = list(SUITES) if target == 'all' else (
        ['unit', 'integration', 'system'] if target == 'http' else [target])
    if target not in SUITES and target not in ('http', 'all'):
        print(f'unknown target: {target}')
        return 2
    if any(name in BROWSER_SUITES for name in suites) and not playwright_ready():
        return env_error()
    code = 0
    for suite in suites:
        if suite in BROWSER_SUITES and not playwright_ready():
            return env_error()
        code = max(code, run_suite(suite, SUITES[suite]))
    return code


if __name__ == '__main__':
    raise SystemExit(main(sys.argv))
```

- [ ] **Step 3: Smoke test the whole pipeline (throwaway, not committed)**

Write `tests/unit/test_smoke.py`:

```python
"""Smoke check for the harness pipeline; deleted after verification."""
from tests.client import Client
from tests.harness import IsolatedServerTestCase, SUITES


class Smoke(IsolatedServerTestCase):
    def test_home(self):
        guest = Client(self.server.server_port)
        self.assertEqual(guest.get('/')[0], 200)


SUITES.setdefault('unit', []).append('tests.unit.test_smoke')
```

Run: `uv run python -m tests unit`
Expected: `OK` (1 test), exit 0, and `test-results/report.md` created with a `unit` section showing `1/1`.

Run again: `uv run python -m tests unit` → report unit section rewritten (timestamp updates, other sections untouched — diff to confirm only unit block changed).

Run: `uv run python -m tests unit.test_smoke` → console-only run; confirm `git status` shows no report change is impossible to check here, instead confirm the run output appears and exit 0.

Run: `uv run python -m tests acceptance` → Expected: exact env-error message, exit code 2.

- [ ] **Step 4: Remove smoke file and commit**

```bash
rm tests/unit/test_smoke.py
git add tests/support/harness.py tests/__main__.py
git commit -m "add unified runner and markdown report writer"
```

---

## Task 5: unit/test_event_rules.py

**Files:**
- Create: `tests/unit/test_event_rules.py`
- Modify: `tests/support/harness.py` (`SUITES['unit']` registration)

**Interfaces:**
- Consumes: `event_rules.release_at(event)`, `is_public(event, owner, now=None)`, `display_status(event, owner, now=None)`; event dicts carry `status/publish_at/details_at`, owner dicts carry `status/review`

- [ ] **Step 1: Write the test module**

```python
"""Truth-table coverage for the shared release rules."""
from event_rules import display_status, is_public, release_at

PUBLISHED = {'status': 'published', 'publish_at': 0, 'details_at': 0}
OWNER_OK = {'status': 'active', 'review': 'approved'}


class ReleaseAt(unittest.TestCase):
    def test_max_of_publish_and_details(self):
        self.assertEqual(release_at({'publish_at': 5, 'details_at': 9}), 9)
        self.assertEqual(release_at({'publish_at': 9, 'details_at': 5}), 9)

    def test_none_falls_back_to_zero_semantics(self):
        self.assertEqual(release_at({'publish_at': None, 'details_at': None}), 0)
        self.assertEqual(release_at({'publish_at': None, 'details_at': 7}), 7)
        self.assertEqual(release_at({'publish_at': 7, 'details_at': None}), 7)
        self.assertEqual(release_at({'publish_at': 0, 'details_at': 0}), 0)


class IsPublic(unittest.TestCase):
    def test_true_when_published_active_approved_and_released(self):
        self.assertTrue(is_public(PUBLISHED, OWNER_OK, now=100))

    def test_false_for_each_violation(self):
        self.assertFalse(is_public(None, OWNER_OK, now=100))
        self.assertFalse(is_public(PUBLISHED, None, now=100))
        self.assertFalse(is_public({'status': 'draft', 'publish_at': 0, 'details_at': 0}, OWNER_OK, now=100))
        self.assertFalse(is_public(PUBLISHED, {'status': 'banned', 'review': 'approved'}, now=100))
        self.assertFalse(is_public(PUBLISHED, {'status': 'active', 'review': 'pending'}, now=100))

    def test_false_before_release_window(self):
        self.assertFalse(is_public({'status': 'published', 'publish_at': 200, 'details_at': 300}, OWNER_OK, now=100))
        self.assertTrue(is_public({'status': 'published', 'publish_at': 200, 'details_at': 300}, OWNER_OK, now=300))

    def test_display_status_rules(self):
        draft = {'status': 'draft', 'publish_at': 0, 'details_at': 0}
        self.assertEqual(display_status(draft, OWNER_OK, now=100), 'draft')
        self.assertEqual(display_status(PUBLISHED, {'status': 'banned', 'review': 'approved'}, now=100), 'unavailable')
        self.assertEqual(display_status(PUBLISHED, {'status': 'active', 'review': 'pending'}, now=100), 'unavailable')
        self.assertEqual(display_status({'status': 'published', 'publish_at': 200, 'details_at': 0}, OWNER_OK, now=100), 'scheduled')
        self.assertEqual(display_status({'status': 'published', 'publish_at': 200, 'details_at': 0}, OWNER_OK, now=300), 'published')
```

Add the missing import at top: `import unittest` (first line before `from event_rules import ...`).

- [ ] **Step 2: Register in SUITES**

In `tests/support/harness.py`, add after `SUITES = {}`:

```python
SUITES['unit'] = ['tests.unit.test_event_rules']
```

(Task 4's smoke registration was throwaway; SUITES starts with this real list. Each later task appends.)

- [ ] **Step 3: Run and verify**

Run: `uv run python -m tests unit.test_event_rules` → Expected: 6 tests OK.
Run: `uv run python -m tests unit` → Expected: OK; report.md unit section shows 6 tests.

- [ ] **Step 4: Commit**

```bash
git add tests/unit/test_event_rules.py tests/support/harness.py
git commit -m "add unit tests for event rules"
```

---

## Task 6: unit/test_security.py

**Files:**
- Create: `tests/unit/test_security.py`
- Modify: `tests/support/harness.py` (append to `SUITES['unit']`)

- [ ] **Step 1: Write the test module**

```python
"""Boundary coverage for password, email, digest, and argon2 helpers."""
import hashlib

from security import HASHER, digest, valid_email, valid_password, verify

STRONG = 'Abcdef123456!'


class Digest(unittest.TestCase):
    def test_matches_sha256_hex(self):
        self.assertEqual(digest('abc'), hashlib.sha256(b'abc').hexdigest())

    def test_deterministic_and_diverging(self):
        self.assertEqual(digest('x'), digest('x'))
        self.assertNotEqual(digest('x'), digest('y'))


class ValidPassword(unittest.TestCase):
    def test_accepts_12_char_mixed(self):
        self.assertTrue(valid_password(STRONG))

    def test_rejects_short(self):
        self.assertFalse(valid_password('Ab1!'))

    def test_rejects_missing_class(self):
        self.assertFalse(valid_password('abcdef123456!'))
        self.assertFalse(valid_password('ABCDEF123456!'))
        self.assertFalse(valid_password('Abcdefghijk!'))
        self.assertFalse(valid_password('Abcdef123456'))

    def test_rejects_whitespace_symbol_and_overlong(self):
        self.assertFalse(valid_password('Abcdef12345\t'))
        self.assertFalse(valid_password('Abcdef123456!' * 11))

    def test_accepts_128_char(self):
        self.assertTrue(valid_password(('Ab1!' * 32)))


class ValidEmail(unittest.TestCase):
    def test_accepts_simple(self):
        self.assertTrue(valid_email('a@b.test'))

    def test_rejects_malformed(self):
        for value in ['a b@c.test', '@b.test', 'a@', 'a@b', 'a@b.', 'a b']:
            self.assertFalse(valid_email(value), value)

    def test_rejects_over_254(self):
        self.assertFalse(valid_email('a' * 250 + '@b.test'))


class Verify(unittest.TestCase):
    def test_roundtrip_and_reject(self):
        encoded = HASHER.hash(STRONG)
        self.assertTrue(encoded.startswith('$argon2id$'))
        self.assertTrue(verify(encoded, STRONG))
        self.assertFalse(verify(encoded, 'Wrong!Password123'))

    def test_garbage_hash_returns_false(self):
        self.assertFalse(verify('$argon2id$garbage', STRONG))
```

Add `import unittest` at top.

- [ ] **Step 2: Register**: `SUITES['unit'].append('tests.unit.test_security')`

- [ ] **Step 3: Run** `uv run python -m tests unit` → Expected: all OK; unit suite still under 2s.

- [ ] **Step 4: Commit** — `git add tests/unit/test_security.py tests/support/harness.py && git commit -m "add unit tests for security helpers"`

---

## Task 7: unit/test_uploads.py

**Files:**
- Create: `tests/unit/test_uploads.py`
- Modify: `tests/support/harness.py` (append to `SUITES['unit']`)

- [ ] **Step 1: Write the test module**

```python
"""In-memory validation coverage for form parsing and attachments."""
import io
from email import policy
from email.parser import BytesParser

from PIL import Image
from pypdf import PdfWriter

from tests.fixtures import image_bytes, pdf_bytes
from uploads import MAX_FILE_BYTES, UploadProblem, read_form, validate_attachment


def headers_and_stream(body, content_type, length=None):
    head = (f'Content-Type: {content_type}\r\n'
            f'Content-Length: {len(body) if length is None else length}\r\n\r\n').encode()
    return BytesParser(policy=policy.default).parsebytes(head), io.BytesIO(body)


class ReadForm(unittest.TestCase):
    def test_urlencoded_roundtrip(self):
        headers, stream = headers_and_stream(b'a=1&b=2', 'application/x-www-form-urlencoded')
        self.assertEqual(read_form(headers, stream), ({'a': '1', 'b': '2'}, {}))

    def test_rejects_duplicate_fields(self):
        headers, stream = headers_and_stream(b'a=1&a=2', 'application/x-www-form-urlencoded')
        with self.assertRaises(UploadProblem) as caught:
            read_form(headers, stream)
        self.assertEqual(caught.exception.code, 400)

    def test_rejects_transfer_encoding_and_bad_length(self):
        headers, stream = headers_and_stream(b'', 'application/x-www-form-urlencoded')
        headers['Transfer-Encoding'] = 'chunked'
        with self.assertRaises(UploadProblem) as caught:
            read_form(headers, stream)
        self.assertEqual(caught.exception.code, 400)

    def test_rejects_wrong_content_type(self):
        headers, stream = headers_and_stream(b'x', 'application/json')
        with self.assertRaises(UploadProblem) as caught:
            read_form(headers, stream)
        self.assertEqual(caught.exception.code, 415)

    def test_multipart_files_and_fields(self):
        from tests.fixtures import multipart
        body, content_type = multipart({'note': 'hello'}, [('attachment', 'a.png', 'image/png', image_bytes())])
        headers, stream = headers_and_stream(body, content_type)
        fields, files = read_form(headers, stream)
        self.assertEqual(fields['note'], 'hello')
        self.assertEqual(files['attachment']['filename'], 'a.png')


class ValidateAttachment(unittest.TestCase):
    def item(self, name, mime, data):
        return {'filename': name, 'type': mime, 'data': data}

    def expect(self, code, item):
        with self.assertRaises(UploadProblem) as caught:
            validate_attachment(item)
        self.assertEqual(caught.exception.code, code)

    def test_empty_item_rejected(self):
        self.expect(400, None)

    def test_bad_filenames_rejected(self):
        for name in ['../a.png', 'a/b.png', 'a\\b.png', '', 'x' * 181, 'a\r.png']:
            self.expect(400, self.item(name, 'image/png', image_bytes()))

    def test_suffix_mime_mismatch_rejected(self):
        self.expect(415, self.item('a.exe', 'image/png', b'x'))
        self.expect(415, self.item('a.png', 'application/pdf', image_bytes()))

    def test_size_boundaries(self):
        self.expect(413, self.item('a.png', 'image/png', b''))
        self.expect(413, self.item('a.png', 'image/png', b'x' * (MAX_FILE_BYTES + 1)))

    def test_fake_image_rejected(self):
        self.expect(415, self.item('a.png', 'image/png', b'not an image'))

    def test_real_png_accepted_with_checksum(self):
        data = image_bytes()
        name, suffix, checksum = validate_attachment(self.item('a.png', 'image/png', data))
        self.assertEqual((name, suffix, checksum), ('a.png', '.png', __import__('hashlib').sha256(data).hexdigest()))

    def test_real_jpeg_accepted(self):
        stream = io.BytesIO()
        Image.new('RGB', (8, 8), 'white').save(stream, 'JPEG')
        self.assertEqual(validate_attachment(self.item('a.jpg', 'image/jpeg', stream.getvalue()))[1], '.jpg')

    def test_pixel_cap_rejected(self):
        self.expect(415, self.item('big.png', 'image/png', self._big_png()))

    @staticmethod
    def _big_png():
        stream = io.BytesIO()
        Image.new('1', (10001, 1001)).save(stream, 'PNG')
        return stream.getvalue()

    def test_fake_pdf_rejected(self):
        self.expect(415, self.item('a.pdf', 'application/pdf', b'%PDF-1.4\nnot a pdf\n%%EOF'))

    def test_real_pdf_pages_boundaries(self):
        self.assertEqual(validate_attachment(self.item('a.pdf', 'application/pdf', pdf_bytes(1)))[1], '.pdf')
        self.assertEqual(validate_attachment(self.item('a.pdf', 'application/pdf', pdf_bytes(30)))[1], '.pdf')
        self.expect(415, self.item('a.pdf', 'application/pdf', pdf_bytes(31)))
```

Add `import unittest` at top. Note: replace the `__import__('hashlib')` inline with a normal `import hashlib` at top and use `hashlib.sha256(...)` — write it that way in the file.

- [ ] **Step 2: Register**: `SUITES['unit'].append('tests.unit.test_uploads')`

- [ ] **Step 3: Run** `uv run python -m tests unit` → all OK. Confirm runtime: `time uv run python -m tests unit` under 2s (spec §12.7).

- [ ] **Step 4: Commit** — `git add tests/unit/test_uploads.py tests/support/harness.py && git commit -m "add unit tests for upload validation"`

---

## Task 8: integration/test_database.py

**Files:**
- Create: `tests/integration/test_database.py`
- Modify: `tests/support/harness.py` (`SUITES['integration'] = ['tests.integration.test_database']`)

**Interfaces:**
- Consumes: `database.initialise(path, seed=False)`, `connect(path)`, `log(db, actor_id, action, target_id, detail='')` (check the actual signature with `grep -n "^def log" database.py` before writing the `log` test and adapt the call to it), `database.CATEGORIES`, `categories.json`
- Migrates: `audit_update_delete_triggers` (tests.py), `test_original_database_migration_is_idempotent`, `test_genuine_legacy_schema_upgrade_preserves_data` (tests_workflows.py)

- [ ] **Step 1: Write the test module (plain `unittest.TestCase` + temp files; no server)**

```python
"""Database-level checks: migrations, triggers, seed consistency, audit log."""
import json
import sqlite3
import tempfile
import unittest
from pathlib import Path

from database import CATEGORIES, connect, initialise, log
from tests import REPO_ROOT


class Database(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.path = Path(self.tmp.name) / 'db.sqlite3'

    def tearDown(self):
        self.tmp.cleanup()

    def test_migration_is_idempotent(self):
        initialise(self.path, seed=True, test_password='Test-only!Password492')
        db = connect(self.path)
        before = db.execute('SELECT count(*) FROM users').fetchone()[0]
        db.close()
        initialise(self.path, seed=False)
        initialise(self.path, seed=False)
        db = connect(self.path)
        after = db.execute('SELECT count(*) FROM users').fetchone()[0]
        self.assertEqual(after, before)
        db.close()

    def test_legacy_schema_upgrade_preserves_data(self):
        legacy = Path(self.tmp.name) / 'legacy.sqlite3'
        db = connect(legacy)
        db.executescript((REPO_ROOT / 'schema.sql').read_text(encoding='utf8'))
        db.execute("INSERT INTO users(name,email,password_hash,role,created_at) VALUES('Legacy','legacy@example.test','hash','contractor',1)")
        db.close()
        initialise(legacy, seed=False)
        initialise(legacy, seed=False)
        db = connect(legacy)
        self.assertEqual(db.execute('SELECT name FROM users').fetchone()[0], 'Legacy')
        self.assertEqual(db.execute('SELECT cv FROM users').fetchone()[0], '')
        self.assertIsNotNone(db.execute("SELECT name FROM sqlite_master WHERE name='event_media'").fetchone())
        db.close()

    def test_audit_update_delete_triggers(self):
        initialise(self.path, seed=True, test_password='Test-only!Password492')
        db = connect(self.path)
        for query in ['UPDATE audit SET reason="changed"', 'DELETE FROM audit']:
            with self.assertRaises(sqlite3.IntegrityError):
                db.execute(query)
        db.close()

    def test_log_appends_to_audit(self):
        initialise(self.path, seed=True, test_password='Test-only!Password492')
        db = connect(self.path)
        before = db.execute('SELECT count(*) FROM audit').fetchone()[0]
        log(db, 1, 'test_action', 2, 'fictional detail')
        row = db.execute("SELECT * FROM audit WHERE action='test_action'").fetchone()
        self.assertIsNotNone(row)
        self.assertEqual(db.execute('SELECT count(*) FROM audit').fetchone()[0], before + 1)
        db.close()

    def test_seed_matches_categories_json(self):
        disk = json.loads((REPO_ROOT / 'categories.json').read_text(encoding='utf8'))
        self.assertEqual(list(disk), list(CATEGORIES))
        db = connect(self.path)
        initialise(self.path, seed=True, test_password='Test-only!Password492')
        categories = {row[0] for row in db.execute('SELECT DISTINCT category FROM events')}
        self.assertTrue(categories)
        self.assertTrue(categories <= set(CATEGORIES))
        db.close()
```

Before finalizing: run `grep -n "^def log" database.py` and align the `log(...)` call with the real signature (parameter order/defaults). If `log` takes `(db, actor, action, target, detail)` keep as-is; otherwise adapt.

- [ ] **Step 2: Register**: `SUITES['integration'] = ['tests.integration.test_database']`

- [ ] **Step 3: Run** `uv run python -m tests integration.test_database` → 5 tests OK.

- [ ] **Step 4: Commit** — `git add tests/integration/test_database.py tests/support/harness.py && git commit -m "add integration tests for database migrations"`

---

## Task 9: integration/test_auth.py

**Files:**
- Create: `tests/integration/test_auth.py`
- Modify: `tests/support/harness.py` (append)

**Interfaces:**
- Consumes: `IsolatedServerTestCase`, `Client`, `PASSWORD`
- Migrates (28 items — 21 from tests.py, 4 from tests_workflows.py, 3 from tests_new_features.py):

| Method | Source check (grep this name in the source file) |
|--------|--------------------------------------------------|
| test_anonymous_dashboard_denied | tests.py `anonymous_dashboard_denied` |
| test_public_staff_registration_denied | tests.py `public_staff_registration_denied` |
| test_weak_password_denied | tests.py `weak_password_denied` |
| test_volunteer_registration | tests.py `volunteer_registration` |
| test_registration_major_and_argon2id | tests.py `registration_major_and_Argon2id` |
| test_sql_injection_login_cannot_authenticate | tests.py `SQL_injection_login_cannot_authenticate` |
| test_wrong_password_logged | tests.py `wrong_password_logged` |
| test_actual_login_and_dashboard | tests.py `actual_login_and_dashboard` |
| test_session_rotates_after_login | tests.py `session_rotates_after_login` |
| test_old_anonymous_session_not_authenticated | tests.py `old_anonymous_session_not_authenticated` |
| test_cookie_httponly_samesite_local_mode | tests.py `cookie_HttpOnly_SameSite_local_mode` |
| test_missing_csrf_rejected | tests.py `missing_CSRF_rejected` |
| test_unicode_invalid_csrf_rejected | tests.py `unicode_invalid_CSRF_rejected` |
| test_cross_origin_rejected | tests.py `cross_origin_rejected` |
| test_volunteer_staff_action_denied | tests.py `volunteer_staff_action_denied` |
| test_contractor_login | tests.py `contractor_login` |
| test_sam_login | tests.py `Sam_login` |
| test_staff_login | tests.py `staff_login` |
| test_idle_session_expiry | tests.py `idle_session_expiry` |
| test_logout_invalidates_session | tests.py `logout_invalidates_session` |
| test_login_rate_limit_enforced | tests.py `login_rate_limit_enforced` |
| test_authenticated_error_never_asks_signin | tests_workflows.py (same name) |
| test_guest_error_is_fullscreen_without_sidebar | tests_workflows.py (same name) |
| test_registration_details_are_persisted | tests_workflows.py (same name) |
| test_csrf_and_wrong_role_rejected | tests_workflows.py (same name) |
| test_registration_page_renders | tests_new_features.py `guest.get('/register')[0] == 200` |
| test_contractor_registration_requires_organisation_fields | tests_new_features.py `code[0] == 400` line |
| test_contractor_registration_with_organisation_details_succeeds | tests_new_features.py `code[0] == 303` line |

- [ ] **Step 1: Write the module** — one `Auth(IsolatedServerTestCase)` class, methods above, applying the Migration Recipe. Worked examples:

```python
"""Registration, session, CSRF, and role-boundary coverage."""
import time

from tests.client import PASSWORD, Client
from tests.harness import IsolatedServerTestCase


class Auth(IsolatedServerTestCase):
    def test_volunteer_registration(self):
        guest = Client(self.server.server_port)
        self.assertEqual(
            guest.post('/register', name='Robin', email='robin@example.test', password=PASSWORD, role='volunteer')[0],
            303)

    def test_idle_session_expiry(self):
        tim = Client(self.server.server_port)
        tim.login('tim@example.test')
        self.db.execute('UPDATE sessions SET touched=? WHERE user_id=1', (time.time() - 1801,))
        self.assertEqual(tim.get('/dashboard')[0], 401)

    def test_login_rate_limit_enforced(self):
        guest = Client(self.server.server_port)
        guest.get('/login')
        codes = [guest.post('/login', email='missing@example.test', password=PASSWORD)[0] for _ in range(9)]
        self.assertEqual(codes, [401] * 8 + [429])
```

Notes: `registration_major_and_argon2id` needs `from security import verify` and queries the registered row exactly as tests.py does; `cookie_httponly…` asserts on `client.last_headers['Set-Cookie']`; `csrf` triple uses `client.request('POST', '/shifts/1/apply', …)` exactly as the original; the four workflows methods copy their bodies verbatim (their `self.owner/self.staff/self.vol/self.guest` setUp clients — reproduce those four client setups inside each method or as a small `self._clients()` helper returning the four logged-in clients, mirroring workflows setUp lines 66–69).

- [ ] **Step 2: Register**: `SUITES['integration'].append('tests.integration.test_auth')`

- [ ] **Step 3: Run** `uv run python -m tests integration.test_auth` → 28 tests OK. Then `uv run python -m tests integration` → both integration modules OK.

- [ ] **Step 4: Commit** — `git add tests/integration/test_auth.py tests/support/harness.py && git commit -m "migrate auth tests to integration suite"`

---

## Task 10: integration/test_evidence_flow.py

**Files:**
- Create: `tests/integration/test_evidence_flow.py`
- Modify: `tests/support/harness.py` (append)

**Interfaces:**
- Consumes: `IsolatedServerTestCase`, `ScenarioServerTestCase`, `Client`, `multipart`, `image_bytes`, `pdf_bytes`, `PASSWORD`
- Produces (module-level helper used by all classes in this file): `evidence_post(client, filename, data, media_type, csrf=None, note='Fictional organisation document', origin=None) -> int` — port of tests_evidence.py `multipart()` (lines 15–53) rebuilt on `tests.fixtures.multipart` with the fixed field set `{'csrf': client.csrf if csrf is None else csrf, 'note': note, 'declaration': 'yes'}` and `client.raw('POST', '/contractor/evidence', body, {'Content-Type': content_type, **({'Origin': origin} if origin else {})})[0]`
- Migrates all 42 checks (spec §10): `EvidenceAccess(IsolatedServerTestCase)` 4 methods — page/queue/denied×2; `EvidenceUploadValidation(IsolatedServerTestCase)` 10 methods — validation matrix + `invalid_requests_leave_no_rows` (that one runs ALL the invalid attempts in original order, then asserts count 0 — keep as one method, it is itself a mini-scenario on a fresh DB); `EvidenceFlow(ScenarioServerTestCase)` 28 methods named `test_01_valid_png_submission` … `test_28_corrupted_private_file_denied` in the exact §10 ordered-list sequence.
- Extra fixture: the three seeded extra users (Robin/Casey/Taylor, tests_evidence.py lines 70–81) must be created per class — for `Isolated` classes inside the method or a shared `self._evidence_users()` helper (INSERT … SELECT password_hash FROM users WHERE id=2); for the `Scenario` class in `setUpClass` after `super().setUpClass()`.

- [ ] **Step 1: Write the module.** Worked example (scenario ordering + raw download):

```python
class EvidenceFlow(ScenarioServerTestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        import time as _t
        for identity, name, role in [(5, 'Robin', 'contractor'), (6, 'Casey', 'staff'), (7, 'Taylor', 'contractor')]:
            cls.db.execute(
                'INSERT INTO users(id,name,email,password_hash,role,review,created_at) '
                "SELECT ?,?,?,password_hash,?,'pending',? FROM users WHERE id=2",
                (identity, name, name.lower() + '@example.test', role, _t.time()))

    def test_01_valid_png_submission(self):
        robin = Client(self.server.server_port); robin.login('robin@example.test')
        self.assertEqual(evidence_post(robin, 'sample.png', image_bytes(), 'image/png'), 303)
```

Follow tests_evidence.py lines 96–290 line-by-line for the remaining scenario methods (each check name → one numbered method; keep every status-code assertion identical; `raw_download` helper becomes `test_23_owner_download_attachment`/`test_24_assigned_staff_download_attachment` using `client.raw('GET', url)` and asserting `code == 200`, `body == png`, `Content-Disposition` startswith `attachment;`, `Content-Type == application/octet-stream`).

- [ ] **Step 2: Register**: `SUITES['integration'].append('tests.integration.test_evidence_flow')`

- [ ] **Step 3: Run** `uv run python -m tests integration.test_evidence_flow` → 42 tests OK. Old `uv run tests_evidence.py` still green (untouched).

- [ ] **Step 4: Commit** — `git add tests/integration/test_evidence_flow.py tests/support/harness.py && git commit -m "migrate evidence tests to integration suite"`

---

## Task 11: integration/test_events_flow.py

**Files:**
- Create: `tests/integration/test_events_flow.py`
- Modify: `tests/support/harness.py` (append)

**Interfaces:**
- Consumes: both base classes, `Client`, `multipart`, `image_bytes`, `CATEGORIES` (from database)
- Produces: `EventsFlow(IsolatedServerTestCase)` with helpers `upload(event=None, parts=None)` and `application()` ported verbatim from tests_workflows.py lines 80–90 (route `/events` or `/events/{id}/media`, default four-slot or custom parts, `self.owner.raw('POST', route, body, {'Content-Type': content_type})`)
- Migrates (40 methods in three groups):

Group A — `EventLifecycle(ScenarioServerTestCase)`, 11 ordered methods `test_01_cross_contractor_event_publish_denied` … `test_11_editor_template_renders` following spec §10 tests.py ordered list (grep each name in tests.py; the scenario needs the "owner" extra contractor user inserted in `setUpClass` exactly as tests.py lines 254–264 do, and the `pending` draft payload at lines 273–290).

Group B — 21 isolated methods on `EventsFlow`, names identical to tests_workflows.py methods per §10 table (from `test_immediate_approval_find_and_details` through `test_edit_draft_and_shift_then_submit`); copy bodies verbatim; where they use `self.owner/self.staff/self.vol/self.guest` set those up in the class `setUp` exactly as workflows lines 66–69 (plus `self.sid/self.uid/self.owner_id/self.now` from lines 70–74).

Group C — `ScheduledPublish(ScenarioServerTestCase)`, 8 ordered methods covering tests_new_features.py asserts in order: `test_01_scheduled_event_created`, `test_02_submitted`, `test_03_hidden_before_approval`, `test_04_staff_approved`, `test_05_still_hidden_until_release`, `test_06_release_window_recorded` (asserts `row['status'] == 'published' and row['details_at'] > row['publish_at'] > time.time()`), `test_07_home_priority_listing` (asserts `'Priority recruitment first' in home and 'priority-event' in home`), `test_08_contractor_dashboard_my_events`. `setUpClass` builds the new_features payload (future(1)/future(2)/future(5)/future(6) datetimes, tests_new_features.py lines 12–13, 36–42) with contractor jerry and staff alex logged in.

- [ ] **Step 1: Write the module** (largest file; follow the three groups above; grep each source name and port verbatim under the Migration Recipe).
- [ ] **Step 2: Register**: `SUITES['integration'].append('tests.integration.test_events_flow')`
- [ ] **Step 3: Run** `uv run python -m tests integration.test_events_flow` → 40 tests OK; then whole `uv run python -m tests integration` green.
- [ ] **Step 4: Commit** — `git add tests/integration/test_events_flow.py tests/support/harness.py && git commit -m "migrate event workflow tests to integration suite"`

---

## Task 12: integration/test_applications_flow.py

**Files:**
- Create: `tests/integration/test_applications_flow.py`
- Modify: `tests/support/harness.py` (append)

**Interfaces:**
- Consumes: both base classes, `Client`; same `application()` helper idea as Task 11 where needed
- Migrates (15 methods): `AttendanceFlow(ScenarioServerTestCase)` 11 ordered methods per §10 tests.py list (`test_01_volunteer_application` … `test_11_reversal_recomputes_Senior`, following tests.py lines 225–388 — note `nine_verified_events_initially`/`attendance…Senior` need seeded event 4's ended application id from the same SQL as tests.py lines 345–350, and `reversal_*` need `jerry`+`tim` clients created in `setUpClass`); plus 4 isolated methods from workflows (`test_profile_edit_and_owned_application_permission`, `test_distinct_completed_events_not_multiple_shifts`, `test_waitlist_status_both_sides_and_promotion`, `test_waitlist_does_not_use_capacity`) — verbatim port with the EventsFlow-style client setUp.
- Steps 1–4 mirror Task 11: write, register, run (`uv run python -m tests integration.test_applications_flow` → 15 OK), commit `"migrate application tests to integration suite"`.

---

## Task 13: integration/test_rendering.py

**Files:**
- Create: `tests/integration/test_rendering.py`
- Modify: `tests/support/harness.py` (append)

- [ ] **Step 1: Write the module (full code)**

```python
"""Template-output checks over real HTTP: sections, CSS classes, assets."""
from tests.client import Client
from tests.harness import IsolatedServerTestCase
from tests import REPO_ROOT


class Rendering(IsolatedServerTestCase):
    def test_page_sections_are_not_repeated(self):
        owner = Client(self.server.server_port); owner.login('jerry@example.test')
        staff = Client(self.server.server_port); staff.login('alex@example.test')
        volunteer = Client(self.server.server_port); volunteer.login('tim@example.test')
        self.assertNotIn('Applicant review &amp; attendance', owner.get('/contractor/events')[1])
        self.assertNotIn('My events</h2>', owner.get('/contractor/applications')[1])
        self.assertNotIn('Admin action audit log', staff.get('/staff/accounts')[1])
        self.assertNotIn('Profile summary', volunteer.get('/volunteer/applications')[1])

    def test_status_css_classes_complete(self):
        guest = Client(self.server.server_port)
        css = guest.get('/static/styles.css')[1]
        for status in ['pending', 'approved', 'rejected', 'published', 'draft', 'waitlisted', 'withdrawn']:
            self.assertIn(f'.status-{status}', css)

    def test_contractor_events_webp_signature(self):
        self.assertTrue((REPO_ROOT / 'static' / 'contractor-events.webp').read_bytes().startswith(b'RIFF'))
```

- [ ] **Step 2: Register**: `SUITES['integration'].append('tests.integration.test_rendering')`
- [ ] **Step 3: Run** `uv run python -m tests integration` → whole level green.
- [ ] **Step 4: Commit** — `git commit -m "add rendering integration tests"`

---

## Task 14: system HTTP modules

**Files:**
- Create: `tests/system/test_security_posture.py`, `tests/system/test_concurrency.py`, `tests/system/test_golden_path.py`
- Modify: `tests/support/harness.py` (`SUITES['system'] = [...]` with the three modules)

**Interfaces:**
- Consumes: both base classes, `Client`, `concurrent.futures`
- Migrates: 11 posture checks (tests.py names per §10), 1 concurrency check, 3 golden render checks + 1 nav sweep + 1 NEW cross-subsystem story

- [ ] **Step 1: `test_security_posture.py`** — `Posture(IsolatedServerTestCase)` with 11 methods per §10 (grep names in tests.py): `test_search_injection_does_not_damage_db`, `test_stored_xss_escaped`, `test_csp_disallows_scripts`, `test_private_db_not_served`, `test_private_credentials_not_served`, `test_source_code_not_served`, `test_static_path_traversal_rejected`, `test_forged_host_rejected`, `test_ban_requires_reason`, `test_ban_revokes_live_sessions`, `test_audit_excludes_passwords_and_raw_session`. Port bodies verbatim (each sets up only the clients/users it needs — the original lines are self-contained per check; e.g. `ban_revokes_live_sessions` needs alex + sam clients and the ban POST).

- [ ] **Step 2: `test_concurrency.py`** — `Capacity(IsolatedServerTestCase)` porting `concurrent_capacity` (tests.py lines 388–408): apply to shift 2, sam applies, `ThreadPoolExecutor(2)` mapping the two accept posts, assert `sorted(statuses) == [303, 409]` and accepted count 1 via DB.

- [ ] **Step 3: `test_golden_path.py`** — `GoldenPath(ScenarioServerTestCase)`:

```python
"""Cross-subsystem ordered story: the only place a multi-subsystem narrative lives."""
import time

from tests.client import Client
from tests.harness import ScenarioServerTestCase


class GoldenPath(ScenarioServerTestCase):
    def test_01_public_home_renders_in_english(self):
        self.guest = Client(self.server.server_port)
        self.assertEqual(self.guest.get('/')[0], 200)

    def test_02_ten_image_categories_present(self):
        self.assertIn('Corporate &amp; B2B Events', self.guest.body)
        self.assertIn('Marketing &amp; Experiential Brand Activations', self.guest.body)

    def test_03_guide_and_css_render(self):
        self.assertEqual(self.guest.get('/guide')[0], 200)
        self.assertEqual(self.guest.get('/static/styles.css')[0], 200)

    def test_04_all_role_nav_links_are_pages(self):
        owner = Client(self.server.server_port); owner.login('jerry@example.test')
        staff = Client(self.server.server_port); staff.login('alex@example.test')
        volunteer = Client(self.server.server_port); volunteer.login('tim@example.test')
        for client in [owner, staff, volunteer]:
            code, text = client.get('/dashboard')
            self.assertEqual(code, 200)
            self.assertNotIn('/dashboard#', text)
        owner_id = self.db.execute("SELECT id FROM users WHERE email='jerry@example.test'").fetchone()[0]
        for path in ['/staff/accounts', '/staff/audit', '/staff/contractors', '/staff/evidence', '/staff/events', f'/staff/contractors/{owner_id}', '/staff/events/1']:
            self.assertEqual(staff.get(path)[0], 200, path)
        for path in ['/contractor/events', '/contractor/applications']:
            self.assertEqual(owner.get(path)[0], 200, path)
        for path in ['/volunteer/applications', '/volunteer/reputation']:
            self.assertEqual(volunteer.get(path)[0], 200, path)

    def test_05_volunteer_growth_spine(self):
        volunteer = Client(self.server.server_port); volunteer.login('tim@example.test')
        owner = Client(self.server.server_port); owner.login('jerry@example.test')
        sid = self.db.execute("SELECT id FROM shifts WHERE event_id=2 ORDER BY starts LIMIT 1").fetchone()[0]
        self.assertEqual(volunteer.post(f'/shifts/{sid}/apply')[0], 303)
        aid = self.db.execute('SELECT id FROM applications WHERE shift_id=?', (sid,)).fetchone()[0]
        self.assertEqual(owner.post(f'/applications/{aid}/accepted')[0], 303)
        self.db.execute('UPDATE shifts SET starts=?, ends=? WHERE id=?', (time.time() - 200, time.time() - 100, sid))
        self.assertEqual(owner.post(f'/applications/{aid}/confirm')[0], 303)
        self.assertIn('verified completions', volunteer.get('/volunteer/reputation')[1])
```

(The new `test_05` is the spec §6.3 "跨子系統主線" — volunteer applies, contractor accepts, attendance confirmed, reputation page updates.)

- [ ] **Step 4: Register**: `SUITES['system'] = ['tests.system.test_security_posture', 'tests.system.test_golden_path', 'tests.system.test_concurrency']`
- [ ] **Step 5: Run** `uv run python -m tests system` → 18 tests OK (11+1+6); report `system` section written.
- [ ] **Step 6: Commit** — `git commit -m "add system tests: posture, concurrency, golden path"`

---

## Task 15: system/test_browser.py

**Files:**
- Create: `tests/system/test_browser.py`
- Modify: `tests/support/harness.py` (`SUITES['system-browser'] = ['tests.system.test_browser']`)

**Interfaces:**
- Consumes: `ScenarioServerTestCase`, `Client`, `multipart`, `image_bytes`, `CATEGORIES` (from database), `REPO_ROOT/'test-results'` as screenshot output dir
- Produces: `BrowserLayout(ScenarioServerTestCase)` with three tests: `test_layout_matrix` (subTest over roles × widths × routes), `test_no_page_script_errors`, `test_no_failed_resources`; class attributes `eid`, `aid`, `pages` (role→Playwright page), `console`, `resources`

- [ ] **Step 1: Write the module**

```python
"""Chromium layout checks on a self-contained HTTP fixture."""
from playwright.sync_api import sync_playwright

from database import CATEGORIES
from tests import REPO_ROOT
from tests.client import Client
from tests.fixtures import image_bytes, multipart
from tests.harness import ScenarioServerTestCase

OUT = REPO_ROOT / 'test-results'


class BrowserLayout(ScenarioServerTestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.owner = Client(cls.server.server_port); cls.owner.login('jerry@example.test')
        cls.staff = Client(cls.server.server_port); cls.staff.login('alex@example.test')
        cls.volunteer = Client(cls.server.server_port); cls.volunteer.login('tim@example.test')
        fields = {'csrf': cls.owner.csrf, 'title': 'Layout Probe Event', 'category': CATEGORIES[0], 'format': 'Workshop', 'location': 'Bristol', 'safety': 'Trained crew', 'shift_role': 'Crew', 'capacity': '2', 'starts': '2031-01-01T10:00', 'ends': '2031-01-01T12:00'}
        parts = [('poster', 'poster.png', 'image/png', image_bytes()), ('promo1', 'promo1.png', 'image/png', image_bytes())]
        body, content_type = multipart(fields, parts)
        assert cls.owner.raw('POST', '/events', body, {'Content-Type': content_type})[0] == 303
        cls.eid = cls.db.execute('SELECT max(id) FROM events').fetchone()[0]
        assert cls.owner.post(f'/events/{cls.eid}/submit')[0] == 303
        assert cls.staff.post(f'/staff/events/{cls.eid}/approve', {'reason': 'Fixture event for layout checks'})[0] == 303
        cls.sid = cls.db.execute('SELECT id FROM shifts WHERE event_id=? ORDER BY starts LIMIT 1', (cls.eid,)).fetchone()[0]
        assert cls.volunteer.post(f'/shifts/{cls.sid}/apply')[0] == 303
        cls.aid = cls.db.execute('SELECT id FROM applications WHERE shift_id=?', (cls.sid,)).fetchone()[0]
        OUT.mkdir(exist_ok=True)
        cls.console, cls.resources = [], []
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(headless=True, args=['--no-sandbox'])
        cls.pages = {}
        for role in ['owner', 'staff', 'volunteer', 'guest']:
            context = cls.browser.new_context(viewport={'width': 1366, 'height': 900})
            page = context.new_page()
            page.on('pageerror', lambda error: cls.console.append(str(error)))
            page.on('response', lambda response: cls.resources.append({'url': response.url, 'status': response.status}) if response.request.resource_type in ['image', 'stylesheet', 'script'] else None)
            cls.pages[role] = page

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()
        super().tearDownClass()

    def _routes(self):
        return {
            'guest': ['/', f'/events/{self.eid}', '/does-not-exist'],
            'owner': ['/dashboard', '/contractor/events', '/contractor/applications', f'/applications/{self.aid}/applicant', '/events/new', '/does-not-exist'],
            'staff': ['/dashboard', '/staff/contractors', '/staff/evidence', '/staff/events', f'/staff/events/{self.eid}', '/staff/accounts', '/staff/audit'],
            'volunteer': ['/dashboard', '/volunteer/applications', '/volunteer/reputation'],
        }

    def _check_page(self, page, route):
        base = f'http://127.0.0.1:{self.server.server_port}'
        response = page.goto(base + route)
        page.wait_for_load_state('networkidle')
        expected = 404 if 'does-not' in route else 200
        self.assertEqual(response.status, expected)
        self.assertTrue(page.locator('body').evaluate('(e)=>document.documentElement.scrollWidth<=innerWidth+1'))
        self.assertEqual(page.locator('h1').count(), 1)
        self.assertEqual(page.locator('aside a[href*="#"]').count(), 0)
        for image in page.locator('img').all():
            image.scroll_into_view_if_needed()
            self.assertTrue(image.evaluate('(e)=>e.complete && e.naturalWidth>0'))

    def test_layout_matrix(self):
        for width in (1366, 375):
            for role, routes in self._routes().items():
                page = self.pages[role]
                page.set_viewport_size({'width': width, 'height': 900})
                for route in routes:
                    with self.subTest(role=role, width=width, route=route):
                        try:
                            self._check_page(page, route)
                        except Exception:
                            page.screenshot(path=str(OUT / f'failure-{role}-{width}.png'), full_page=True)
                            raise

    def test_no_page_script_errors(self):
        self.assertEqual(self.console, [])

    def test_no_failed_resources(self):
        self.assertEqual([r for r in self.resources if r['status'] >= 400], [])
```

- [ ] **Step 2: Register**: `SUITES['system-browser'] = ['tests.system.test_browser']`
- [ ] **Step 3: Run** `uv run --group test python -m tests system-browser` → 3 tests OK; report gains a `system-browser` section (with subTest failure detail if any). If Playwright isn't synced yet: `uv sync --group test` first.
- [ ] **Step 4: Old browser suite still green** — `uv run --group test tests_browser.py` (source still untouched).
- [ ] **Step 5: Commit** — `git commit -m "add browser layout system tests with self-contained fixture"`

---

## Task 16: acceptance/test_journeys.py

**Files:**
- Create: `tests/acceptance/test_journeys.py`
- Modify: `tests/support/harness.py` (`SUITES['acceptance'] = ['tests.acceptance.test_journeys']`)

**Interfaces:**
- Consumes: `ScenarioServerTestCase` (server+db) plus Playwright contexts per role (pattern from Task 15 `setUpClass`), `PASSWORD` for login form fills
- Docstrings cite README sections: Journey A → README §3/§4 (證據流程、既有業務流程), Journey B → README §4, Journey C → README §2 (已實作功能)
- Migrates the 20 story records from tests_browser.py (grep each name) as ordered methods; DB assertions replaced per spec §6.4 table with navigate+assert; UI helpers mirror the original `login(page, email)` closure (tests_browser.py lines 40–42)

- [ ] **Step 1: Write the module** — three scenario classes, one shared `Journeys(ScenarioServerTestCase)` base providing `_start_browser()` (Playwright contexts for owner/staff/volunteer/guest + console/resource collectors, from Task 15's setUpClass pattern, called in each subclass's `setUpClass` AFTER its HTTP fixture prep) and `_login(page, email)` (goto /login, fill email/password with PASSWORD, click Sign in, wait_for_url `**/dashboard`).

Class outline with per-step source mapping (port each `record`'s page interactions verbatim; only the listed DB asserts change):

`ContractorOnboarding(Journeys)` — `test_01_registration` (browser_contractor_registration), `test_02_login` (browser_contractor_login), `test_03_evidence_upload` (browser_evidence_upload), `test_04_staff_login` (browser_staff_login), `test_05_staff_sees_details` (browser_assigned_evidence_detail), `test_06_rejection` (browser_evidence_reject — UI: after Reject, navigate to owner's `/contractor/evidence`, assert `Rejected` visible), `test_07_resubmission` (browser_evidence_resubmit), `test_08_contractor_approval` (browser_contractor_approval — UI: staff detail page shows `Approved`), `test_09_create_event` (browser_create_event_with_two_images — UI: after Save draft, owner navigates to the new event preview and asserts `.media-grid img` count == 2), `test_10_edit_event` (browser_edit_event), `test_11_submit_event` (browser_submit_event), `test_12_staff_approves_event` (browser_event_staff_detail_and_approve), `test_13_public_discovery` (browser_search_public_event_and_images).

`VolunteerGrowth(Journeys)` — `test_01_login` (browser_volunteer_login), `test_02_save_profile` (browser_save_volunteer_profile), `test_03_apply` (browser_volunteer_application), `test_04_owner_sees_applicant` (browser_contractor_applicant_profile), `test_05_waitlisted_both_sides` (browser_waitlisted_status_both_roles), `test_06_promotion` (browser_waitlist_promotion), `test_07_capacity_conflict` (browser_full_capacity_rejected_without_partial_change — UI: assert `h1` == `409`, no `/login` link, then owner's `/contractor/applications` shows Sam's row as `Pending`; sign out flow preserved).

`StaffGovernance(Journeys)` — steps for staff review queue navigation and evidence decisions already covered inside ContractorOnboarding; this class adds the journey-specific ordered steps `test_01_review_queue_reachable` (`/staff/evidence` 200 + `View details` link), `test_02_contractor_ban_revokes_session` (staff bans a seeded volunteer via `/staff/accounts` UI; volunteer page next navigation lands on `/login`) — steps traceable to README §2; assert only page-visible text.

- [ ] **Step 2: Register**: `SUITES['acceptance'] = ['tests.acceptance.test_journeys']`
- [ ] **Step 3: Run** `uv run --group test python -m tests acceptance` → all journey steps OK; report `acceptance` section written.
- [ ] **Step 4: Commit** — `git commit -m "add acceptance journey tests"`

---

## Task 17: Remove legacy files + full verification

**Files:**
- Delete: `tests.py`, `tests_evidence.py`, `tests_new_features.py`, `tests_workflows.py`, `tests_browser.py`
- Modify: `tests/__init__.py` (remove the transitional re-export line `from tests.client import Client, PASSWORD`)
- Delete: `test-results/report.md` before final runs (fresh report for final verification)

- [ ] **Step 1: Remove re-export**, delete the five files.
- [ ] **Step 2: Import sanity** — `uv run python -c "import tests; import tests.workflows 2>/dev/null" || echo 'no tests.workflows (expected)'`; better: `uv run python -m tests unit.test_event_rules` → OK proves package healthy without old files.
- [ ] **Step 3: Full official runs (spec §12)**

```
rm test-results/report.md
uv run python -m tests                                   # unit+integration+system → exit 0
uv run --group test python -m tests system-browser     # exit 0
uv run --group test python -m tests acceptance         # exit 0
uv run --group test python -m tests all                # exit 0; report.md has all five sections
uv run python -m tests acceptance                       # exit 2 + env-error message (no --group)
time uv run python -m tests unit                        # < 2s
git diff --stat -- server.py database.py workflows.py event_media.py event_rules.py evidence_routes.py contractor_review.py uploads.py security.py schema.sql
```

Expected: last command empty (no app diff). Report shows all five summary rows with fresh timestamps.

- [ ] **Step 4: Traceability bookkeeping** — run `uv run python -m tests all` once more if needed and record executed counts per module into the commit message body of Step 5 (they are the discovery-based method counts spec §12.2 requires documenting).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "remove legacy flat test files

migrated 170 legacy traceability items into tests/ package; executed counts: <fill from Step 4>"
```

---

## Task 18: Documentation updates

**Files:**
- Modify: `AGENTS.md` (Commands section, testing gotchas paragraph)
- Modify: `README.md` (file-table row L95, test-password note L17)
- Modify: `DEVELOPMENT.md` (L10 command)

- [ ] **Step 1: AGENTS.md** — replace the five `uv run tests*.py` command lines with:

```
uv run python -m tests                  # unit + integration + system(HTTP); writes test-results/report.md
uv run python -m tests unit             # single level: unit|integration|system
uv run --group test python -m tests system-browser   # Playwright layout suite; needs `test` dep group
uv run --group test python -m tests acceptance        # Playwright journeys; needs `test` dep group
uv run --group test python -m tests all              # all five suites
uv run python -m tests unit.test_event_rules          # single module, console only (no report)
```

Update the gotchas bullets: flat test files are gone; `tests/` package with `tests/support/` shared client+fixtures+harness; every official level run rewrites only its `<!-- suite:X -->` block in `test-results/report.md` (other suites keep last-run state); missing Playwright on browser suites prints guidance and exits 2; file reads anchor to `tests/__init__.py REPO_ROOT` (running from repo root still required for `python -m tests` imports).

- [ ] **Step 2: README.md** — L95 row becomes `| tests/ | 四層自動測試套件(unit/integration/system/acceptance)|`; L17 "不要使用 tests.py 內的測試密碼" becomes "不要使用測試程式內的測試密碼(`tests/support/client.py`)".
- [ ] **Step 3: DEVELOPMENT.md** — L10 becomes `uv run python -m tests      # confirm nothing broke`.
- [ ] **Step 4: Verify docs render + final green** — `uv run python -m tests` once more (exit 0).
- [ ] **Step 5: Commit** — `git commit -m "update docs for the new test architecture"`

---

## Plan Self-Review (done)

1. **Spec coverage:** §4 tree → Tasks 1–16 create every file; §5 support → Tasks 1–4; §6.1 unit → Tasks 5–7; §6.2 integration → Tasks 8–13 (all six modules); §6.3 system → Tasks 14–15; §6.4 acceptance → Task 16; §7 report → Task 4 (+ every task's register/run); §8 commands → Task 4 CLI; §9 migration order → task order (workflows/helpers first, browser last, delete then docs) — deviation: evidence migrated before workflows-derived files because Task 8's database module absorbs the two pure-DB workflows tests; spec §9 lists order as guidance for per-file verification, which each task preserves; §10 traceability → mapping tables in Tasks 8–16 sum to 170; §11 docs → Task 18; §12 → Task 17 Step 3 checklist; §13 risks → mitigations embedded (re-exports keep old files green; fresh_db per test resets limits; baseline caching; pathlib anchors; exit 2); §14 style → Global Constraints.
2. **Placeholders:** none — every step has code or a precise grep-and-port instruction with worked examples; the only "fill from Step 4" is a commit-message body filled at execution time from real output.
3. **Type consistency:** `run_suite(suite, modules, write=True)` used identically in `__main__` and tasks; `SUITES` keys match spec suite names; `Client.post(path, data=None, **kwargs)` compatible with all ported call sites; `multipart(fields, files)` shape `(field, filename, mime, data)` used consistently in Tasks 7/10/11/15; `REPO_ROOT` imported, never re-derived.
