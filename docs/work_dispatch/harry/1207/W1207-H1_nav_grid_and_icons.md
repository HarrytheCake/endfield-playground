# W1207-H1｜harry｜頂欄：網格開關與圖示

| meta | value |
|------|-------|
| 週次 | 2026-12-07 → 2026-12-13 |
| 等級 | **確定** |
| 時數 | **6–10h** |
| 擋門檻 | 擋本週 V1 |
| 上游 | [WEEK_20261207](../../WEEK_20261207.md)、[P1](../../paper/1207/W1207-P1_header_and_close.md) |
| 畫面｜交哪個檔｜不要碰｜卡住找誰 | 頂欄按鈕的圖示與網格開關｜`src/editor/navbar/Navbar.vue`；`src/components/AppHeader/Index.vue`；`GridCanvas.vue` 的格線那一組｜`LayoutView.vue` 的連線、`MachineCard`、`PipelineShape`、`dev/cake1207` 整支｜paper（稿）、dernoson（合入） |

---

## 0. 白話目標

12/06 點名的頂欄只有功能對接。白紙列出的尺寸問題，會上認定你已經處理完，這週不要重做。

那顆看起來像截圖的按鈕，現在按下去是把畫布置中。會議要它變成開／關網格。

---

## 1. 必做（按這個順序）

1. **網格開關。** `AppHeader/Index.vue` 約 173–181 行，圖示是 `i-lucide-crop`，`aria-label` 是「重置視角」，emit 的是 `reset-view`。`Navbar.vue` 把它接到 `viewport.reset()`。改成呼叫已有的 `canvasStore.toggleGrid()`。不要再在這顆上面置中。
2. **格線跟著關。** `canvasStore.showGrid` 已在，預設 true。`GridCanvas.vue` 約 335–353 行那組格線沒讀它。加上顯示條件，關掉時格線消失，基地框與設備還在。只改這一組。
3. **圖示。** 頂欄圖示與按鈕對不上的，改成會議說的那個功能所用的圖。PR 寫每一顆從什麼改成什麼。
4. **樣式，有時間才做。** 標題現在是 `font-light`。地區選單和復原之間有一條 `w-px` 白線，會議要刪。按鈕要有陰影。地區按鈕現在是 `rounded-none`。paper 的稿先到就照稿；稿未到就停在第 3 步，PR 寫「樣式停在等稿」。

---

## 2. 不要做

- 改 `LayoutView.vue` 的連線、彎折、選取
- 把 `dev/cake1207` 整支合進來（裡面有彎折、畫線、埠熱區，那些不是這張）
- 改 `MachineCard`、右側總覽、`PipelineShape`
- 重做物件圖的裁切。會上決定維持現在的實作

---

## 3. DoD

- [ ] 那顆按鈕按一下格線消失，再按一次出現
- [ ] 這顆不再把畫布置中
- [ ] PR 列出改過的圖示
- [ ] 樣式沒做完時，PR 寫停在第幾步

未交：頂欄維持現況。不換人。
