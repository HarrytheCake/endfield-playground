# PR Description 草稿：佈局視角縮放、刪除、管線樣式、拿取（W1130-H1）

以下內容可直接複製進 GitHub PR 描述欄。

---

## Summary

分支 `dev/cake1130` → `master`。W1130-H1（V5）。工單五步做到第 4 步＋第 5 步的缺電；**第 5 步的 `rotation` 停在未接**（原因見下）。

**與 `dev/cake1130_integration` 的關係：** 該分支以本分支為底，再帶入 shirone／toby／goodmorning 的分支並對齊設計稿（含接上 `rotation`），另開 PR（描述在該分支的 `docs/harry/PR_DESCRIPTION_1205_integration.md`）。建議先合本 PR，integration 的 PR 就只剩對稿部分。

- **滾輪縮放：** 畫布聽 wheel，以游標為錨點呼叫既有 `useGridViewport.zoomBy`；一格滑鼠滾輪約 1.1 倍，觸控板小量滾動按比例縮放；擋下頁面捲動
- **刪除設備：** 選中設備後按 Delete（沿用可設定的 `deleteSelection`）或 Backspace（固定鍵，輸入框內不觸發）呼叫 `layoutStore.removeDevice`，成功後清除選取、左側卡片關閉；可 Ctrl+Z 復原
- **管線樣式：** 正式管線改掛 `PipelineShape`（`waypoints`、`kind`＝`media`、`cellSize`），不再是綠色折線加圓點；拉線草稿維持原樣
- **拿取：** 武裝中游標所在格顯示半透明設備外形（沿用拖曳的 70% 不透明＋藍色遮罩），不能放的位置改為紅色遮罩；放下一台後自動解除拿取（取代原本的連續落子，依 11/29 會議）
- **缺電：** 全場總供電小於總耗電時，`power > 0` 的設備傳 `:unpowered="true"`，`DeviceShape` 顯示電池圖示

**管線刪除停在沒有選取：** 畫布目前沒有管線選取狀態，本 PR 只刪得到選中的設備（管線選取排 12/13）。

## 變更檔案

| 檔案 | 變更 |
|------|------|
| `src/editor/layout/LayoutView.vue` | wheel 處理、刪除（`deleteSelection`＋固定 Backspace）、拿取預覽狀態與 `canPlaceDevice` 預檢、落子成功後 `disarm()`、缺電設備集合；`pointerCell` 參數放寬為只需 `clientX`／`clientY` |
| `src/editor/layout/GridCanvas.vue` | 管線改掛 `PipelineShape`（移除 `pipelinePath`）；新增 `unpoweredDeviceIds`、`placementPreview` 兩個 prop；`DeviceShape` 傳 `unpowered` |
| `src/composables/useKeybinding.ts` | `isTypingTarget` 加 `export`，讓固定 Backspace 沿用同一個「正在打字」判斷（只改這一個字） |

未改：`DeviceShape.vue`、`PipelineShape.vue`、`Electric.vue`、`MainLayout.vue`、`layoutStore`、`editorStore.disarmPlacement`。

## 範圍外／停點

- **`rotation` 未接（工單第 5 步）：** master 的 `DeviceShape` 還沒有 `rotation` prop；MBD 的版本在 `dev/MBD`（尚未開 PR），以「傳入寬高的中心」旋轉。照工單傳旋轉後寬高會轉兩次，傳原始寬高則外形偏離佔格，需與 MBD 對齊契約後再接。`deviceSizes` 上「尚未處理旋轉」的註解因此保留
- **`removeDevice` 保留管線：** L1 既有行為，刪設備後相連管線變成斷線並顯示驚嘆號
- **缺電是全場比較：** 不判斷個別設備是否在供電範圍內（工單指定，不新增電力偵測器）
- **拿取預覽固定 rotation 0：** 與目前落子一致；拿取中旋轉不在本工單

## 已知問題（未改）

- **淺色主題下 `PipelineShape` 素材偏淡、`DeviceShape` 外框看不見：** 素材與元件配色，本週凍結
- **另含兩個非功能 commit：** `SESSION_HANDOFF.md` 改為本機檔並加入 `.gitignore`；新增 `docs/harry/FIGMA_MAPPING.md`（Figma 設計稿與程式元件對照表，供各位實作 UI 時查 frame 與動畫）

## 驗證

- `pnpm type-check`／`pnpm lint-check`／`pnpm format-check`／`pnpm test`：全過（63 個測試檔、1105 個測試；2026-12-05 push 前於最新 `upstream/master` `497f95d` 上重跑）
- 用 Edge 在 `pnpm dev` 實測（1600×900）：
  - 點工具列「精煉爐」→ `aria-pressed=true`；游標移到畫布 → 藍色預覽（`data-valid=true`）；點擊放下 → 設備寫入、`aria-pressed=false`、預覽消失
  - 再拿一次移到已放設備上 → 紅色預覽（`data-valid=false`）
  - 兩台精煉爐、供電 0 kW／耗電 10 kW → 兩台都顯示電池圖示
  - 以 store 加一條帶轉角的傳送帶 → 1 個 `pipeline-shape`、10 塊素材、舊綠色 `<path>` 為 0；斷線驚嘆號位置不變
  - 滾輪向上 3 格 → `scale(1.331)`，offset 與游標錨點換算一致；向下 → 縮小；頁面 `scrollY` 維持 0
  - 選取設備按 Delete → 設備 2→1、卡片關閉；Ctrl+Z → 回到 2；在搜尋框打字時按 Backspace → 只刪文字、設備不變；選取後按 Backspace → 設備 2→1
  - console 無錯誤

## 對應文件

| 文件 | 連結 |
|------|------|
| 工單 | [W1130-H1_canvas_zoom_delete_pipeline.md](../work_dispatch/harry/1130/W1130-H1_canvas_zoom_delete_pipeline.md) |
| 週總表 | [WEEK_20261130.md](../work_dispatch/WEEK_20261130.md) v1.0 |
| 計畫 | [PLAN_canvasZoomDeletePipeline.md](./PLAN_canvasZoomDeletePipeline.md) |
| 設計稿對照 | [FIGMA_MAPPING.md](./FIGMA_MAPPING.md) §3（落子預覽 `2570:424`、電池 `2573:501`、管線 `2913:109`） |
