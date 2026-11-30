# W1130-T1｜toby｜右側警示、配方名稱、總覽外框

| meta | value |
|------|-------|
| 週次 | 2026-11-30 → 2026-12-06 |
| 等級 | **確定** |
| 時數 | **3–5h** |
| 擋門檻 | 擋本週 V2 |
| 上游 | [WEEK_20261130](../../WEEK_20261130.md)、[A0](../../aaaaa/1130/W1130-A0_item_summary_and_recipe.md) |
| 畫面｜交哪個檔｜不要碰｜卡住找誰 | 右側總覽外框；選中設備時卡片上的目前配方；酮化灌木進精煉爐時的警示｜`src/app/layouts/MainLayout.vue`；`src/app/StatsPanel/`｜`Navbar.vue` 內部、`useFlowEngine.ts`、`GridCanvas.vue`、`MachineCard/` 的版面、偵測器檔案｜aaaaa（配方名稱還沒進結果時）、dernoson（合入） |

---

## 0. 白話目標

三件都在正式頁這條已有的線上，不開第二套右側。

1. 出貨口改送酮化灌木、接到精煉爐時，右側要出現已經寫好的那句：`材料組合無法處理：精煉爐 輸入品項不符任一配方`。
2. 點粉碎機時，左側卡片的目前配方要顯示引擎給的那一行字。引擎還沒給時維持「—」。
3. 右側產線總覽的外框（頂邊、底色、與頂欄的對齊）對上既有設計稿。內部產耗表與數字計算不動。

---

## 1. 必做

1. 在 `MainLayout.vue` 已註冊 E001、E004、E005 的旁邊，加上 `validationStore.registerDetector(W001_unmatchedMaterial)`。偵測器檔案不要改。
2. `selectedMachineCard` 補上 `selectedRecipe`：從 `flowStore.deviceRecipeLabels` 用設備 id 取字串。欄位還沒有、或這台沒有名稱時，不傳，卡片繼續顯示「—」。不要在 Vue 裡自己挑配方。
3. 總覽外框只改 `src/app/StatsPanel/` 與 `MainLayout.vue` 裡 `.area-navbar`、`.area-stats` 對得上的那幾條。對齊群組裡已有的總覽稿。沒有新稿就對現有頂欄的高度、底色、分隔線。

超過時數時，先交 1 和 2，外框在 PR 寫停在哪。

---

## 2. 不要做

- 改 `calcItemSummary` 或任何產耗數字
- 改 `Navbar.vue` 的結構與內容
- 重畫 `StatsPanel` 內部表格，或再做一套右側
- 改 `MachineCard` 的版面（shirone）
- 重寫 `W001_unmatchedMaterial.ts`

右側若因無限而印出 `Infinity`，本週可以留著。要改成「∞」只改顯示，不改 store 裡的數。

---

## 3. DoD

- [ ] 酮化灌木 → 精煉爐時，右側 tips 有 W001 那句
- [ ] 引擎有配方名稱時，卡片不再是「—」
- [ ] 總覽外框已對齊，或 PR 寫明外框停點
- [ ] diff 沒有引擎與 `MachineCard/`

未交：警示與配方維持 master。不換人。
