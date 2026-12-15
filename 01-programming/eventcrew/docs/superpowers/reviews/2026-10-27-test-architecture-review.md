# 測試架構設計審閱結果

- 審閱日期:2026-10-27
- 審閱對象:`docs/superpowers/specs/2026-10-27-test-architecture-design.md`
- 審閱狀態:待修訂

## 結論

設計方向成立,但目前不宜直接進入實作規劃。至少需要先修正三個 High finding:

1. 正式命令必須統一經過能寫入 `report.md` 的 runner。
2. `database.py` 的真 SQLite/migration 測試應移到 integration,而不是 unit。
3. template 測試必須符合目前只有 `server.ENV` / `CoreHandler.render()` 的實際架構。

另外需要明確拆分 isolated 與 scenario fixture 的生命週期,避免測試狀態互相污染。

## Findings

### [High] 標準 `unittest` 命令不會寫入 `report.md`

位置:spec §5.3、§8

文件規定 `write_report()` 由 `run_levels()` 使用,但命令契約同時要求:

```text
uv run python -m unittest tests.unit.test_event_rules
uv run python -m unittest tests.system.test_browser
```

直接使用 Python 的 `unittest` runner 時,不會呼叫 `tests/support/harness.py` 的 `write_report()`。因此「所有測試執行統一輸出到單一 Markdown」對這兩個命令不成立。

建議二選一:

1. 不把原生 `unittest` 命令列為正式命令,只提供由自訂 runner 統一處理報告的命令,例如:

   ```text
   uv run python -m tests unit.test_event_rules
   ```

2. 保留原生 `unittest` 命令,但明確標示它是除錯用途,不產生正式報告;正式報告只能透過自訂 runner 產生。

建議採用第 1 種,避免同一套測試存在兩套執行語意。

### [High] `unit/test_database.py` 與「Unit 無磁碟」定義矛盾

位置:spec §3、§6.1、§10

Unit 層定義為無 HTTP、無伺服器、無磁碟,但 `database.initialise()` 實際會:

- 建立 SQLite 檔案
- 讀取 `schema.sql`
- 讀取 `categories.json`
- 執行 WAL、ALTER TABLE、trigger 與 seed
- 修改資料庫內容

spec 又把以下測試放入 `unit/test_database.py`:

- `test_original_database_migration_is_idempotent`
- `test_genuine_legacy_schema_upgrade_preserves_data`
- `audit_update_delete_triggers`

這些是 SQLite/database integration tests,不是 unit tests。即使不經 HTTP,仍依賴真實檔案與 SQLite 引擎。

建議調整為:

```text
tests/integration/test_database.py
```

並將分層判準改成:

- Unit:無網路、無伺服器、無外部檔案;只測純函式與可注入的邏輯
- Integration:真實 SQLite、schema migration、trigger、filesystem upload
- System:整個 HTTP server 與跨子系統流程

### [High] `test_templates.py` 的測試方式與目前 Jinja 架構不相容

位置:spec §6.1

目前模板環境由 `server.py` 建立全域 `ENV`:

```python
ENV = Environment(
    loader=FileSystemLoader(BASE / 'templates'),
    autoescape=select_autoescape(['html'])
)
```

實際渲染透過 `CoreHandler.render()` 完成。直接渲染 `applicant_detail.html`、`volunteer.html`、`event.html` 需要精確且大量的 context,同時涉及模板繼承與 macros。

因此目前 spec 所寫的「以 dict context 直接渲染」不夠具體,且可能被迫創造不存在的 template testing seam。現有 stored-XSS 測試則已透過真實 HTTP 驗證,更接近 integration/system。

建議:

- 若沒有獨立的 template filter 或 context builder,移除 `unit/test_templates.py`
- 將模板輸出測試放入 `integration/test_rendering.py`,透過 `build_server()` + 真 HTTP 驗證頁面輸出
- 只有未來抽出獨立 renderer/helper 後,才新增 template unit tests

### [Medium] `__init__.py` 的 sys.path 修改與 `SUPPORT_ROOT` 位置計算不一致

位置:spec §4

文件在 `tests/__init__.py` 使用:

```python
Path(__file__).resolve().parent.parent
```

這會正確得到 repo root。但又指定:

```python
SUPPORT_ROOT = Path(__file__).resolve().parents[2]
```

這只有在常數定義於 `tests/support/fixtures.py` 時才會得到 repo root。如果同一常數放在 `tests/__init__.py`,會多跳一層。

建議集中定義:

```python
# tests/__init__.py
REPO_ROOT = Path(__file__).resolve().parent.parent

# tests/support/fixtures.py
from tests import REPO_ROOT
```

不要在不同檔案重複推導 root。

### [Medium] 「每測試獨立」與順序故事 TestCase 的隔離語意不清楚

位置:spec §4、§6.2、§13

spec 同時宣稱 integration 每測試獨立,又要求流程相依群組使用 `test_01_...` 序號方法並共享狀態。這兩種模式都合理,但不能由同一個 fixture 預設行為模糊處理。

建議明確區分:

```text
IsolatedServerTestCase
- setUp():每個 test method 一個 temp DB + server
- tearDown():每個 test method 關閉
- 測試可單獨執行

ScenarioServerTestCase
- setUpClass():一個共享 temp DB + server
- tearDownClass():統一關閉
- setUp():只建立 client,不重置 DB
- 只能按序執行完整 scenario
```

`ServerTestCase` 這個模糊的單一基類名稱應移除,改成兩個明確基類。

### [Medium] `ServerTestCase` 沒有定義每測試或每類別重建

位置:spec §5.3

`ServerTestCase.setUp()` 被描述為每次建立 fresh DB 與 server,但流程相依案例需要共享 server 和資料庫。若所有類別都繼承同一個基類,流程狀態可能被每個 `setUp()` 重置。

應按照上一項 finding 建立兩個明確基類,並在 spec 中定義哪一類測試使用哪個基類。

### [Medium] `__main__.py` 的 suite 邊界與 browser/acceptance 命令未完整定義

位置:spec §4、§5.3、§7、§8

目前只清楚定義:

```text
python -m tests
```

會跑 unit + integration + system HTTP,但沒有完整定義:

- `system-browser` 與 `acceptance` 的正式 runner 命令
- 每層 runner 如何呼叫 `write_report()`
- suite name 與 report section 的 mapping
- Playwright 資源錯誤、截圖與 unittest 結果如何合併
- runner 失敗時是否仍然寫入 report

建議收斂成單一 runner 介面:

```text
uv run python -m tests unit
uv run python -m tests integration
uv run python -m tests system
uv run --group test python -m tests system-browser
uv run --group test python -m tests acceptance
uv run python -m tests all
```

所有正式命令均經過同一個 runner。原生 `python -m unittest ...` 若保留,只作開發除錯,不列為正式報告命令。

### [Low] `test_templates.py` 被列入 unit 測試,但目前沒有明確 template API

位置:spec §4、§6.1

目前專案只有 `server.ENV` 和 `CoreHandler.render()`,沒有獨立的 template renderer 或 context builder。文件樹先固定建立 `test_templates.py`,會讓實作被迫創造一個不存在的測試 seam。

較穩妥的做法是先將模板測試放在 integration/test_rendering.py,直接經 HTTP 測試頁面輸出。未來若抽出獨立 renderer/helper,再新增 unit/test_templates.py。

### [Low] 測試數字混用了不同統計粒度

位置:spec §1、§10

文件將以下不同概念合併為「170 項」:

- `check()` 呼叫數
- `assert` AST 節點數
- unittest test method 數
- browser `record()` 呼叫數
- layout 迴圈實際執行的 subtest 數

例如 browser layout 目前是一個 `record()` 呼叫點,執行時卻會產生大量 role × width × route 組合。遷移後使用 `subTest`,unittest 的 `testsRun` 仍以外層 test method 為主。

建議使用三個明確指標:

```text
Legacy traceability items: 59 + 42 + 13 + 33 + 23
Migrated test methods:由實作後 unittest discovery 統計
Parameterized subtests:role × width × route matrix
```

如果保留「170」,應明確稱為 `legacy traceability items`,不要稱為 test cases 或測試數。

### [Low] report 範例含有尚未驗證的測試數字

位置:spec §7

範例使用:

```text
unit | 5 | 74 | 74 | ...
test_event_rules.py — 18/18
```

目前 unit tests 尚未實作,因此 74 與 18 是臆測數字,容易被誤解為固定驗收標準。

建議改成 `<executed>`、`<passed>` 等格式 placeholder,或在 code block 前明確標註「格式示意,數字非規格」。

## 審閱後建議的修訂順序

1. 先定義唯一正式 runner 與 report 寫入契約。
2. 將 database migration/trigger 測試重新分類為 integration。
3. 移除或重新定義 template unit 測試 seam。
4. 拆分 `IsolatedServerTestCase` 與 `ScenarioServerTestCase`。
5. 統一 repo root 計算與報告 suite mapping。
6. 將 170 明確命名為 legacy traceability items,並移除未驗證的示意測試數字。

本文件只保存審閱結果,未修改原始 spec。
