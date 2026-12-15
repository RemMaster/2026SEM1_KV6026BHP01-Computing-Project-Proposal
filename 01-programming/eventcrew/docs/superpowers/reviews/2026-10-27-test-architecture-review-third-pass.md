# 測試架構設計第三次審閱結果

- 審閱日期:2026-10-27
- 審閱對象:`docs/superpowers/specs/2026-10-27-test-architecture-design.md`
- 作者回覆:`docs/superpowers/reviews/2026-10-27-test-architecture-review-second-pass-response.md`
- 對照前次審閱:`docs/superpowers/reviews/2026-10-27-test-architecture-review-second-pass.md`
- 審閱狀態:仍有 1 個 High finding 待修訂

## 審閱結論

作者回覆已正確處理前次的四項問題:

- Acceptance 的 DB 斷言改成 UI-visible 斷言
- system-browser 改為自足 fixture 設計
- 缺少 Playwright 時明確回傳 exit code 2
- `test_events_flow.py` 與 `test_rendering.py` 增加主斷言責任邊界

其中 H1、M3、M4 的處置在架構上可以接受。H2 的目標正確,但目前 spec 中指定的 fixture 建立步驟與 app 實際狀態規則衝突,因此仍不能直接實作。

## Finding

### [High] system-browser fixture 無法依 spec 對 published seed event 1 上傳 media

位置:spec §6.3 `test_browser.py` 條目

spec 指定 system-browser 的 `setUpClass()`:

> 以 baseline 副本 + server + HTTP 層(非 Playwright)備料 —— 登入各角色、對種子活動 1 透過 multipart 上傳 media 並維持 published

但目前 app 的實際規則不允許這個操作:

- `workflows.py:104-107` 的 `/events/{id}/media` 路由先呼叫 `self.editable(eid)`
- `editable()` 只允許 event status 為 `draft` 或 `rejected`
- `database.py:83-84` 建立 seed event 時直接設定 `status='published'`
- 既有 `tests_workflows.py:test_published_images_and_details_immutable` 也明確驗證 published event 上傳回傳 `409`

因此 fixture 以 HTTP 對 `/events/1/media` 上傳，預期會得到 `409`,不會產生 `event_media`。這會使 spec 宣稱的自足 browser layout fixture 無法建立 media 狀態。

#### 建議修正

選擇一個可被實作與驗證的方案,並寫入 spec:

1. **推薦:**fixture 透過 HTTP 建立一個新的 draft event,上傳 media,再以 staff workflow approve/publish;之後使用動態 `event_id`/`media_id`/`application_id`,不可再宣稱所有路由都是固定 seed pages。
2. 若要保留固定 `/events/1`,fixture 可直接以 SQLite/file fixture 建立 event media,但需明確承認這是 database/filesystem preparation,不再是「HTTP 層備料」。
3. 只測固定 seed pages,移除 media-dependent layout route 與原對應 traceability,但這會減少既有 browser 覆蓋,必須更新 §10 與驗證標準。

目前 spec 同時要求「HTTP 層備料」、「seed event 1」、「published」、「media grid 可測」,四者不能在現有 app 規則下同時成立。

## 作者不同看法的評估

### H1: DB 斷言不重複搬到 integration

處置可接受。既有 integration 測試已覆蓋 rejected、approved 與 media 狀態;Acceptance 改測 UI-visible 結果符合分層原則。

實作時仍須確保 UI 等價斷言真的被執行:

- `browser_evidence_reject` 必須導航到 contractor status/evidence 頁面後再檢查 `Rejected`
- `browser_contractor_approval` 必須導航到可顯示 `Approved` 的 staff/contractor 頁面
- `browser_create_event_with_two_images` 必須在儲存後導航到包含 `.media-grid` 的頁面
- capacity conflict 必須在 contractor applications 頁面查找 Sam 的 `Pending`

不能只把 DB 查詢刪除而沒有加入對應 UI navigation/assertion,否則會造成覆蓋下降。

### H2: system-browser 與 acceptance 分離

分離兩個 suite 的架構決定合理,不能依賴跨 process 共用 fixture。問題在於目前 proposed fixture 的 seed event/media 建立方式不可行,不是 suite 分離本身有問題。

### M3: Playwright 缺失時 exit code 2

處置明確且可接受。正式 runner 應在 import、suite discovery 或 Playwright 啟動階段都把 optional dependency failure 轉成相同的可操作錯誤,避免只捕捉最外層 import。

### M4: rendering 與 events flow 的主斷言歸屬

處置可接受。`approved_event_detail_renders` 的主斷言是核准後公開狀態,`editor_template_renders` 的主斷言是 workflow 可達性,留在 events flow 有技術依據。`test_rendering.py` 應只承接頁面結構、CSS、資產與 escaped output。

## 已確認無問題的部分

- `REPO_ROOT` 集中於 `tests/__init__.py`
- SQLite migration/trigger 測試歸 integration
- `IsolatedServerTestCase` / `ScenarioServerTestCase` 分離
- 五個 report suite 與自訂 runner
- `170` 明確定義為 legacy traceability items
- report 範例不再使用固定測試數字
- 缺 Playwright 的 exit code 2 契約

## 建議下一步

在進入 implementation plan 前,只需修訂 system-browser fixture 方案,明確選擇:

- 動態建立 draft → upload → approve/publish 的 HTTP flow;或
- 直接使用 DB/filesystem fixture;或
- 移除 media-dependent layout coverage。

並在 §6.3、§8、§10、§12 同步更新 fixture 路徑、路由 ID 與 traceability 說明。

本文件只保存第三次審閱結果,未修改原始 spec、作者回覆或前兩份審閱文件。
