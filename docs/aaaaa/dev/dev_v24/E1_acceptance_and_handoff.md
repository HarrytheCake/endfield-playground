# V24-E1 — 驗收與交接

**對應工項：** V24-E1
**狀態：** `[x]` 驗收通過（2026-12-06）。通過的是 WEEK V1 的數字與配方名稱，不是 12/27 現場勾選
**日期：** 2026-12-06
**依賴：** C1 `[x]`
**開發分支：** `dev/aaaaa1130-v24`
**查證基準：** 開工時 `origin/master` `497f95d`。驗收時改看當時的 `git diff origin/master...HEAD`

---

## 1. 驗收表

對照公開 [WEEK_20261130 §0.2](../../../work_dispatch/WEEK_20261130.md) 的 **V1**：源 → 粉碎機 → 存貨口的數字。測試在 PR 裡。

| # | 步驟 | 預期 | 結果 |
|---|------|------|------|
| 1 | 源礦生產 | 無限 | **通過**。`flowEngine.topology.layout.test.ts` |
| 2 | 源石粉末消耗 | 0 | **通過**。同檔。粉碎機仍消耗源礦 |
| 3 | 源石粉末生產 | 仍是粉碎機的產出 | **通過**。約 30 |
| 4 | 鏈上速率 | 源的 `outputRates` 仍是 30 | **通過**。同檔仍斷言節點速率 30 |
| 5 | 配方名稱 | `flowStore.deviceRecipeLabels` 有匹配到的加工機；源與未匹配的不在表裡 | **通過**。粉碎機為 `源石粉末(2s)`。store 的 apply／reset 有測 |
| 6 | 範圍 | 無 `.vue` | **通過**。diff 沒有 `.vue` |
| 7 | 卡片 | 本版不改。toby 在欄位合入前顯示「—」 | 不在本項 |

**V1 判定：** 程式與測試通過。12/27 的現場勾選不在本項。不發解鎖句。PR [#105](https://github.com/dernoson/endfield-playground/pull/105)。會上照 [周會報告](../../../work_dispatch/aaaaa/1130/INTRO_meeting_1130.md)。

---

## 2. 回寫清單（C1 做完才勾）

- [x] todolist_v24：C1、E1、全版 DoD
- [x] W1130-A0 的 DoD 三格
- [x] AGENT_WEEK_1130 §4、§6
- [x] 決策層 `dispatch_private/1130/`：補一則結算（該目錄不進版控）
- [x] 不發解鎖句

---

## 3. 交接（預寫，C1 完成後才算數）

| 產物 | 對象 | 一句話 |
|------|------|--------|
| `flowStore.deviceRecipeLabels` | toby | 用設備 id 取字串，傳給 `selectedRecipe`。沒有這台就不要傳 |
| 產耗數字 | 右側現成表格 | 源的生產會是無限。本週可以顯示 `Infinity` |

建議 PR（2026-12-06 依負責人要求開出）：

```text
標題建議：feat(flow): 源生產視為無限，並送出目前配方名稱（W1130-A0）

內容：
- calcItemSummary：源的 produced 為無限；存貨口投入不計 consumed
- 鏈上速率不改；sinkDeliveries 不改
- flowStore.deviceRecipeLabels：匹配到的加工機 → 產出名(秒數s)
- 無 .vue。卡片由 toby 接
- 不發解鎖句
```

---

## 4. 開發日誌

### 2026-12-06｜建檔

- 空表。等 C1

### 2026-12-06｜驗收

- 七列對過測試與 diff。V1 的數字與配方名稱通過
- 卡片仍由 toby 接。不發解鎖句。周會報告已寫，PR 隨本分支開出
