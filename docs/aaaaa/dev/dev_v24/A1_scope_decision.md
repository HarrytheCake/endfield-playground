# V24-A1 — 開版與範圍

**對應工項：** V24-A1
**狀態：** `[x]` 已開版（2026-12-06）
**日期：** 2026-12-06
**開發分支：** `dev/aaaaa1130-v24`（自 `origin/master` `497f95d` 新開）
**正式依據：** [W1130-A0](../../../work_dispatch/aaaaa/1130/W1130-A0_item_summary_and_recipe.md)、[WEEK_20261130](../../../work_dispatch/WEEK_20261130.md) v1.0、[todolist_v24](../todolist_v24.md)

> **執行計畫：** 本檔所屬之 `todolist_v24`＋`dev_v24/` 即為本版 aaaaa 執行計畫檔。

---

## 1. 背景

### 1.1 為什麼要這一版

11/29 驗收這條線：出貨口（源礦）→ 粉碎機 → 存貨口。右側把源礦的生產顯示成有限速率，也把源石粉末進存貨口算成消耗。會議要的是：源礦生產為無限，源石粉末消耗為 0。另外，點粉碎機時卡片要知道目前在跑哪一條配方。匹配已經在引擎裡，結果沒有送出 `flowStore`。

依既有節奏，aaaaa 每週一張 A0 對一個版號。V23 是 D5 文件，本週開 V24，做這張純函式。

### 1.2 master 現況（查證基準 `origin/master` `497f95d`）

| 項 | 結論 | 出處 |
|----|------|------|
| 匹配 | `propagateFlows` 已用機器與實際輸入寫入 `node.recipeIndex` | `useFlowEngine.ts` 約 981–996 行 |
| 送出 | `FlowEngineResult` 沒有每台設備的配方。`flowStore` 讀不到 | `src/types/flow.ts`、`flowStore.ts` |
| 產耗表 | `calcItemSummary` 把每個節點的產出、投入都加總。源用有限速率，存貨口投入算消耗 | 同檔 `calcItemSummary` |
| 鏈上速率 | 源仍以 `sourceRatePerMin`（沒填時 30 或 15）往下送 | `buildGraph` |
| 會被改到的測試 | `flowEngine.topology.layout.test.ts` 把源礦 `produced`、源石粉末 `consumed` 都寫成 30 | 該檔約 128–134 行 |
| 卡片 | `MainLayout` 不傳 `selectedRecipe`。toby 等本欄位 | W1130-T1 |

### 1.3 分支

`dev/aaaaa1130` 已隨 #100 合入，不沿用。新分支自當下 `origin/master` 開。

---

## 2. 最終決策（2026-12-06）

| # | 決策 | 落點 |
|---|------|------|
| A-1 | 本版改引擎結果與測試。不改 `.vue` | todolist_v24 非目標 |
| A-2 | 源的 `produced` 用 `Number.POSITIVE_INFINITY`。不改 `outputRates` | [C1](./C1_item_summary_and_recipe.md) §2 |
| A-3 | 存貨口的投入不進 `consumed`。`sinkDeliveries` 維持 | C1 §2 |
| A-4 | 配方字串只收「這次運算匹配到」的加工機。放置時的 `recipeIndex` 不算 | C1 §3 |
| A-5 | 字串格式：第一個產出的 `itemId` 加上 `(${timeSeconds}s)` | C1 §3 |
| A-6 | 時數＝公開 **≤2h**。超出的部分不做，寫進日誌 | W1130-A0 |
| A-7 | 解鎖句不發 | meta |

---

## 3. 與既有工單邊界

| 對象 | 關係 |
|------|------|
| toby／T1 | 零檔案交集。他讀 `deviceRecipeLabels`，不在 Vue 裡挑配方 |
| harry／畫布 | 零檔案交集 |
| paper／shirone／MBD／goodmorning | 零檔案交集 |
| `MainLayout.vue`、`MachineCard/` | **本版不寫** |

---

## 4. 非目標

見 [todolist_v24](../todolist_v24.md)「非目標」。

---

## 5. DoD（本細項）

- [x] 閘門（V23 收斂）已核，並寫明證據
- [x] 範圍＝引擎結果與測試，與 todolist 一致
- [x] 分支已開，且不沿用已合分支
- [x] 本步沒有改 `src/`

---

## 6. 開發日誌

### 2026-12-06｜建檔

- 對齊 `497f95d`；V23 收斂確認（#98）
- 開 `dev/aaaaa1130-v24`
