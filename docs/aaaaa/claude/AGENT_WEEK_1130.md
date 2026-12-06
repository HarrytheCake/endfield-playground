# Agent 週摘要｜2026-11-30 → 12-06（1130｜V24 產耗與配方名稱）

| meta | value |
|------|-------|
| version | **v1.2（2026-12-06；周會報告已寫，PR 隨本分支）** |
| 用途 | Agent 執行本週 V24 時的強制約束 |
| 公開 | [WEEK_20261130](../../work_dispatch/WEEK_20261130.md) v1.0、[W1130-A0](../../work_dispatch/aaaaa/1130/W1130-A0_item_summary_and_recipe.md) |
| 執行計畫 | [todolist_v24](../dev/todolist_v24.md)、[dev_v24/](../dev/dev_v24/) |
| 上週 | [AGENT_WEEK_1123](./AGENT_WEEK_1123.md)（V23 已隨 #98 合入、結案） |
| 決策層 | `collaborator_survey/dispatch_private/1130/`（未進版控） |
| 撰寫 | aaaaa |
| 最後更新 | 2026-12-06 |

---

## 0. 三十秒結論

**V23 已收斂**（#98 於 11-28 合入 master）。V24-C1 已完成：源的生產在產耗表裡是無限，存貨口收到的量不算消耗，目前配方名稱在 `flowStore.deviceRecipeLabels`。**沒有改 `.vue`。**

卡片、W001、畫布都不是這一版。

---

## 1. 優先序（必須遵守）

| 序 | 內容 | 工單／文件 |
|----|------|------------|
| 0 | 對齊 `origin/master`；開 `dev/aaaaa1130-v24` | **已完成**（`497f95d`） |
| 1 | V23 收斂核對 | **已完成**。見 [B1](../dev/dev_v24/B1_v23_close.md) |
| 2 | V24-C1：產耗語意與配方名稱 | **已完成**（2026-12-06）。見 [C1](../dev/dev_v24/C1_item_summary_and_recipe.md) |
| 3 | V24-E1：對照 WEEK V1 | **已完成**。見 [E1](../dev/dev_v24/E1_acceptance_and_handoff.md) |
| — | **禁止**改 `MainLayout.vue`、`StatsPanel`、`MachineCard`、`GridCanvas.vue` | W1130-A0 §2 |
| — | **禁止**改 `propagateFlows` 的鏈上速率 | C1 §2 |
| — | **禁止**在 Vue 裡用機器名稱查配方表 | 粉碎機會查到多條 |

---

## 2. 禁止表

| 禁止 | 理由 |
|------|------|
| 把源節點的 `outputRates` 改成無限 | 鏈上仍送 30 或 15。無限只出現在產耗表的 `produced` |
| 把存貨口從 `sinkDeliveries` 拿掉 | 交付量維持原義。改的是 `consumed` |
| 用放置時的 `recipeIndex` 當成目前配方 | 沒匹配時那個欄位仍可能是初始值 |
| 為了顯示「∞」去改右側 | 本週印出 `Infinity` 可以 |
| 沿用 `dev/aaaaa1130` | 已隨 #100 合入 |
| 代 toby 改 `MainLayout.vue` | 檔案鎖。他等欄位 |
| 公開文件寫風險等級、自評、個人原因 | 一律留決策層 |
| 填 D5 的 8 步勾選欄 | 留給 12/27 現場 |

---

## 3. 契約形狀

| 項 | 結論 |
|----|------|
| 本步交付 | C1 已進工作樹。周會報告在 [INTRO_meeting_1130](../../work_dispatch/aaaaa/1130/INTRO_meeting_1130.md)。PR 隨本分支 |
| 下一步 | 另裁才開 PR。卡片仍等 toby |
| 唯一寫入對象（實作時） | `useFlowEngine.ts`、`src/types/flow.ts`、`flowStore.ts`、測試 |
| 字串 | `產出itemId(秒數s)`。key 是設備 uid |
| 分支 | `dev/aaaaa1130-v24` |
| 解鎖句 | 不發 |
| 時數 | 工單 ≤2h |

---

## 4. 本週結束應更新

| # | 動作 | 狀態 |
|---|------|------|
| 1 | V23 收斂回寫 | `[x]` |
| 2 | todolist_v24 與 A1／B1 | `[x]` |
| 3 | C1 程式與測試 | `[x]` |
| 4 | E1 對照 V1 | `[x]` |
| 5 | W1130-A0 DoD 三格 | `[x]` |
| 6 | 決策層 1130 補結算 | `[x]`（該目錄不進版控） |

---

## 5. 驗收對照（公開）

以 [WEEK_20261130 §0.2](../../work_dispatch/WEEK_20261130.md) 的 **V1** 為準：源礦生產為無限；源石粉末消耗為 0。測試在 PR 裡。

> 判定實況一律以 `git`／`gh` 為準。

### 12-06 查證快照

| 項 | 實況 |
|----|------|
| `origin/master` | `497f95d`（#100，12-06 核） |
| V23 | #98 MERGED（11-28） |
| 本版分支 | `dev/aaaaa1130-v24`，尚無上游 |
| aaaaa 的程式 | 引擎結果與測試在 `dev/aaaaa1130-v24`。會上對測試 |

---

## 6. 日誌

### 2026-12-06（v1.2）

- 周會報告寫入 `aaaaa/1130/INTRO_meeting_1130.md`
- WEEK v1.1、D1、W1130-A0 指到這份。PR 說明本週工項

### 2026-12-06（v1.1）

- C1：產耗語意與 `deviceRecipeLabels`。相關測試通過
- E1：V1 通過。不發解鎖句，不建 PR

### 2026-12-06（v1.0）

- 對齊 `origin/master` `497f95d`；開 `dev/aaaaa1130-v24`
- V23 收斂確認；V24 建檔。C1 只寫計畫，不動 `src/`
