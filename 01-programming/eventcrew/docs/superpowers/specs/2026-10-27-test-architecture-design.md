# 測試架構工程化設計文件(Test Architecture Engineering)

- 日期:2026-10-27
- 狀態:已修訂(三審 `…-third-pass.md` 全部 findings 已處理;二審回應之 fixture 方案經三審更正,見回應檔附記)
- 範圍:重構既有五個測試檔為四層測試架構(unit / integration / system / acceptance),統一基礎設施、報告輸出與文件樹
- 前提約束:所有既有檢查項目 100% 保留(**170 個 legacy traceability items** = 59 + 42 + 13 + 33 + 23 個遷移前呼叫點,見 §10;遷移後的 test method 數以 unittest discovery 實測為準);維持真實 HTTP 請求的測試本質;app 程式碼零修改;`TEST-RESULTS.json` 為歷史快照不動

---

## 1. 背景與現況問題

現況:五個平面測試檔共 1431 行,全部是「整合/系統級」的黑箱 HTTP 測試:

| 檔案 | 行數 | 形式 | 檢查數 |
|------|------|------|--------|
| tests.py | 514 | 巨型順序故事流(單一 514 行函式) | 59 |
| tests_evidence.py | 305 | 順序故事流 | 42 |
| tests_new_features.py | 66 | 裸 assert,無計數無報告 | 13 asserts |
| tests_workflows.py | 365 | unittest,每測試獨立 | 33 |
| tests_browser.py | 181 | Playwright 順序流 + 版面矩陣 | 23 個 record 呼叫(20 story + 2 資源 + 1 layout 矩陣) |

問題清單:

1. **零 unit 覆蓋**:`event_rules.py`(3 個帶 `now` 注入的純函式)、`uploads.py`(`read_form`/`validate_attachment`)、`security.py`(`digest`/`valid_password`/`valid_email`/`verify`)皆為可直接單元測試的純邏輯,目前只有間接覆蓋
2. **伺服器生命週期樣板重複 4 次**(temp dir → seed → build_server → thread → shutdown)
3. **兩套互不相容的 multipart 實作**(固定/隨機 boundary)
4. **三種結果收集系統 + 四種 assertion 風格**(check/equal/true、bool-lambda、unittest、check)
5. **報告輸出不一致**:stdout JSON、無輸出、test-results/*.json 各一套
6. **無正式 acceptance 層**:文檔承諾(README/DEVELOPMENT.md)與測試無追溯關係
7. **CWD 依賴**:相對路徑讀 `static/`、`schema.sql`,必須從 repo root 執行

## 2. 目標與非目標

### 目標

1. 四層測試架構:unit(快、純邏輯)→ integration(單子系統、真 HTTP)→ system(整機、安全態勢、併發、瀏覽器)→ acceptance(文檔承諾追溯、Playwright)
2. 全面 unittest 化;混合式隔離:能獨立則獨立,真正流程相依者保留順序(序號方法 `test_01_…`)
3. 單一 Markdown 報告 `test-results/report.md`:所有**正式命令**經由唯一自訂 runner(`python -m tests …`)執行並寫入報告;原生 `python -m unittest` 僅為除錯用途、不產生正式報告
4. 工程化文件樹 `tests/`(package),基礎設施集中在 `tests/support/`
5. 170 個 legacy traceability items 全數遷移(對應表見 §10),斷言語意不變

### 非目標

- 不修改 app 程式碼(server.py、workflows.py 等)
- 不新增 ruff/djlint/CI 設定
- 不改 `TEST-RESULTS.json`(歷史快照)
- 不引入 pytest(維持 stdlib unittest,符合專案無框架精神)

## 3. 四層分層判準

| 層級 | 判準 |
|------|------|
| Unit | 純函式與可注入邏輯:無網路、無伺服器、**無外部檔案**(uploads 餵 in-memory bytes、security 純計算、event_rules 純字典 + `now` 注入) |
| Integration | 真實 SQLite(schema migration、trigger、seed)、真實 filesystem、單一子系統的 HTTP 邊界(auth / database / evidence / events / applications / rendering) |
| System | 整機 as-deployed:跨子系統、安全態勢、併發、瀏覽器 |
| Acceptance | README/DEVELOPMENT.md 承諾的使用者旅程;只斷言使用者可見行為(不窺 DB) |

層級修正規則:既有 check 原則上留在原層級。完全不需要 HTTP 的純 DB 項(audit 觸發器、遷移冪等、legacy 升級)歸 **integration/test_database.py**(真實 SQLite 檔案屬 integration,不降到 unit);模板輸出經真實 HTTP 驗證,歸 **integration/test_rendering.py**(目前僅有 `server.ENV` 模組級環境與 `CoreHandler.render()`,無獨立 renderer seam,不為了 unit 測試創造不存在的縫)。

## 4. 文件樹

```
tests/
├── __init__.py          # REPO_ROOT 唯一定義 + sys.path 錨定(消除 CWD 依賴)
├── __main__.py          # 唯一正式 runner:uv run python -m tests <level|all>
├── support/
│   ├── __init__.py
│   ├── client.py        # HTTP Client(原 tests.py Client + workflows 的 raw()/dict-post)
│   ├── fixtures.py      # PASSWORD、baseline 種子庫、image_bytes/pdf_bytes、multipart 編碼器
│   └── harness.py       # IsolatedServerTestCase/ScenarioServerTestCase、report.md 寫入器、runner
├── unit/                # 純邏輯 · 無伺服器 · <2s · 預設 deps
│   ├── __init__.py
│   ├── test_event_rules.py
│   ├── test_uploads.py
│   └── test_security.py
├── integration/         # 真 SQLite + 真 HTTP/檔案系統 · baseline 副本
│   ├── __init__.py
│   ├── test_auth.py
│   ├── test_database.py         # 遷移/trigger/seed:無 HTTP,真 SQLite
│   ├── test_evidence_flow.py
│   ├── test_events_flow.py
│   ├── test_applications_flow.py
│   └── test_rendering.py        # 模板輸出經真 HTTP 驗證(無 renderer seam 前不設 unit 模板測試)
├── system/
│   ├── __init__.py
│   ├── test_security_posture.py
│   ├── test_golden_path.py      # 唯一允許跨子系統順序故事之處
│   ├── test_concurrency.py
│   └── test_browser.py          # 需 --group test
└── acceptance/          # 需 --group test
    ├── __init__.py
    └── test_journeys.py
```

路徑規則:`REPO_ROOT` **只在 `tests/__init__.py` 定義一次**(`Path(__file__).resolve().parent.parent`),該檔同時將其插入 `sys.path`;`tests/support/` 與各測試模組一律 `from tests import REPO_ROOT`,不得在其他檔案重複推導 root。所有檔案讀取(`schema.sql`、`static/`)與 `test-results/` 輸出一律以 `REPO_ROOT` 錨定。

## 5. 共用基礎設施(tests/support/)

### 5.1 client.py

- `PASSWORD = 'Test-only!Password492'`(原值不變,勿改動)
- `Client`:原 tests.py 的 HTTP client(get/post/login/cookie/csrf 自動抓取),併入 tests_workflows.py 的 `raw()` 與 dict-post 超載,單一類別向後相容兩種用法

### 5.2 fixtures.py

- 一律 `from tests import REPO_ROOT`(不定義路徑常數)
- `baseline()`:**process 級快取**的種子 DB(`initialise(path, seed=True, test_password=PASSWORD)`),每 process 只做一次 argon2 seeding;以 `atexit` 清理 temp 目錄
- `fresh_db(dest)`:將 baseline 複製到指定路徑 `dest` 並回傳之(每測試一個獨立副本;沿用 tests_workflows.py 已驗證模式,但升級為 process 級共享 baseline)
- `image_bytes()`(32×24 PNG)、`pdf_bytes()`(pypdf 空白頁,吸收 tests_evidence.py 的 PdfWriter 段)
- `multipart(fields, files)`:隨機 boundary 的泛用編碼器(合併兩套實作;evidence 流程的固定欄位組裝留在該測試檔內)

### 5.3 harness.py

兩個明確的伺服器基類,**不提供語意模糊的單一 `ServerTestCase`**:

- `IsolatedServerTestCase(unittest.TestCase)`:`setUp()` 每個 test method 建立一個 fresh DB 副本 + 獨立 server(thread + 隨機埠)+ client;`tearDown()` 每個 method 完整關閉。測試可單獨執行、互不污染。**所有獨立測試用此基類**
- `ScenarioServerTestCase(unittest.TestCase)`:`setUpClass()` 建立**整個類共享**的一個 DB 副本 + server;`setUp()` 只建立 client、**不重置 DB**;`tearDownClass()` 統一關閉。方法以 `test_01_…` 序號命名保證字母排序即執行順序;失敗連鎖範圍限於該類內。**僅流程相依群組用此基類**(§10 表中以「(順序)」標示)

報告與 runner 契約:

- `write_report(suite, result)`:讀取(或建立)`test-results/report.md`,只重寫 `<!-- suite:{name} -->…<!-- /suite:{name} -->` 區塊與 summary 表對應列;其他套件保留原樣。**無論成功或失敗一律寫入**(失敗資訊是報告的核心價值)
- `run_suite(suite, modules, report=True)`:正式 runner 核心;TextTestRunner(verbosity=2)執行 `modules`、經 `write_report` 寫入 `suite` 區段、回傳 exit code(任一失敗即 1)
- `python -m tests` 參數解析(`tests/__main__.py`):`<level>` = 該層全部模組(寫 report);`all` = 全部五個 suite(寫 report;含瀏覽器套件,需 `--group test`);`<level>.<module>` = 單模組定位執行,**僅 console 輸出、不寫 report**(定位除錯用);無參數 = unit + integration + system(HTTP),寫 report
- **缺 Playwright 的行為**:`all`、`system-browser`、`acceptance` 於 playwright **import、suite discovery 或 Playwright 啟動任一階段**失敗時,不丟裸 traceback —— 印出可操作訊息後以 **exit code 2**(環境設定錯誤,有別於測試失敗的 1)結束:

  ```
  Browser suites require the test dependency group.
  Run: uv run --group test python -m tests all
  ```

## 6. 各層測試內容

### 6.1 Unit(每檔皆無伺服器、無外部檔案)

| 檔案 | 對象 | 測什麼 |
|------|------|--------|
| test_event_rules.py | `release_at` / `is_public` / `display_status` | 真值表:4 角色 × 7 狀態 × `publish_at`/`details_at` 時窗(未到/已過/None)× owner banned/pending × `now` 注入邊界;`release_at` 的 None 與 0 語意 |
| test_uploads.py | `read_form` / `validate_attachment` | in-memory bytes:副檔名/MIME 一致性、Pillow 假圖、像素上限(建構 10M+1 像素 PNG)、pypdf 1–30 頁/加密/非 PDF、5 MiB 邊界(±1 byte)、`UploadProblem` 訊息 |
| test_security.py | `digest` / `valid_password` / `valid_email` / `verify` | SHA-256 摘要確定性與原文不可回推、密碼規則邊界(弱/可接受/CSRF 相容性)、email 格式、argon2 hash/verify 往返與錯誤密碼拒絕 |

### 6.2 Integration(真 SQLite;HTTP 者用 127.0.0.1 隨機埠 + baseline 副本)

獨立測試繼承 `IsolatedServerTestCase`;流程相依群組繼承 `ScenarioServerTestCase`(§10 以「(順序)」標示)。

**責任邊界(2026-10-27 二審修訂):** `test_events_flow.py` 驗證**狀態轉移與權限**,頁面回應只作必要結果驗證(如核准後 200/404);`test_rendering.py` 驗證**頁面模板輸出本身**(HTML 區塊、CSS class、靜態資產、escaped output)。同一 legacy check 若兼具兩種性質,以**主斷言**歸屬分層且只遷移一次 —— `approved_event_detail_renders`(主斷言:核准→公開,屬狀態轉移)與 `editor_template_renders`(主斷言:工作流內頁面可達性)留 `test_events_flow.py`,不入 rendering;§10 已標註。

| 檔案 | 子系統 | 內容摘要(明細見 §10) |
|------|--------|----------------------|
| test_auth.py | 註冊/會話 | 註冊規則、登入、cookie 旗標、CSRF 三態、session rotation/過期/登出、限流、角色登入矩陣、error page 隨認身分切換 |
| test_database.py | 資料庫(無 HTTP) | `initialise` 遷移冪等、legacy schema 升級保留資料、audit 觸發器拒 UPDATE/DELETE、`log()` 寫入、seed 與 `categories.json` 一致 |
| test_evidence_flow.py | 承包商審核 | 上傳驗證矩陣(獨立)、上傳→審核→決策→下載權限(順序) |
| test_events_flow.py | 活動生命週期 | draft/edit/shifts/submit/approve/publish、排程時窗、media 上傳/刪除/rollback/權限、清單排序、預約發佈(原 new_features) |
| test_applications_flow.py | 應徵狀態機 | apply/accept/waitlist/withdraw/confirm/reverse、capacity、聲望計算、跨使用者權限 |
| test_rendering.py | 模板輸出 | 經真 HTTP 驗證頁面渲染:頁面區塊不重複、status CSS class 齊備、靜態資產簽章(webp RIFF);auto-escape 已由 applications flow 的 profile 檢查覆蓋,stored XSS 留在 system posture |

### 6.3 System

| 檔案 | 內容 |
|------|------|
| test_security_posture.py | CSP、Host 偽造 400、path traversal、private 檔案不外洩(3 項)、stored XSS、search SQLi 不損 DB、封鎖撤銷即時 session、audit 不含密碼/raw token |
| test_golden_path.py | 跨子系統順序故事(唯一允許處):访客渲染(首頁/分類/guide/CSS)→ 全角色頁面可達性掃描 → 跨子系統主線(新場景,整合原 tests.py 故事骨架) |
| test_concurrency.py | ThreadPoolExecutor 併發搶最後名額:[303,409] 且僅一列 accepted |
| test_browser.py | **自足 fixture,可獨立執行(三審修訂)**:`ScenarioServerTestCase`,`setUpClass()` 以 baseline 副本 + server + **HTTP 層(非 Playwright)完整流程備料**:owner(jerry)以 multipart 建立含 poster+promo 圖片的 **draft** 活動 → submit → staff(alex)approve(shifts 為未來時段)→ published;volunteer(tim)對其 shift apply。`eid` / media id / `aid` 存為類別屬性。layout 矩陣(4 roles × 2 widths)以 `self.subTest` 參數化,路由 = 固定種子頁面(`/`、`/events/1`、`/staff/contractors/2`、`/staff/evidence`、`/events/new`、錯誤頁)+ fixture 動態頁面(`/events/{eid}`、`/staff/events/{eid}`、`/applications/{aid}/applicant`);**不依賴 acceptance 旅程的任何狀態**。0 console errors;0 failed subresources;失敗時截圖寫 `test-results/*.png`。備料流程遵守 app 規則 —— media 僅可上傳至 draft/rejected 活動(`workflows.editable()`,workflows.py:88),種子活動皆 published(database.py:83),故必須走 draft→approve 完整流程,不得對種子活動直接上傳(該操作得 409,`test_published_images_and_details_immutable` 已驗證)|

### 6.4 Acceptance(tests/acceptance/test_journeys.py)

需求來源 = README/DEVELOPMENT.md 之承諾,每個場景 docstring 標註追溯條目;Playwright + 種子 demo 帳號;只斷言頁面可見文本,不窺 DB。三旅程:

1. **Volunteer 成長**:發現活動 → 應徵 → 候補 → 遞補 → 出席 → 聲望晉級(對應 README 聲望/候補承諾)
2. **Contractor 組織上線**:註冊組織 → 上傳證據 → 審核 → 建立活動(含圖)→ 排程 → 核准 → 公開 → 審applicant → 確認出席(吸收原 browser story 13 項)
3. **Staff 治理**:審核佇列操作 → 封鎖即時生效 → 稽核檢視(吸收 browser staff 段落)

原 browser story 20 項 record 全數保留(重組進三旅程);layout 矩陣與資源檢查留在 system/test_browser.py。

**Acceptance 斷言規則(2026-10-27 二審修訂):**旅程步驟**只斷言 UI 可見結果,不窺 DB**。原 4 項含 DB 查詢的 record 改為 UI-visible 等價斷言:

| 原 record | 原 DB 斷言 | 改為 UI-visible 等價 |
|-----------|-----------|---------------------|
| browser_evidence_reject | `review='rejected'` | contractor 狀態頁顯示 Rejected(且緊接的 resubmit 步驟可達,本身即 rejected 態的功能證明) |
| browser_contractor_approval | `review='approved'` | staff 詳情頁顯示 Approved;後續 submit 成功(pending 無法 submit)為第二重 UI 證明 |
| browser_create_event_with_two_images | `event_media count=2` | 該步驟直接斷言頁面 `.media-grid img` count==2(原後續步驟已如此斷言,前移補齊) |
| browser_full_capacity_rejected_without_partial_change | `status='pending'` | 409 錯誤頁(已有)+ contractor applications 頁顯示 Sam 的申請為 Pending |

DB 層覆蓋不因此流失:`rejected/approved` 狀態已由 integration/test_evidence_flow.py 的 `contractor_rejected_status`、`approval_unlocks_contractor_status` 覆蓋;media 建立已由 `test_four_picture_upload_and_private_access` 覆蓋 —— 無需將 DB 斷言重複遷移到 integration(見 §10 備註)。

**UI 等價的實作要求(三審)**:上表各項必須是「導航至對應頁面 + 斷言」的完整步驟,不得只刪除 DB 查詢:`browser_evidence_reject` 導航至 contractor 狀態/證據頁檢查 `Rejected`;`browser_contractor_approval` 導航至顯示 `Approved` 的頁面;`browser_create_event_with_two_images` 於儲存後導航至含 `.media-grid` 的頁面斷言;capacity conflict 於 contractor applications 頁查找 Sam 的 `Pending`。

## 7. 報告輸出:test-results/report.md

以下為**格式示意,數字非規格**(實際數值由每次執行動態產生):

```markdown
# Test Report

| Level | Modules | Executed | Passed | Failed | Errors | Skipped | Last run (UTC) |
|-------|---------|----------|--------|--------|--------|---------|----------------|
| unit | 3 | <executed> | <passed> | <failed> | <errors> | <skipped> | <timestamp> |
| integration | 6 | … |
| system | 3 | … |            ← 僅 HTTP 三模組(posture/golden/concurrency)
| system-browser | 1 | … |    ← test_browser.py,需 --group test
| acceptance | 1 | … |        ← 需 --group test

<!-- suite:unit -->
## unit
Run: <timestamp> · <passed>/<executed> passed

### test_event_rules.py — <passed>/<executed>
<details><summary>Passed tests</summary>

- test_is_public_true_when_published_and_released
- (…該模組全部通過測試名稱)
</details>

### Failures
- `test_name`:失敗訊息摘要
  ```(traceback code block)```
(無失敗時顯示 none)
<!-- /suite:unit -->

<!-- suite:integration --> … 同結構,內含各模組小節
```

規則:

- **五個 suite**:unit、integration、system(HTTP)、system-browser、acceptance;每個 suite 一個錨點區塊(`<!-- suite:{name} -->…<!-- /suite:{name} -->`),區塊內依模組分小節
- **只有經正式 runner 的「整層執行」(`python -m tests <level>`、`all`、無參數)會寫入/重寫該 suite 區塊**;單模組定位執行與原生 `python -m unittest` 不寫 report
- 套件執行 → 讀現有檔 → 只重寫自己區塊與 summary 列;其他層保留上次結果與時間戳;**runner 失敗時仍然寫入**(failures 區塊即為證據)
- 失敗列測試名稱 + traceback code block;stdout 維持 unittest 原生輸出;exit code 任一失敗即 1
- browser 套件的 Playwright 證據(console errors / failed subresources)併入該套件對應測試的失敗明細;截圖照舊寫 `test-results/*.png`
- 不再輸出任何 per-suite JSON
- `test-results/` 已被 .gitignore 排除(commit 524f988)

## 8. 命令契約(取代舊指令)

**正式命令(唯一 runner,寫 report.md):**

```
uv run python -m tests                                   # 無參數 = unit + integration + system(HTTP)
uv run python -m tests unit                              # 單層
uv run python -m tests integration
uv run python -m tests system
uv run --group test python -m tests system-browser       # Playwright 版面/資源
uv run --group test python -m tests acceptance           # Playwright 旅程
uv run --group test python -m tests all                  # 全部五個 suite
```

**除錯命令(僅 console,不寫 report):**

```
uv run python -m tests unit.test_event_rules             # 單模組定位
uv run python -m unittest tests.unit.test_event_rules    # 原生 unittest;不列為正式報告命令
```

**runner 引數 ↔ suite ↔ 模組對應(report 區段依此寫入):**

| 引數 | suite(report 區段) | 模組 |
|------|--------------------|------|
| `unit` | unit | tests/unit/test_event_rules、test_uploads、test_security |
| `integration` | integration | tests/integration/test_auth、test_database、test_evidence_flow、test_events_flow、test_applications_flow、test_rendering |
| `system` | system | tests/system/test_security_posture、test_golden_path、test_concurrency |
| `system-browser` | system-browser | tests/system/test_browser |
| `acceptance` | acceptance | tests/acceptance/test_journeys |
| `all` / 無參數 | 依上表全部(無參數 = unit+integration+system) | 依上表 |

## 9. 遷移順序(實作計畫須遵守)

1. **建立** `tests/` package + support(client/fixtures/harness)+ report.md 寫入器
2. **逐檔遷移**:workflows → evidence → tests.py → new_features → browser(每遷移一檔即驗證該目標模組全綠)
3. **刪除五個舊檔**(`tests/` package 與 root `tests.py` 不可共存:同名時 package 優先,舊 import 會炸)
4. **更新文檔**(§11)並跑全量驗證(§12)

## 10. Traceability(170 個 legacy traceability items 全數對應,斷言語意不變;遷移後 test method 數以 unittest discovery 實測)

### tests.py(59)→

| 目標 | 個數 | check 名稱 |
|------|------|-----------|
| integration/test_auth.py | 21 | anonymous_dashboard_denied、public_staff_registration_denied、weak_password_denied、volunteer_registration、registration_major_and_Argon2id、SQL_injection_login_cannot_authenticate、wrong_password_logged、actual_login_and_dashboard、session_rotates_after_login、old_anonymous_session_not_authenticated、cookie_HttpOnly_SameSite_local_mode、missing_CSRF_rejected、unicode_invalid_CSRF_rejected、cross_origin_rejected、volunteer_staff_action_denied、contractor_login、Sam_login、staff_login、idle_session_expiry、logout_invalidates_session、login_rate_limit_enforced |
| integration/test_applications_flow.py | 11 | (順序,單一 scenario 類)volunteer_application、duplicate_application_rejected、applicant_acceptance、future_attendance_denied、cross_user_withdrawal_denied、cross_contractor_application_action_denied、nine_verified_events_initially、attendance_confirmation_awards_Senior、duplicate_attendance_denied、reversal_requires_reason、reversal_recomputes_Senior |
| integration/test_events_flow.py | 11 | (順序,單一 scenario 類:contractor 生命週期)cross_contractor_event_publish_denied、pending_contractor_can_draft、pending_contractor_cannot_publish、draft_additional_shift、approved_contractor_can_draft、approved_contractor_can_submit_event、submitted_event_not_public_before_staff_approval、staff_event_approval_queue、staff_approves_submitted_event、approved_event_detail_renders、editor_template_renders |
| system/test_security_posture.py | 11 | search_injection_does_not_damage_DB、stored_XSS_escaped、CSP_disallows_scripts、private_DB_not_served、private_credentials_not_served、source_code_not_served、static_path_traversal_rejected、forged_Host_rejected、ban_requires_reason、ban_revokes_live_sessions、audit_excludes_passwords_and_raw_session |
| system/test_concurrency.py | 1 | concurrent_last_slot_acceptance |
| system/test_golden_path.py | 3 | public_home_renders_in_English、ten_image_categories_present、guide_and_CSS_render(+新增跨子系統主線場景) |
| integration/test_database.py | 1 | audit_update_delete_triggers(層級修正:純 DB 屬 integration,非 unit) |

### tests_evidence.py(42)→ 全部 integration/test_evidence_flow.py

- 獨立類(EvidenceAccessTests 4 + EvidenceUploadValidationTests 10):contractor_evidence_page、staff_evidence_queue、anonymous_evidence_page_denied、volunteer_evidence_page_denied;multipart_CSRF_rejected、multipart_cross_origin_rejected、empty_attachment_rejected、executable_extension_rejected、MIME_mismatch_rejected、fake_PNG_content_rejected、filename_path_rejected、empty_description_rejected、oversize_file_rejected、invalid_requests_leave_no_rows
- 順序類(EvidenceSubmissionFlowTests 28):valid_PNG_submission、random_storage_name、actual_private_file_saved、checksum_recorded、active_staff_assignment、duplicate_pending_submission_denied、duplicate_submission_leaves_one_file、anonymous_download_denied、volunteer_download_denied、other_contractor_download_denied、unassigned_staff_download_denied、owner_download_attachment、assigned_staff_download_attachment、direct_private_storage_URL_denied、unassigned_staff_decision_denied、decision_reason_required、rejection_recorded、contractor_rejected_status、PDF_resubmission_after_rejection、assigned_staff_approval、approval_unlocks_contractor_status、decision_cannot_repeat、approved_account_cannot_resubmit、evidence_access_is_audited、private_filename_not_in_audit、fake_PDF_rejected、JPEG_submission_supported、corrupted_private_file_denied

### tests_workflows.py(33)→

| 目標 | 個數 | 測試名稱 |
|------|------|---------|
| integration/test_events_flow.py | 21 | test_immediate_approval_find_and_details、test_details_schedule_blocks_listing_details_and_apply、test_listing_schedule_blocks_details、test_release_time_passed_opens_both、test_staff_tables_have_labels_and_details、test_undersubscribed_prioritized_over_full_earlier、test_order_uses_nearest_future_not_past_shift、test_four_picture_upload_and_private_access、test_scheduled_image_hidden_until_same_release、test_invalid_picture_rolls_back_draft_and_files、test_failure_after_file_save_rolls_back_file_and_database、test_picture_limit_and_pdf_rejection、test_delete_draft_image_removes_file、test_published_images_and_details_immutable、test_banned_owner_hides_event_and_media、test_image_size_limit_and_bad_extension、test_image_integrity_and_cross_owner_mutation、test_no_future_shifts_excluded_from_find、test_legacy_external_poster_is_a_link_not_blocked_image、test_approve_refuses_expired_or_unverified_event、test_edit_draft_and_shift_then_submit |
| integration/test_applications_flow.py | 4 | test_profile_edit_and_owned_application_permission、test_distinct_completed_events_not_multiple_shifts、test_waitlist_status_both_sides_and_promotion、test_waitlist_does_not_use_capacity |
| integration/test_auth.py | 4 | test_authenticated_error_never_asks_signin、test_guest_error_is_fullscreen_without_sidebar、test_registration_details_are_persisted、test_csrf_and_wrong_role_rejected |
| system/test_golden_path.py | 1 | test_all_role_nav_links_are_pages |
| integration/test_rendering.py | 1 | test_page_sections_are_not_repeated |
| integration/test_database.py | 2 | test_original_database_migration_is_idempotent、test_genuine_legacy_schema_upgrade_preserves_data(層級修正:純 DB 屬 integration,非 unit) |

### tests_new_features.py(13 asserts)→

| 目標 | 個數 | 內容 |
|------|------|------|
| integration/test_auth.py | 3 | 註冊頁 200、contractor 缺組織欄位 400、補齊欄位 303 |
| integration/test_events_flow.py | 8 | (順序,單一 scenario 類:預約發佈)預約活動建立 303、submit 303、公開前 404、staff approve 303、仍 404、status=published 且 details_at > publish_at > now、首頁 priority 標示、dashboard 'My events' |
| integration/test_rendering.py | 2 | contractor-events.webp RIFF 簽章、styles.css 含 7 個 status class |

### tests_browser.py(20 story records + 2 資源 + layout 矩陣)→

| 目標 | 個數 | 內容 |
|------|------|------|
| acceptance/test_journeys.py | 20 | browser_contractor_registration、browser_contractor_login、browser_evidence_upload、browser_staff_login、browser_assigned_evidence_detail、browser_evidence_reject、browser_evidence_resubmit、browser_contractor_approval、browser_create_event_with_two_images、browser_edit_event、browser_submit_event、browser_event_staff_detail_and_approve、browser_search_public_event_and_images、browser_volunteer_login、browser_save_volunteer_profile、browser_volunteer_application、browser_contractor_applicant_profile、browser_waitlisted_status_both_roles、browser_waitlist_promotion、browser_full_capacity_rejected_without_partial_change(重組為三旅程;每旅程可補足缺步,原步驟斷言不刪;**僅 UI-visible 斷言** —— 原 4 項 DB 查詢改為 §6.4 表所列 UI 等價,DB 層覆蓋由 integration 既有測試承接,不重複遷移) |
| system/test_browser.py | 3 | layout 矩陣(subTest 參數化;**自足 HTTP 流程 fixture:draft→media→approve→published 動態備料 + 固定種子頁面,見 §6.3,不依賴 acceptance 狀態**)、browser_no_page_script_errors、browser_no_failed_image_css_script_requests |

## 11. 文檔同步更新

| 檔案 | 變更 |
|------|------|
| AGENTS.md | Commands 區改為 `python -m tests` 契約;gotchas 更新(平面測試檔描述、test-results/ 已 gitignore、report.md 機制、「必須從 root 執行」放寬為檔案讀取錨定) |
| README.md | L95 自動測試表格更新為新樹與命令 |
| DEVELOPMENT.md | L10 測試命令更新 |

## 12. 驗證標準

1. **遷移前基準**:先跑一次現有五檔記錄綠色基準(59/42/33/new_features/browser 全過)
2. **遷移後 traceability**:§10 表 170 個 legacy traceability items 全數可對應到遷移後的 test method(layout 矩陣對應到 subTest case);遷移後各模組 test method 數以 `python -m unittest` discovery 實測並記錄於交付說明
3. **正式命令全綠**:`uv run python -m tests` 全綠(unit+integration+system HTTP);`uv sync --group test` 後 `python -m tests system-browser`、`python -m tests acceptance` 全綠
4. **report.md**:整層執行寫入/更新自己的 suite 區塊、其他區塊保留;單模組與原生 unittest 執行**不**改動 report.md;失敗時 report.md 仍寫入且 exit code 為 1;缺 Playwright 執行瀏覽器套件時印可操作訊息且 exit code 為 2
5. **system-browser 獨立性**:單獨執行 `python -m tests system-browser`(前後皆不執行 acceptance)可全綠;layout 矩陣含 fixture 活動的 media 頁面(圖片 rendering 覆蓋不流失)
6. **單模組除錯命令**:`python -m tests unit.test_event_rules` 可獨立執行(僅 console)
7. **速度**:unit 層 <2s(無 argon2 seeding、無 SQLite 檔案、無伺服器啟動)
8. **無 app 程式碼 diff**(僅測試與文檔變更)

## 13. 風險與對策

| 風險 | 對策 |
|------|------|
| `tests/` package 與 root `tests.py` 共存導致 import 解析到 package | 遷移順序強制:全部內容遷完才刪舊檔;刪檔前不 commit 中間態 |
| 登入限流(8 次/15 分)造成假陽性 | 每測試 fresh baseline 副本,`limits` 表隨副本重置(現行 tests_workflows 模式已驗證) |
| argon2 速度拖慢 seeding | baseline process 級快取,每 process 只 seed 一次 |
| 埠佔用 | `build_server` 已用隨機埠;Isolated 每測試一個 server、Scenario 每類一個 server |
| Windows 路徑分隔 | 一律 pathlib;`__file__` 錨定 |
| Playwright 不在預設 deps | browser/acceptance 為獨立 suite 與命令,需 `--group test`;無參數與 `system` 套件不含瀏覽器模組,預設環境不會因此失敗 |
| 順序類失敗連鎖 | 連鎖範圍限於單一 TestCase 群組內;報告會標明該群組 |

## 14. 程式風格決策

新 `tests/` 統一:單引號、4 空格縮排、無行內註解、模組頂 docstring 一行(仿 tests_workflows.py);與既有 dense 風格的差異以「新檔案新標準」處理,不回頭改動 app 程式碼風格。
