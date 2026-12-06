# V24 TODOLIST — 產耗語意與目前配方名稱

**版本：** V24
**建立日期：** 2026-12-06
**負責人：** aaaaa
**前置／開工閘門：** **已滿足**（2026-12-06 核）。[V23](./todolist_v23.md) 的 A1、B1、C1、E1 皆 `[x]`，變更由 [#98](https://github.com/dernoson/endfield-playground/pull/98) 於 2026-11-28 合入 `origin/master`
**正式依據：** [WEEK_20261130](../../work_dispatch/WEEK_20261130.md) **v1.0**、[W1130-A0](../../work_dispatch/aaaaa/1130/W1130-A0_item_summary_and_recipe.md)、[D1](../../roadmap/detail/D1_stats_item_summary.md)
**上游：** [todolist_v23](./todolist_v23.md)、[AGENT_WEEK_1130](../claude/AGENT_WEEK_1130.md)
**週次：** 2026-11-30 → 2026-12-06（公開工單 ≤2h；現場驗收標竿 2026-12-27）
**開發分支：** `dev/aaaaa1130-v24`（2026-12-06 自 `origin/master` `497f95d` 新開；不沿用已合入的 `dev/aaaaa1130`）
**狀態總覽：** C1 已完成（2026-12-06）。E1 驗收表已對過 V1。本版只改引擎結果與測試，沒有改 `.vue`
**待確認問題：** 見文末「封鎖／待決追蹤」

> 標記說明：`[ ]` 未開始 / `[~]` 進行中 / `[x]` 完成 / `[!]` 封鎖中
>
> **收斂定義（沿用）：**（1）上一版主線 DoD 皆 `[x]`；（2）相關變更已合入 `master`（以 `git`／`gh` 為準）。
> **現況：** V23 兩條都滿足。本版啟用。

---

## 概述

### 目標

讓右側產耗表對「出貨口（源礦）→ 粉碎機 → 存貨口」說出會議要的數字，並把每台加工機目前匹配到的配方名稱放進 `flowStore`，給 toby 的卡片讀。

### 已定案（2026-12-06）

| # | 項 | 結論 |
|---|-----|------|
| 1 | 閘門 | **已過。** V23 已結案（#98） |
| 2 | 本版性質 | 純函式與 store 結果欄位。公開工單 [W1130-A0](../../work_dispatch/aaaaa/1130/W1130-A0_item_summary_and_recipe.md)，≤2h |
| 3 | 改哪些檔 | `useFlowEngine.ts`、`src/types/flow.ts`、`flowStore.ts`、對應測試 |
| 4 | 源的生產 | `isSource` 的產出記入 `produced` 時用 `Number.POSITIVE_INFINITY`。鏈上速率仍是 30 或 15 |
| 5 | 存貨口 | `isSink` 的 `inputRates` 不記入 `consumed`。`sinkDeliveries` 不改 |
| 6 | 配方名稱 | `deviceRecipeLabels`：設備 uid → `產出名(秒數s)`。源與沒匹配到的設備不放進表 |
| 7 | 卡片 | toby 讀 store。本版不改 `MainLayout.vue`。欄位未合入前，卡片維持「—」 |
| 8 | 分支 | **`dev/aaaaa1130-v24`** |
| 9 | 解鎖句 | 不發 |

詳見 [A1](./dev_v24/A1_scope_decision.md)。

### 非目標

- 改 `MainLayout.vue`、`StatsPanel`、`MachineCard`、`GridCanvas.vue`
- 重寫 `propagateFlows` 的速率
- 為了印出「∞」去改 Vue。右側印出 `Infinity` 本週可接受
- 代 toby 註冊 W001、對齊總覽外框
- 代 harry 接縮放、刪除、管線樣式
- 把 12/27 的 8 步勾選欄填上

### 牌程

```text
牌0 V23 收斂（已過）→ 牌1 A1 開版（本檔）
  → 牌2 B1 結案核對（已做）
  → 牌3 C1 產耗語意與配方名稱
  → 牌4 E1 驗收與交接
```

| 牌 | 工項 | 現況 |
|----|------|------|
| 0 | V23 收斂 | `[x]` #98（11-28） |
| 1 | A1 開版 | `[x]` |
| 2 | B1 結案核對 | `[x]` |
| 3 | C1 產耗語意與配方名稱 | `[x]` |
| 4 | E1 驗收 | `[x]` V1 的數字與配方名稱。現場勾選不在本版 |

---

## V24-A｜開版

- [x] **V24-A1** 對齊 `origin/master`；確認 V23 已收斂；定本版範圍；開 `dev/aaaaa1130-v24`
    - 細項：[A1](./dev_v24/A1_scope_decision.md)

---

## V24-B｜上一版結案

- [x] **V24-B1** V23 全版回寫核對為已收斂（#98 合入證據）
    - 細項：[B1](./dev_v24/B1_v23_close.md)

---

## V24-C｜引擎結果

- [x] **V24-C1** `calcItemSummary` 語意、`deviceRecipeLabels`、測試。不改 `.vue`
    - 細項：[C1](./dev_v24/C1_item_summary_and_recipe.md)

---

## V24-E｜驗收

- [x] **V24-E1** 對照公開 [WEEK_20261130 §0.2](../../work_dispatch/WEEK_20261130.md) 的 V1。不發解鎖句
    - 細項：[E1](./dev_v24/E1_acceptance_and_handoff.md)

---

## 封鎖／待決追蹤

| ID | 原因 | 等待 | 擋 C1？ |
|----|------|------|---------|
| DEP-TOBY | 卡片要等 `deviceRecipeLabels` 進 master 才看得到字 | toby 接 `selectedRecipe` | **否**。本版只負責把字放進 store |
| DEP-INFINITY-UI | 右側可能印出 `Infinity` | 無。本週可接受 | 否 |
| ~~Q-V23~~ | ~~上一版未收斂~~ | — | **已解除**（#98，2026-11-28） |

---

## 完成定義（全版）

- [x] V23 結案，並有 #98 證據
- [x] 測試涵蓋「源生產為無限、存貨口收到的物品消耗為 0」
- [x] `flowStore` 讀得到 `deviceRecipeLabels`
- [x] 沒有改 `.vue`（本步 diff 沒有 `.vue`）
- [x] `propagateFlows` 的鏈上速率仍是有限數字（源節點 `outputRates` 仍是 30 或 15）

---

## 開發日誌

### 2026-12-06｜開版

- 對齊 `origin/master` `497f95d`（#100）。開 `dev/aaaaa1130-v24`，不沿用已合入的 `dev/aaaaa1130`
- V23 收斂確認：A1／B1／C1／E1 皆 `[x]`，#98 於 2026-11-28 合入
- 本版範圍：只改引擎結果與測試。C1 未開工

### 2026-12-06｜C1 與 E1

- 源的生產在產耗表為無限；存貨口投入不計消耗；配方名稱進 `flowStore`
- 測試通過。不發解鎖句。周會報告已寫，PR 隨本分支開出
