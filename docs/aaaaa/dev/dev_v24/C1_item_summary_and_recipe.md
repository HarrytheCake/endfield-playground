# V24-C1 — 產耗語意與目前配方名稱

**對應工項：** V24-C1
**狀態：** `[x]` 已完成（2026-12-06）。鏈上速率未改
**日期：** 2026-12-06
**依賴：** [A1](./A1_scope_decision.md)、[B1](./B1_v23_close.md)
**正式依據：** [W1130-A0](../../../work_dispatch/aaaaa/1130/W1130-A0_item_summary_and_recipe.md)
**開發分支：** `dev/aaaaa1130-v24`
**時數：** ≤2h

---

## 1. 要交什麼

| 交付 | 位置 | 狀態 |
|------|------|------|
| 源的生產改為無限；存貨口投入不計消耗 | `calcItemSummary` | `[x]` |
| `deviceRecipeLabels` | `FlowEngineResult`、`runFlowEngine`、`flowStore` | `[x]` |
| 測試 | `src/__tests__/flowEngine.topology.layout.test.ts` 與 store 測試 | `[x]` |
| 工單 DoD | [W1130-A0](../../../work_dispatch/aaaaa/1130/W1130-A0_item_summary_and_recipe.md) §3 | `[x]` 三格已勾 |

---

## 2. 產耗語意

示範線：出貨口（源礦）→ 粉碎機 → 存貨口。

| 欄 | 現況（master） | 本版 |
|----|----------------|------|
| 源礦 `produced` | 30（`sourceRatePerMin`） | `Number.POSITIVE_INFINITY` |
| 源礦 `consumed` | 30（粉碎機吃掉的） | 仍是粉碎機的投入 |
| 源石粉末 `produced` | 30 | 仍是粉碎機的產出 |
| 源石粉末 `consumed` | 30（存貨口的投入） | **0** |
| 源節點 `outputRates` | 30 | **不改**。鏈上仍送有限速率 |
| `sinkDeliveries` | 存貨口收到的量 | **不改** |

`isSource` 的產出記入 `produced` 時改用無限。多個源送同一個品項，該品項的 `produced` 仍是無限。

`isSink` 的 `inputRates` 不加進 `consumed`。下游加工機的投入照舊加總。

`net = produced - consumed`。源礦的 `net` 會是無限。既有用 `toBeCloseTo` 對源的 `produced` 的斷言要改成 `toBe(Number.POSITIVE_INFINITY)`，不能留兩套語意。

已知要改的斷言：`src/__tests__/flowEngine.topology.layout.test.ts` 約 128–134 行（源礦 `produced` 30、源石粉末 `consumed` 30）。同檔對節點 `outputRates` 仍應是 30，那是鏈上速率。

`flowEngine.v7.modeMedia.test.ts` 對「息壤 `produced` ≈ 30」是加工機產出，不是源，維持。

---

## 3. 配方名稱

`propagateFlows` 匹配成功時已經寫 `node.recipeIndex`（約 995 行）。沒匹配時那個欄位仍可能是放置時的初始值，**不能單靠它**當成「目前這條配方」。

組 `deviceRecipeLabels` 時只收這次匹配成功的加工機：

- 跳過 `isSource`
- 跳過沒有配方的機型
- 跳過這次沒匹配到的設備
- 值＝該配方第一個產出的 `itemId` 加上 `(${timeSeconds}s)`。粉碎機跑源石粉末時，秒數用那條配方的 `timeSeconds`

做法：在匹配成功的分支記下「已匹配」（不改速率），或在 `runFlowEngine` 組結果時用與 `matchRecipeByInputs` 相同的條件再判一次。兩種都可以。不要在 Vue 裡用機器名稱查 `products.ts`，粉碎機會查到多條。

`FlowEngineResult` 加 `deviceRecipeLabels: Map<string, string>`。`applyResult` 寫入，`reset` 清成空 `Map`，store 回傳這個欄位。沒跑過計算時是空的。

---

## 4. 不要做

- 改 `.vue`
- 改 `propagateFlows` 裡送出去的速率
- 改 `sinkDeliveries` 的算法
- 把右側的 `Infinity` 改成「∞」

---

## 5. DoD（本細項）

- [x] 源礦 → 粉碎機 → 存貨口：源礦 `produced` 為無限，源石粉末 `consumed` 為 0，源石粉末 `produced` 仍大於 0
- [x] 有一條測試：設備 uid 對到配方字串；源與未匹配的設備不在表裡
- [x] `flowStore.deviceRecipeLabels` 讀得到
- [x] `git diff` 沒有 `.vue`
- [x] 源節點的 `outputRates` 仍是有限速率

---

## 6. 開發日誌

### 2026-12-06｜建檔

- 只寫計畫。程式未改

### 2026-12-06｜完成

- `calcItemSummary`：源的 `produced` 為無限；`isSink` 的投入不進 `consumed`
- 匹配成功才設 `recipeMatched`。`collectDeviceRecipeLabels` 產出 `源石粉末(2s)` 這種字串
- `flowStore.applyResult`／`reset` 帶上這張表
- 相關測試 118 項通過（flow 與 store、layout 接線）
