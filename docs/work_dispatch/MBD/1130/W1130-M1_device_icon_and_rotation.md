# W1130-M1｜MBD｜設備圖與旋轉

| meta | value |
|------|-------|
| 週次 | 2026-11-30 → 2026-12-06 |
| 等級 | **確定** |
| 時數 | **3–5h** |
| 擋門檻 | 擋本週 V6（Storybook）。正式畫布要等 harry 把 `rotation` 傳進來 |
| 上游 | [WEEK_20261130](../../WEEK_20261130.md)、[H1](../../harry/1130/W1130-H1_canvas_zoom_delete_pipeline.md) |
| 畫面｜交哪個檔｜不要碰｜卡住找誰 | 畫布上設備的圖，以及旋轉後圖要跟著轉｜`src/editor/layout/shapes/DeviceShape.vue` 與它的 Storybook｜`GridCanvas.vue`、`LayoutView.vue`、`Electric.vue`、`toolbarMachines.ts`｜harry（傳 `rotation`）、dernoson（合入） |

---

## 0. 白話目標

設備轉過之後，畫出來的本體、頭像、埠箭頭要一起轉。設備上的圖要從 `src/assets/machines/<機器 id>.webp` 讀，目前元件裡只放了 planter。

正式畫布的傳參是 harry 的工單。你這週用 Storybook 就能驗收。

---

## 1. 必做

1. 新增 prop `rotation`，型別沿用 `Rotation`：`0|1|2|3`，預設 `0`。意義是 0°／90°／180°／270°。寬高 props 仍是機器原始格數，呼叫端不會先把長寬對調再傳進來。
2. `rotation` 為 1 時，本體、頭像、埠箭頭一起轉 90°。轉軸用元件中心。不要只轉外框、箭頭留在原邊。
3. 機器圖改為 `import.meta.glob('@/assets/machines/*.webp')`，用機器 id 當檔名。粉碎機、精煉爐的 webp 已經在目錄裡，Storybook 要看得到。planter 若仍要用既有的 pattern，可以留著；其他機型走 webp。沒有檔的 id 維持現在的占位，不要為了物流圖去畫新圖（那是 goodmorning）。
4. 開 PR。Storybook 至少一個 story 傳 `rotation: 1`。

`unpowered` 已經會畫電池，預設仍是 false。畫布要不要亮電池由 harry 傳，你這週不必接 store。

---

## 2. 不要做

- 改 `GridCanvas.vue`、`LayoutView.vue`
- 再 import 新的 `@/data` 模組（這個檔已經有 `resolveMachineDef`，維持那一處）
- import `toolbarMachines.ts`（那個檔會帶進機器資料）
- 改 `Electric.vue`

---

## 3. DoD

- [ ] Storybook：有 webp 的機器看得到圖
- [ ] Storybook：`rotation` 為 1 時，圖與埠一起轉
- [ ] diff 沒有 `GridCanvas.vue`

未交：畫布設備維持只有 planter 圖、旋轉後圖不轉。不換人。
