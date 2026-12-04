# W1130-G1｜goodmorning｜工具列物流圖

| meta | value |
|------|-------|
| 週次 | 2026-11-30 → 2026-12-06 |
| 等級 | **加分** |
| 時數 | **≤2h** |
| 擋門檻 | 否 |
| 上游 | [WEEK_20261130](../../WEEK_20261130.md) |
| 畫面｜交哪個檔｜不要碰｜卡住找誰 | 工具列選到「物流」時，卡片上要有圖｜`src/assets/machines/` 下列 id 的 `.webp`；`src/__tests__/editor/toolbarMachines.test.ts`｜`toolbarMachines.ts` 的篩選與 glob、`DeviceShape.vue`、`GridCanvas.vue`｜dernoson（合入） |

---

## 0. 白話目標

工具列「物流」沒有圖，是因為這些機器 id 沒有 webp。`getMachineIconUrl` 會依檔名自己對上，篩選不用改。

本週讓這 10 個 id 看得到圖：

| id | 名稱 |
|----|------|
| `item_access_port` | 物品准入口 |
| `splitter` | 分流器 |
| `logistics_bridge` | 物流橋 |
| `merger` | 匯流器 |
| `pipe_access_port` | 管道准入口 |
| `pipe_splitter` | 管道分流器 |
| `pipe_bridge` | 管道橋 |
| `pipe_merger` | 管道匯流器 |
| `item_source` | 物品輸出口 |
| `item_sink` | 物品輸入口 |

還沒有專用圖時，可以用同一張占位圖複製成這 10 個檔名。PR 列出哪些 id 是占位。

---

## 1. 必做

1. 把 webp 放到 `src/assets/machines/<id>.webp`。
2. `toolbarMachines.test.ts` 現在預期分流器的 `iconUrl` 是 `undefined`。有檔之後改成預期是字串。
3. 開 PR。

---

## 2. 不要做

- 改 `getMachineIconUrl` 或分類篩選
- 改 `DeviceShape.vue`（設備圖是 MBD）
- 改畫布、右側、左欄

---

## 3. DoD

- [ ] 工具列「物流」裡上表的卡片有圖
- [ ] 測試不再要求分流器 `iconUrl` 為空
- [ ] PR 寫明哪些檔是占位

未交：物流卡片維持無圖。不擋本週其他項。
