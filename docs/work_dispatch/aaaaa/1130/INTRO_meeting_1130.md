# 周會報告｜aaaaa｜W1130：產耗數字與配方名稱

| meta | value |
|------|-------|
| 週次 | 2026-11-30 → 2026-12-06 |
| 人 | aaaaa |
| 工單 | [W1130-A0](./W1130-A0_item_summary_and_recipe.md) |
| 驗收 | [WEEK_20261130 §0.2](../../WEEK_20261130.md) 的 **V1**；[E1](../../../aaaaa/dev/dev_v24/E1_acceptance_and_handoff.md) |
| 分支 | `dev/aaaaa1130-v24`（2026-12-06 從 master `497f95d` 開出） |
| PR | [#105](https://github.com/dernoson/endfield-playground/pull/105) |
| 撰寫 | 2026-12-06 |

---

## 0. 給沒看過程式的人

這週 aaaaa 只改了引擎算出來的數字，以及「這台機器現在在跑哪一條配方」這一行字。畫面沒有改。左側卡片仍會顯示「—」，那是 toby 要接的，不在這張。

合進 master 之後，右側產線總覽對這條線會變成：

| 物品 | 生產 | 消耗 |
|------|------|------|
| 源礦 | 無限（畫面上可能寫成 `Infinity`） | 粉碎機吃掉的量，仍約 30 |
| 源石粉末 | 粉碎機的產出，仍約 30 | 0 |

管子上實際送的還是每分鐘 30 個。存貨口收到多少，引擎裡另外記的那筆也沒改。只是「消耗」不再把存貨口收進去的量算進去。

還沒合進 master 時，正式網頁仍是舊數字。會上用測試確認，不要用現在的網頁判斷這項過沒過。

---

## 1. 這週實際做了什麼

1. 對過上一版。V23 的驗收表已經在 11/28 隨 PR #98 合進 master。
2. 產耗表：源的生產改成無限。存貨口收到的物品不算消耗。粉碎機吃掉的源礦仍算消耗。
3. 匹配到的配方做成一行字，放進 `flowStore.deviceRecipeLabels`。這條示範線上，粉碎機是 `源石粉末(2s)`。源和沒匹配到的機器不在這張表裡。
4. 測試釘死上面兩件事。相關測試已通過。
5. 沒有改任何 `.vue`。沒有發解鎖句。

沒做、也不該做的：左側卡片、精煉爐那條警示、畫布縮放與刪除、設備圖、物流圖、物件資訊稿。那些是別人的工單。

---

## 2. 改了哪些檔

### 會上要對的

| 檔案 | 改了什麼 |
|------|----------|
| `src/composables/useFlowEngine.ts` | 產耗語意；匹配成功才記下配方名稱 |
| `src/store/flowStore.ts`、`src/types/flow.ts` | 結果裡多一欄 `deviceRecipeLabels` |
| `src/__tests__/flowEngine.topology.layout.test.ts` | 源礦生產為無限、粉末消耗為 0、粉碎機配方字串 |
| `src/__tests__/layoutFlowWiring.test.ts` | 正式接線那條測試改成同一套數字 |
| `src/__tests__/store/flowStore.test.ts` | 寫入與清空這張表 |

### 自己的開發紀錄（演示時不用開）

`docs/aaaaa/dev/todolist_v24.md`、`docs/aaaaa/dev/dev_v24/`、`docs/aaaaa/claude/AGENT_WEEK_1130.md`。

工單 [W1130-A0](./W1130-A0_item_summary_and_recipe.md) 的三格完成定義已勾。D1 仍是進行中：空狀態文案還沒逐條對，這次只補數字語意。

### 完全沒動

- `.vue`（含右側面板、左側卡片、畫布）
- 其他人的工單程式
- D5 的 8 步勾選欄（仍空，留給 12/27）
- 解鎖句（沒有發）

---

## 3. 會上怎麼確認 V1

在專案根目錄、分支 `dev/aaaaa1130-v24` 上執行：

```text
pnpm exec vitest run src/__tests__/flowEngine.topology.layout.test.ts src/__tests__/layoutFlowWiring.test.ts src/__tests__/store/flowStore.test.ts
```

過關長相：

- 源礦的 `produced` 是無限
- 源石粉末的 `consumed` 是 0，`produced` 仍大於 0
- 源節點自己的送出速率仍是 30
- 粉碎機的配方字串是 `源石粉末(2s)`，源和存貨口沒有這行字

合進 master 之後才到正式網頁看右側。看到 `Infinity` 這週可以，不必先改成「∞」。卡片上的「—」也先留著。

---

## 4. 本週其他人的工單（不在這個 PR）

主持時照 [WEEK_20261130](../../WEEK_20261130.md) 問。這張 PR 只交 V1。

| 誰 | 會上問什麼 | 過關長相 |
|----|------------|----------|
| toby | V2 | 酮化灌木進精煉爐有既有警示；引擎有名稱時卡片不再是「—」；總覽外框對齊頂欄，或 PR 寫停在外框 |
| paper | V3 | 群組有打得開的兩張稿：一般物件資訊、取貨口 |
| shirone | V4 | `MachineCard` 有 PR，diff 沒有 `MainLayout.vue`。稿未到也可以做 |
| harry | V5 | 滾輪能縮放、選中設備能刪、正式管線用 `PipelineShape`。管線選取排 12/13 |
| MBD | V6 | Storybook 看得到機器圖，轉 90 度時圖跟著轉 |
| goodmorning | V7 | 工具列「物流」有圖。占位圖可以，不擋其他項 |
| dernoson | V8 | 待審不超過 3。不把 JSON 收成必交。不自己補功能 |
| azure | — | 本週不派新功能 |

---

## 5. 請當天的人不要做的事

- 不要用還沒合入的 master 網頁判定 V1 失敗
- 不要在這張 PR 裡改卡片或右側外框
- 不要把 D5 的 8 步勾選填上
- 不要把 M4 說成全過
- 不要發版面解鎖那句話
