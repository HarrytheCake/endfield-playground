# W1130-A0｜aaaaa｜產耗語意與目前配方名稱

| meta | value |
|------|-------|
| 週次 | 2026-11-30 → 2026-12-06 |
| 等級 | **確定** |
| 時數 | **≤2h** |
| 擋門檻 | 擋本週 V1。不改寫 11/29 已進 master 的程式條件 |
| 上游 | [WEEK_20261130](../../WEEK_20261130.md) |
| 周會 | [INTRO_meeting_1130](./INTRO_meeting_1130.md)（改了哪些檔、會上怎麼對 V1） |
| 畫面｜交哪個檔｜不要碰｜卡住找誰 | 無新畫面｜`src/composables/useFlowEngine.ts` 的 `calcItemSummary` 與 `runFlowEngine` 組結果處；`src/types/flow.ts` 的 `FlowEngineResult`；`src/store/flowStore.ts` 的 `applyResult`；`src/__tests__/flowEngine.test.ts`（或同層新測試）｜`MainLayout.vue`、`StatsPanel`、`MachineCard`、`GridCanvas`｜toby（卡片怎麼顯示名稱）、dernoson（合入） |

---

## 0. 白話目標

11/29 這條線：出貨口（源礦）→ 粉碎機 → 存貨口。

右側要變成：源礦的生產是無限；源石粉末的消耗是 0。粉末的生產仍是粉碎機的產出。粉碎機吃掉的源礦仍算消耗。

另外把「這台設備目前匹配到的配方」做成引擎結果裡的一行字，給左側卡片用。卡片本身由 toby 接。

---

## 1. 必做

1. `calcItemSummary`：`isSource` 節點的產出記入 `produced` 時用 `Number.POSITIVE_INFINITY`。下游加工機的投入仍記入 `consumed`。
2. `isSink` 節點的 `inputRates` 不記入 `consumed`。`sinkDeliveries` 維持現在的意思。
3. 在 `FlowEngineResult` 加 `deviceRecipeLabels: Map<string, string>`。key 是設備 uid。有匹配到配方時，值用第一個產出的 `itemId` 加上 `(${timeSeconds}s)`，例如粉碎機匹配到源石粉末時就是那條配方的產出名與秒數。源節點與沒匹配到的設備不要放進這張表。
4. `runFlowEngine` 組結果時填上這張表；`flowStore.applyResult` 存起來並讓正式頁讀得到。沒跑過計算時是空的。
5. 測試釘死：源礦 `produced` 為無限、源石粉末 `consumed` 為 0、源石粉末 `produced` 仍大於 0；另有一條設備 uid 對到配方字串。既有測試若把源的 `produced` 寫成 30 或 15，改成同一套語意。

`propagateFlows` 裡的速率不要改。源在鏈上仍以 `sourceRatePerMin`（沒填時 30 或 15）往下送，只改產耗表的生產欄。

---

## 2. 不要做

- 改 `MainLayout.vue`、`StatsPanel`、`MachineCard`
- 重寫 `propagateFlows`
- 為了讓右側印出「∞」去改 Vue。本週印出 `Infinity` 可以

---

## 3. DoD

- [x] 測試涵蓋「源生產為無限、存貨口收到的物品消耗為 0」
- [x] `flowStore` 讀得到 `deviceRecipeLabels`
- [x] diff 沒有 `.vue`

未交：右側數字維持現況。不換人。
