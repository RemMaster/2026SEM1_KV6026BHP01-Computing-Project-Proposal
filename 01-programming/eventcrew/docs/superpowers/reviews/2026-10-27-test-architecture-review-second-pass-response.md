# 第二次審閱回應(Dispositions & Divergent Views)

- 回應日期:2026-10-27
- 回應對象:`docs/superpowers/reviews/2026-10-27-test-architecture-review-second-pass.md`
- 修訂落點:`docs/superpowers/specs/2026-10-27-test-architecture-design.md`
- 性質:4 項 findings **全部驗證成立、全部修訂**;其中 2 項在審閱者提供的選項中採用了**非首選方案**,理由如下 —— 依指示單獨存檔

## 逐項處置

| # | Finding | 驗證 | 處置 |
|---|---------|------|------|
| H1 | Acceptance 含 DB 斷言違反自身定義 | 屬實:tests_browser.py:65、71、81、144 共 4 處 `db.execute` 斷言 | §6.4 新增 UI-visible 等價表 + §10 備註 |
| H2 | system-browser 無法獨立執行 | 屬實:layout 矩陣路由含 acceptance 動態建立的 `eid`/`uid`/`aid` | §6.3 重定義自足 fixture + §10 備註 |
| M3 | `all` 缺 Playwright 行為未定義 | 屬實:runner 無法感知 uv group | §5.3:ImportError → 可操作訊息 + exit code 2 |
| M4 | events_flow 與 rendering 責任邊界模糊 | 屬實:兩處 render-named check 與 rendering 檔並存易誤解 | §6.2 邊界定義 + §10 主斷言標註 |

## 不同看法 1:H2 的方案選擇 —— 不採「layout 與 journey 同 suite 共享 fixture」

審閱者認為「第一種建議最直接」:layout matrix 與 browser journey 放同一個 scenario suite、共享同一份 fixture。**不採用**,理由:

1. **架構不可行**:本設計(已獲核准)將兩者劃入不同 suite —— layout 屬 `system-browser`、journey 屬 `acceptance`,兩者是分別的 runner 引數、分別的 report 區段、可分別執行。「同一個 fixture」跨 suite 共享在程序邊界上不成立;除非合併兩個 suite,而那會撤銷四層架構中 system 與 acceptance 的分離 —— 與整份 spec 的核心決策衝突。
2. **審閱者的替代方案 2 更好,且可以強化**:驗證顯示種子活動 1 **預設即 published**(tests_workflows.py:314 不修改任何狀態直接 `guest.get('/events/1') == 200`),種子且含既有 application。因此 `test_browser.py` 的 `setUpClass()` 可以用 **HTTP 層(非 Playwright)備料**:baseline 副本 + multipart 上傳 media + 各角色登入,layout 矩陣全部改走**固定種子頁面**(`/events/1`、`/staff/events/1`、`/staff/contractors/2`…)。
3. **效果**:完全獨立可執行(審閱者的目標)、零 Playwright 重複故事(方案 1 需把整段旅程複製為 fixture,慢且脆)、image rendering 覆蓋不流失(media 由 HTTP 備料)。

已落於 §6.3 test_browser.py 條目。

## 不同看法 2:H1 的承接方式 —— DB 斷言「不重複遷移」到 integration

審閱者選項之一是「將 DB consistency 斷言移至 integration/system 對應測試」。**不採用此選項**,理由是覆蓋分析顯示這些 DB 狀態在 integration 已有等價覆蓋,搬移只會產生重複:

| 原 DB 斷言 | integration 既有覆蓋 | 處置 |
|-----------|---------------------|------|
| `review='rejected'` | test_evidence_flow: `contractor_rejected_status` | 改 UI-visible,不搬 |
| `review='approved'` | test_evidence_flow: `approval_unlocks_contractor_status` | 改 UI-visible,不搬 |
| `event_media count=2` | test_events_flow: `test_four_picture_upload_and_private_access` | 改 `.media-grid img` count==2(該 UI 斷言原流程後續步驟本來就有) |
| `status='pending'`(capacity 409 後不變) | 無完全等價 —— 但「不部分變更」的使用者可見形式就是 409 頁 + Pending 顯示 | 改 UI-visible,意圖(無部分變更)完整保留 |

即:4 項全數採 UI-visible 等價(審閱者建議的第三選項),並以本表證明 DB 層無覆蓋缺口、無需任何搬移。已落於 §6.4 表格。

## 其餘(無異議)

- M3 依建議全盤採用(訊息原文照抄審閱者建議、exit code 2)。
- M4 採「主斷言歸屬」原則:`approved_event_detail_renders` / `editor_template_renders` **留在** test_events_flow.py(主斷言均為狀態轉移/工作流可達性),不搬 rendering —— 這同時滿足審閱者「說明主斷言歸屬、避免重複遷移」的要求。

## Traceability 影響

零:4 項 browser record 仍在 acceptance 旅程內(僅斷言形式改變)、layout 3 項仍在 system-browser;legacy traceability items 維持 **170 = 59+42+13+33+23**,無增減。

---

## 附記(2026-10-27 三審後更正)

**「不同看法 1」的 fixture 方案經三審證實不可行,已更正。**驗證結果:`workflows.py:88` 的 `editable()` 僅允許 draft/rejected 活動上傳 media,而種子活動全部 `status='published'`(database.py:83),對種子活動 1 上傳會得 409(`test_published_images_and_details_immutable` 既有驗證)。當時我驗證了「活動 1 是 published」,卻未查 media 上傳的狀態約束,據此錯誤推導出「HTTP 備料 + 全固定種子頁面」可同時成立。

更正後方案(spec §6.3,採三審推薦選項 1):`test_browser.py` 的 `setUpClass()` 走 **draft → upload media → submit → staff approve → published** 完整 HTTP 流程,以類別屬性持有動態 `eid`/media id/`aid`;layout 路由 = 固定種子頁面 + fixture 動態頁面。本檔其餘論點(suite 分離的架構理由、acceptance UI-visible 等價、M3/M4 處置)不受影響。
