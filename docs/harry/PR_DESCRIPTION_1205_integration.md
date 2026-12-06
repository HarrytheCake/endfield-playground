# PR Description 草稿：W1130-H1 佈局視角＋正式頁對齊設計稿（`dev/cake1130_integration`）

以下內容可直接複製進 GitHub PR 描述欄。

---

## Summary

分支 `dev/cake1130_integration` → `master`。內容分兩部分：

1. **W1130-H1（V5）：** 滾輪縮放、刪除設備、管線改掛 `PipelineShape`、拿取預覽、缺電標示、傳入旋轉
2. **工單外，對齊設計稿 sample `3650:132`：** 頂欄、物件資訊卡改掛 `MachineCard_1204`、畫布配色、群組選取、收合三角形與滑動動畫等

**W1130-H1 的縮放、刪除、管線、拿取、缺電已以 #103（`dev/cake1130`）合入 master**；2026-12-06 已 merge 最新 master（含 #103、#104、#105），本 PR 的 diff 只剩第 2 部分、H1 之上的延伸（旋轉、管線彎道、群組選取）與下表兩個分支。

**本 PR 一併帶入兩個尚未合入 master 的分支**（先 merge 進來，才能在同一畫面對稿）：

| 分支 | 作者 | 內容 |
|------|------|------|
| `dev/shirone1115`（#101） | shirone | `MachineCard_1204`（一般／取貨口／存貨口卡片）、`MachineCard` 拉伸與配方列調整 |
| `dev/GoodMorning`（未開 PR） | goodmorning | `DeviceShape` 旋轉與 stories（原為角度制，本 PR 已改為步數，見「風險」第 1 點） |

原本帶入的 `dev/toby` 已以 #104 合入 master（同一個 commit `c22752c`），不再列入。#101 依 review 修改後，本分支會再 merge 一次同步；若想先合 #101，本 PR 可在其後 rebase。

### W1130-H1

- **滾輪縮放：** 以游標為錨點呼叫 `useGridViewport.zoomBy`，一格約 1.1 倍，擋下頁面捲動
- **刪除設備：** 選中設備後 Delete（`deleteSelection`）或 Backspace（固定鍵，輸入框內不觸發）呼叫 `layoutStore.removeDevice`，可 Ctrl+Z 復原。**管線刪除停在沒有選取**（管線選取排 12/13）
- **管線樣式：** 正式管線改掛 `PipelineShape`；端點接埠時依埠朝向畫彎道（`getPipelineTiles` 新增 `ends` 參數）
- **拿取：** 武裝中顯示佔格預覽，不能放時標紅；放下一台後自動解除（依 11/29 會議）
- **缺電：** 全場總供電小於總耗電時，`power > 0` 的設備顯示電池圖示
- **旋轉：** `GridCanvas` 傳原始寬高＋`rotation`，拖曳與警示遮罩用旋轉後佔格。`rotation` 一律為 0–3 步數，見「風險」第 1 點

### 對齊設計稿（工單外）

- **頂欄：** 新 L3 `AppHeader`（`2067:78`），`Navbar` 改為接線：設定、匯入（`parseBlueprint` 驗證後 `loadSnapshot`）、匯出藍圖 JSON、區域下拉、復原／重做、取景框重置視角、縮放滑桿。頂欄浮在畫布上，右欄延伸到頂端。選取／平移／管線三顆工具鈕與檔名標籤移除（改用空白鍵、中鍵與 P 鍵）
- **物件資訊卡：** 正式頁改掛 `MachineCard_1204`，依設備性質選一般／取貨口／存貨口卡片（`toMachineCardProps.ts`）；取貨口點選素材寫入 `setDevicePrimaryOutput`，取代 `SourceOutputPanel` 下拉；配方物品帶遊戲圖示（`itemIcons.ts`）
- **圖示：** 新腳本 `docs/harry/scripts/fetch-item-icons.mjs` 從 AKEdata 抓 99 張物品圖＋`icon-map.json`，以及 8 張物流元件圖（分流器、匯流器、物流橋、准入口與管道版）；`DeviceShape` 頭像改讀 `src/assets/machines/<id>.webp`
- **畫布：** 底色 `#3C3C3C`、格線 `#595757`、基地框白色虛線 7/7；埠點只在游標所在設備與拉線時顯示；警示紅底改鋪在設備下層
- **工具列：** 橫跨畫布與右欄、疊在右欄之上；右欄以 padding 讓出面板高度
- **群組選取：** 右鍵拖曳框選（一台走單選、多台為畫布本地群組，不建 store）；群組可拖曳、按 R 繞外框中心旋轉、Delete 整組刪除，皆一次歷史；拖曳中按 R 繞按住的格旋轉，放開一次提交。幾何在 `groupTransform.ts`
- **收合：** 物件資訊卡與產線總覽改用黃色三角形收合（新 L3 `CollapseTriangle`），300ms ease-out 滑動

## 變更檔案（本人 commit）

| 層 | 檔案 | 變更 |
|----|------|------|
| L1 | `src/store/layoutStore.ts`、`src/types/layout.ts` | 新增 `transformDevices`／`removeDevices`：整批驗證、一次歷史，任一台 invalid 時整批不寫；管線行為與 `moveDevice`／`removeDevice` 一致 |
| L1 | `src/utils/layout/pipelineTiles.ts` | `getPipelineTiles` 新增 `ends` 參數 |
| L2 | `src/editor/layout/LayoutView.vue` | 縮放、刪除、拿取預覽、缺電集合、管線端點方向、群組選取／拖曳／旋轉 |
| L2 | `src/editor/layout/GridCanvas.vue` | 掛 `PipelineShape`、傳 `rotation`／`unpowered`／`selected`；`deviceDragPreview` 改陣列；新增 `placementPreview`、`unpoweredDeviceIds`、`selectedDeviceIds`、`selectionBox`；配色 |
| L2 | `src/editor/layout/groupTransform.ts`（新） | 群組外框、繞中心／指定格旋轉 |
| L2 | `src/editor/layout/viewportControls.ts`（新） | 讓頂欄控制畫布視角 |
| L2 | `src/editor/navbar/Navbar.vue` | 改為 `AppHeader` 的接線層 |
| L2 | `src/app/layouts/MainLayout.vue` | 頂欄／工具列／右欄版面、掛 `MachineCard_1204`、收合狀態與滑動 |
| L2 | `src/app/layouts/toMachineCardProps.ts`（新）、`itemIcons.ts`（新）、`toMachineCardFormulas.ts` | 卡片 props 轉接、物品圖查表 |
| L2 | `src/composables/useKeybinding.ts` | `isTypingTarget` 加 `export` |
| L3 | `src/components/AppHeader/Index.vue`（新）、`src/components/CollapseTriangle/Index.vue`（新） | 頂欄、收合三角形 |
| L3 | `src/app/MachineCard_1204/Index.vue`、`types.ts`、`src/app/MachineCard/Button.vue` | 卡片新增 `collapsed` prop 與 `expand` 事件；三角形 `flipped` |
| L3 | `src/editor/layout/shapes/DeviceShape.vue`、`PipelineShape.vue` | 頭像讀機器圖；彎道方向 |
| 資產 | `src/assets/items/*`（新）、`src/assets/machines/*`（8 張新） | 物品圖、物流元件圖 |
| 文件 | `docs/harry/FIGMA_MAPPING.md`（新）、`PLAN_canvasZoomDeletePipeline.md`、本檔 | 設計稿對照表、計畫 |
| 設定 | `.gitignore`、刪 `docs/harry/claude/SESSION_HANDOFF.md` | handoff 改為本機檔 |

測試：`groupTransform.test.ts`、`layoutStore.batch.test.ts`（新）、`pipelineTiles.test.ts`、`toMachineCardFormulas.test.ts`、`toolbarMachines.test.ts`。

## 改到其他人的檔案（請各位 review）

| 誰 | 檔案 | 改了什麼 |
|----|------|----------|
| dernoson | `layoutStore.ts` | 新增 L1 批次 action `transformDevices`／`removeDevices`（群組操作需要一次歷史；`editorStore` 簽名未動） |
| shirone | `MachineCard_1204/Index.vue`、`types.ts`、`MachineCard/Button.vue` | `collapsed` prop、`expand` 事件、`Button` 的 `flipped`；`maxHeight` prop（顯示高度與拉伸上限，由 `MainLayout` 依工具列給定） |
| toby | `MainLayout.vue` | 工具列與右欄版面、總覽開關改 `CollapseTriangle` 並移到 workspace 層（放在右欄內時，展開狀態會被右欄左側 14px 攔截點擊）；物件資訊卡貼齊畫面左緣、高度停在工具列上方；`.area-workspace` 加 `overflow: clip`，修右欄展開時短暫出現橫向捲軸 |
| MBD | `GridCanvas.vue`、`DeviceShape.vue` | `deviceDragPreview` 改陣列；新增 `selectedDeviceIds`／`selectionBox`；`DeviceShape` 頭像讀機器圖 |
| goodmorning | 圖示腳本、`src/assets/machines/`、`DeviceShape.vue`、`DeviceShape.stories.ts`、`ToolbarPanel.vue`、`toolbarMachines.ts` | 8 張物流元件圖（G1 範圍）；`DeviceShape` 的 `rotation` 由角度改為 0–3 步數，stories 一併改；工具列機器圖改用去掉底部淡出的 `src/assets/machines/toolbar/*.webp`（35 張，`fetch-factory-machine-craft-table.mjs --toolbar-icons` 產生），底座實心疊在黃色底線上並裁在底線下緣 |

## 風險

1. **`rotation` 改為步數制：** 週總表契約定 `rotation` 為 `0|1|2|3`（步數）、寬高傳原始格數。帶入的 goodmorning 版 `DeviceShape` 原本收角度（0/90/180/270），本 PR 已改成收 `Rotation`（0–3，與 `PlacedDevice.rotation` 同型別），`GridCanvas` 直接傳 `device.rotation`、不再 ×90；stories 一併改用步數。外形與埠位算法未變，Edge 實測 6×4 灌裝機四個方向寬高對調正確。與 MBD 的 `dev/MBD`（同為步數制、未開 PR）方向一致；goodmorning 之後若再改 `DeviceShape` 請沿用步數
2. **帶入他人未合入分支：** 合入本 PR 等於一起合入 `dev/shirone1115`（`85db0e3`，#101 尚有 review 待修）、`dev/GoodMorning`（`abf80f7`）當下的內容
3. **`SourceOutputPanel` 已不在正式頁：** 檔案保留未刪，由取貨口卡片取代
4. **頂欄移除工具鈕：** 選取／平移／管線改用空白鍵、中鍵、P 鍵；沒有按鈕入口

## 範圍外／待決定

- 管線選取與刪除（排 12/13）
- 單選按 R 仍以左上角為基準旋轉（沿用原行為），群組與拖曳中則繞中心／按住的格旋轉，手感不同
- 卡片與總覽滑動用 ease-out（依稿），工具列本身是 ease-in-out
- 產線總覽的收合三角形稿上沒有（比照工具列自做）；取景框鈕語意、預設格子 28px 與稿 45px 的差異，待 paper 確認
- 卡片「目前配方／輸入物品」等逐台資料要等引擎提供；產線總覽黃色進度條（toby）；工具列「功能」分類（goodmorning）

## 已知問題（未改）

- 淺色主題下 `DeviceShape` 外框看不見、`PipelineShape` 素材偏淡（正式畫布已改固定深色底，主畫面不受影響）
- 範例場景未接料時，警示紅底會蓋滿多數設備（稿只標在錯誤設備上）
- 管線彎道素材本身看起來模糊，與稿相同

## 驗證

- `pnpm type-check`／`pnpm lint-check`／`pnpm format-check`／`pnpm test`：全過（65 個測試檔、1124 個測試；2026-12-06 merge 最新 master 後重跑）
- Edge 在 `pnpm dev` 實測：
  - W1130-H1：拿取預覽與標紅、放下後解除、缺電電池圖示、管線素材、滾輪縮放錨點、Delete／Backspace 刪除與 Ctrl+Z、輸入框內 Backspace 不刪設備；console 無錯誤
  - 1920×1080 截圖對照 sample `3650:132`，差異整理在 `FIGMA_MAPPING.md`
  - 群組：右鍵框選、整組拖曳、R 旋轉、Delete 整組刪除與復原
  - 收合：物件資訊卡與產線總覽的展開／收起與三角形位置

## 對應文件

| 文件 | 連結 |
|------|------|
| 工單 | [W1130-H1_canvas_zoom_delete_pipeline.md](../work_dispatch/harry/1130/W1130-H1_canvas_zoom_delete_pipeline.md) |
| 週總表 | [WEEK_20261130.md](../work_dispatch/WEEK_20261130.md) |
| 計畫 | [PLAN_canvasZoomDeletePipeline.md](./PLAN_canvasZoomDeletePipeline.md) |
| 設計稿對照 | [FIGMA_MAPPING.md](./FIGMA_MAPPING.md)（sample `3650:132`、頂欄 `2067:78`、落子預覽 `2570:424`、電池 `2573:501`、框選 `2570:421`、管線 `2913:109`） |
