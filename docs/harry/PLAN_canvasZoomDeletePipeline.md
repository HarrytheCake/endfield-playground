# PLAN：W1130-H1 佈局視角：縮放、刪除、管線樣式、拿取

**工單：** [W1130-H1_canvas_zoom_delete_pipeline.md](../work_dispatch/harry/1130/W1130-H1_canvas_zoom_delete_pipeline.md)｜週總表：[WEEK_20261130.md](../work_dispatch/WEEK_20261130.md)｜驗收：V5（12/06）
**分支：** `dev/cake1130`（自 `upstream/master` `497f95d`）
**設計稿對照：** [FIGMA_MAPPING.md](./FIGMA_MAPPING.md) §3

---

## 1. 範疇判定

| 檔案 | 層 | 本次動作 |
|------|----|----------|
| `src/editor/layout/LayoutView.vue` | L2 | 滾輪、刪除快捷鍵、拿取預覽狀態、放下後解除、缺電判定 |
| `src/editor/layout/GridCanvas.vue` | L2（展示畫布，不讀 store） | 改掛 `PipelineShape`、新增拿取預覽 prop、傳 `unpowered` |
| 對應測試 | — | 補 `LayoutView`／`GridCanvas` 案例 |

**不碰（工單 §2）：** `DeviceShape.vue`／`PipelineShape.vue`／`Electric.vue` 內部、`MainLayout.vue`、`layoutStore` 簽名、多選 store、管線選取。

## 2. 既有介面盤點

- `useGridViewport`：`zoomBy(anchor, factor)`，倍率限制 0.25–4；`LayoutView` 目前只取 `panBy`／`screenToCell`
- `layoutStore.removeDevice(id)`：L1 高階 action，自帶歷史；**管線保留、變成斷線**（不連帶刪管線）
- 快捷鍵：`keybindingStore` 已有 `deleteSelection`（預設 `Delete`）。舊世界 `useShortcuts.ts`（App 層）也聽它，但只讀舊 `selectionStore`，正式頁永遠為空，不會互相干擾
- `PipelineShape`：props `waypoints: Position[]`（可變型別）、`kind`、`cellSize`；以格左上角定位每塊素材，與目前格線一致
- `usePlacementIntent()`：`armedMachineId`、`disarm()`
- `flowStore.totalPowerSupply`／`totalPowerDemand`；機器定義有 `power`
- `DeviceShape`（master）：有 `unpowered`、`dragging`；**沒有 `rotation`**。MBD 的 `rotation` 在 `upstream/dev/MBD`（`3bcb02a`，12/01），尚未開 PR

## 3. 設計（依工單順序）

1. **滾輪縮放：** 容器 `@wheel.prevent`，錨點用游標在 viewBox 的位置，倍率 `exp(-deltaY × k)`，一格滑鼠滾輪約 1.1 倍（觸控板小量 delta 也平順）。縮放中的連線草稿與拖曳預覽沿用既有「以螢幕座標重算」機制
2. **刪除設備：** `onComboTriggered('deleteSelection')` 呼叫 `layoutStore.removeDevice(selectedDeviceId)`，成功後 `emit('select-device', null)` 清掉選取。拖曳、拉線、設定面板開啟時不執行。Backspace 見 §5-1。PR 寫明「管線刪除停在沒有選取」
3. **管線樣式：** `<path>`＋圓點換成 `<PipelineShape :waypoints :kind="pipeline.media" :cell-size>`；waypoints 以 computed 複製成可變陣列，避免每次重繪重建。草稿折線不動
4. **拿取：** 武裝中記錄游標格，`GridCanvas` 新增 `placementPreview` prop，在該格畫半透明 `DeviceShape`（沿用拖曳的 70% 不透明＋藍色遮罩）。放置成功後 `disarm()`，覆寫原本的連續落子。對應稿：`2570:424` Equipment placement block
5. **DeviceShape 兩個值：**
   - `unpowered`：`LayoutView` 依 `totalPowerSupply < totalPowerDemand` 算出 `power > 0` 的設備集合，傳給 `GridCanvas` 再傳 `DeviceShape`。對應稿：`2573:501` 電池圖示
   - `rotation`：見 §5-2

## 4. 明確排除

- 管線選取與刪除、多選、框選（12/13）
- 工具列點機器開啟物件資訊卡（`FIGMA_MAPPING.md` 已記錄，非本工單）
- 改 `editorStore.disarmPlacement`（舊殼）

## 5. 決策（使用者 2026-12-05 確認）

1. **Backspace：** 另加固定 Backspace 監聽（比照 `useShortcuts` 的固定 Escape），輸入框內不觸發；Delete 仍走可設定的 `deleteSelection`
2. **rotation：** 本輪不做，PR 寫停點。原因：MBD 版 `DeviceShape` 以「傳入寬高的中心」旋轉，照工單傳旋轉後寬高會轉兩次、傳原始寬高則偏離佔格；需與 MBD 對齊契約，且其 PR 尚未合入。`deviceSizes` 的「尚未處理旋轉」註解一併保留
3. **拿取預覽：** 不能放的位置顯示紅色遮罩（沿用 `canPlaceDevice` 預檢），可放時為藍色
