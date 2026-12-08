# W1207-T1｜toby｜管線彎折，接著選取與刪除

| meta | value |
|------|-------|
| 週次 | 2026-12-07 → 2026-12-13 |
| 等級 | **確定** |
| 時數 | **6–10h** |
| 擋門檻 | 擋本週 V2（彎折）。選取是同一張的下一步 |
| 上游 | [WEEK_20261207](../../WEEK_20261207.md) |
| 畫面｜交哪個檔｜不要碰｜卡住找誰 | 連接中的彎折點；做完再選取與刪除管線｜`src/editor/layout/LayoutView.vue`；`src/utils/layout/connectionWaypoints.ts`；`layoutStore` 新增的寫入｜`Navbar.vue`、`AppHeader`、`PipelineShape.vue` 內部、`GridCanvas` 的格線、`MachineCard`｜dernoson（合入） |

---

## 0. 白話目標

會議把自訂彎折點納進 POC。資料已經能存多個 `waypoints`。`buildConnectionWaypoints` 現在只會做出直線，或依埠的方向轉一個角。

這週讓連接過程中可以再加彎折點。路徑仍然只能橫平豎直，不能斜。

選取與刪除也在這個檔。彎折做完才做。做不完就停，PR 寫停點，下週還是你。

`dev/cake1207` 上有未合的草稿。不要把那支整支合進來。對過 master 之後自己寫。

---

## 1. 必做（按這個順序）

1. **加彎折點。** 從埠拉線時，能在中途加一個必須經過的格子。前後兩段都要軸對齊。提交後這條管線的 `waypoints` 含那個點。自動轉角的函式留著，給沒有自訂點的連接用。
2. **按鍵寫在 PR。** 用哪個鍵加點，PR 裡寫清楚。不要為了這個新做一套工具列。
3. **選取與刪除（第 1 步完成才做）。** 點一條正式管線可以選到它。Delete 或 Backspace 呼叫已有的 `layoutStore.removePipeline`。不要新建多選 store，也不要改 `removeDevice` 的簽名。
4. 超過時數就停。PR 寫停在彎折，或停在選取。

---

## 2. 不要做

- 改頂欄、`MachineCard`、右側數字
- 改 `PipelineShape.vue` 內部，或 `GridCanvas` 的格線那一組（harry 的 `showGrid`）
- 斜線、電樁衝突樣式
- 合入 `dev/cake1207`

---

## 3. DoD

- [ ] 連接中可以加上彎折點，畫面上的管線經過它，沒有斜線
- [ ] 沒加點的連接仍能用原來的一個轉角
- [ ] 若做了選取：點管線後能刪掉該條
- [ ] 沒做完的步驟寫在 PR

未交：管線維持自動一個轉角。不換人。
