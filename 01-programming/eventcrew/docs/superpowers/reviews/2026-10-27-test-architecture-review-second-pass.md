# 測試架構設計第二次審閱結果

- 審閱日期:2026-10-27
- 審閱對象:`docs/superpowers/specs/2026-10-27-test-architecture-design.md`
- 對照前次審閱:`docs/superpowers/reviews/2026-10-27-test-architecture-review.md`
- 審閱狀態:仍有待修訂項目

## 審閱結論

前次審閱提出的 10 項問題已在 spec 中獲得對應修訂,包括:

- 正式命令統一經過自訂 runner
- SQLite migration/trigger 測試移至 integration
- 模板輸出改由 HTTP rendering integration 覆蓋
- 明確區分 `IsolatedServerTestCase` 與 `ScenarioServerTestCase`
- `REPO_ROOT` 集中於 `tests/__init__.py`
- 明確定義五個 report suite
- `170` 改為 `legacy traceability items`
- report 範例改用動態 placeholder

本次仍發現 2 個 High 與 2 個 Medium finding。修正前不建議進入實作規劃。

## Findings

### [High] Acceptance 層包含資料庫斷言,違反自身分層定義

位置:spec §6.4、§10 的 `tests_browser.py` traceability mapping

spec 將 Acceptance 定義為:

> 只斷言使用者可見行為,不窺 DB

但目前 `tests_browser.py` 的既有 browser records 包含直接資料庫查詢:

```python
check(db.execute('SELECT review FROM users ...').fetchone()[0] == 'rejected')
check(db.execute('SELECT review FROM users ...').fetchone()[0] == 'approved')
check(db.execute('SELECT count(*) FROM event_media ...').fetchone()[0] == 2)
check(db.execute('SELECT ...').fetchone()[0] == 'pending')
```

涉及的既有檢查包括:

- `browser_evidence_reject`
- `browser_contractor_approval`
- `browser_create_event_with_two_images`
- `browser_full_capacity_rejected_without_partial_change`

但 §10 又要求全部 20 個 browser story records 遷移至 `acceptance/test_journeys.py`,因此會把 DB 斷言帶入 Acceptance。

#### 建議

- Acceptance 只保留使用者可見斷言。
- 將 DB consistency 斷言移至 integration/system 對應測試。
- 或將原斷言改成 UI-visible 結果:
  - rejection status 顯示為 `Rejected`
  - contractor status 顯示為 `Approved`
  - event 頁面顯示兩張圖片
  - capacity conflict 顯示錯誤頁且 application 仍顯示 `Pending`

§10 應明確列出:

```text
acceptance/test_journeys.py:
只保留 UI-visible assertions

integration/system:
承接原 browser flow 中的 DB consistency assertions
```

### [High] `system-browser` 無法獨立執行

位置:spec §6.3、§8、§10 的 browser mapping

spec 提供獨立命令:

```text
uv run --group test python -m tests system-browser
```

但目前 browser layout 測試依賴前面的 story flow 先建立:

- contractor account
- approved event
- event media
- application
- applicant profile
- event id
- contractor user id

原始 `tests_browser.py` 是單一順序 flow,layout matrix 在 story flow 之後執行。若遷移後只執行 `system/test_browser.py`,上述資料可能不存在,測試無法成立。

#### 建議

`system/test_browser.py` 必須擁有自己的可重複 fixture,例如在 `setUpClass()` 建立完整 browser state,包括 event、media、application 與各角色 session。

可接受的替代方案:

1. 將 layout matrix 與 browser journey 放在同一個 scenario suite,由同一個 fixture 建立資料。
2. 改用 seeded baseline 中已存在的固定頁面,不依賴動態 event/applicant id。

目前的獨立命令設計下,第一種建議最直接。

### [Medium] `all` 命令的 optional Playwright dependency 行為未完全定義

位置:spec §5.3、§8

spec 定義:

```text
uv run --group test python -m tests all
```

但 `tests/__main__.py` 無法直接知道呼叫者是否使用了 `uv run --group test`。因此以下命令也會嘗試執行 browser/acceptance:

```text
uv run python -m tests all
```

在缺少 Playwright 時可能直接產生 import traceback。

#### 建議

明確要求 `all` 必須在 test dependency group 下執行,並在 runner 捕捉 `ImportError`,輸出可操作訊息:

```text
Browser suites require the test dependency group.
Run: uv run --group test python -m tests all
```

同時定義缺少 optional dependency 時的 exit code,建議使用 exit code 2 表示環境設定錯誤。

### [Medium] `test_events_flow.py` 與 `test_rendering.py` 的責任邊界仍不清楚

位置:spec §6.2、§10 的 `tests.py` 與 `tests_workflows.py` mapping

目前以下檢查被放在 `test_events_flow.py`:

- `approved_event_detail_renders`
- `editor_template_renders`

但 §6.2 又將 `test_rendering.py` 定義為模板輸出測試,並放入:

- `test_page_sections_are_not_repeated`
- `contractor-events.webp` 資產檢查
- `styles.css` status class 檢查

這會讓 rendering 責任分散,且沒有說明哪些是 workflow assertion,哪些是 HTML rendering assertion。

#### 建議

明確定義:

```text
test_events_flow.py:
狀態轉移與權限;頁面只作必要結果驗證

test_rendering.py:
頁面模板、HTML 區塊、CSS、靜態資產、escaped output
```

若一個 legacy check 同時驗證 workflow 狀態與頁面輸出,應在 traceability 中說明主斷言歸屬,並避免同一檢查被重複遷移。

## 已確認修正的項目

以下前次 findings 已完成修訂:

- 正式 runner 與 `report.md` 寫入契約
- `database.py` integration 分層
- template 測試改為 HTTP rendering integration
- `REPO_ROOT` 只在 `tests/__init__.py` 定義
- isolated/scenario server fixture
- 五個 report suite 的 mapping
- report 範例使用動態 placeholder
- `170` 明確標示為 legacy traceability items
- runner 失敗時仍寫入 report

## 建議修訂順序

1. 重新分配 browser story 中的 DB assertions,使 Acceptance 僅保留 UI-visible assertions。
2. 為 `system-browser` 定義獨立且可重複建立資料的 fixture。
3. 定義 `all` 在缺少 Playwright 時的錯誤訊息與 exit code。
4. 在 traceability 中明確劃分 `test_events_flow.py` 與 `test_rendering.py` 的主斷言責任。

本文件只保存第二次審閱結果,未修改原始 spec。
