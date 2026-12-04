# W1130-D0｜dernoson｜12/06 週閘門

| meta | value |
|------|-------|
| 週次 | 2026-11-30 → 2026-12-06 |
| 等級 | **確定**（決策／合入，不兼功能） |
| 擋門檻 | 否 |
| 上游 | [WEEK_20261130](../../WEEK_20261130.md) |
| 待審上限 | ≤3 |
| 時數 | **≤2h** |

---

## 1. 要守的裁決

| # | 裁示 | 閘門含義 |
|---|------|----------|
| 標竿 | 驗收延到 **2026-12-27**。11/29 已進 master 的程式條件不撤回 | 不把 M4 收成全過。8 步勾選欄仍空 |
| 數字 | 源的生產無限、存貨口不算消耗，只在引擎 | 另做一套右側計算的 PR 不收 |
| 畫布 | harry 接縮放、刪設備、`PipelineShape`、拿取後解除 | 新建多選 store、或改 `layoutStore` 簽名的不收 |
| 連續落子 | 放下一台就 `disarm` | 維持「放下後還能繼續放」的 PR 不收 |
| 左欄 | shirone 開 PR；paper 的稿未到也可以合 | 有 `MainLayout.vue` diff 的 `MachineCard` PR 不收 |
| 設備圖 | MBD 只改 `DeviceShape`；`rotation` 為 `0\|1\|2\|3` | 在 `GridCanvas` 再套一層旋轉、或改 `Electric.vue` 的不收 |
| 物流圖 | goodmorning 只加 webp | 改篩選邏輯的不收 |
| JSON | #95 已合，仍不進必交 | 為 JSON 加頂欄的不收 |
| 「已開 PR」 | 以 gh 為準 | 只有分支不算交 |

---

## 2. 合入序

| 順序 | 看什麼 |
|------|--------|
| 1 | aaaaa：產耗測試與 `deviceRecipeLabels`。無 `.vue` |
| 2 | toby：註冊 W001、配方傳參、總覽外框。無第二套數字 |
| 3 | harry：`LayoutView`／`GridCanvas`。停點要寫在 PR |
| 4 | MBD：`DeviceShape` 圖與 `rotation`。無 `GridCanvas` |
| 5 | shirone：`MachineCard` PR。無 `MainLayout` |
| 6 | goodmorning：物流 webp。可晚，不擋 |

---

## 3. DoD

- [ ] OPEN≤3
- [ ] 沒有把 JSON 收成必交
- [ ] 沒有合入第二套產耗，也沒有合入多選 store
- [ ] 沒有自己補功能

未守：合入停。不改由主編補做功能。
