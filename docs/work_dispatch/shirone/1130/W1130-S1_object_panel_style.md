# W1130-S1｜shirone｜物件資訊與取貨口

| meta | value |
|------|-------|
| 週次 | 2026-11-30 → 2026-12-06 |
| 等級 | **確定** |
| 時數 | **6–10h** |
| 擋門檻 | 擋本週 V4 |
| 上游 | [WEEK_20261130](../../WEEK_20261130.md)、[P1](../../paper/1130/W1130-P1_object_panel_style.md) |
| 畫面｜交哪個檔｜不要碰｜卡住找誰 | 左邊物件資訊（一般設備與取貨口）｜`src/app/MachineCard/`｜`MainLayout.vue`、`StatsPanel`、`GridCanvas`、`DeviceShape`｜paper（稿）、dernoson（合入） |

---

## 0. 白話目標

把物件資訊面板做成與取貨口分得開的兩種樣子，並開 PR。

paper 的連結若還沒到，先照現有 `MachineCard` 與群組裡已有的共識做。後續稿的差異收進同一張 PR。不要等連結才開工。

上週左欄沒有 PR。這週以開出 PR 為準。

---

## 1. 必做

1. 一般設備與取貨口在畫面上分得開。取貨口沿用卡片已有的資料，不在元件裡讀 store。
2. 按鈕走 `MachineCard/Button.vue`。
3. 開 PR。diff 沒有 `MainLayout.vue`。配方那一行字由 toby 從外面傳入 `selectedRecipe`，你這週不要改那條傳參。

---

## 2. 不要做

- 改 `MainLayout.vue`（含 import）
- 改右側總覽、畫布、`DeviceShape`
- 為了等稿而停工
- 順手重排整個卡片架構

---

## 3. DoD

- [ ] 有開 PR（分支推上遠端但沒有 PR，不算交）
- [ ] 一般物件資訊與取貨口分得開
- [ ] diff 沒有 `MainLayout.vue`

未交：左欄維持 master。不換人。
