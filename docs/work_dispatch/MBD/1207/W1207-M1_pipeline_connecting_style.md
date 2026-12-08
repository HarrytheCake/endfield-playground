# W1207-M1｜MBD｜連接中的管線樣式

| meta | value |
|------|-------|
| 週次 | 2026-12-07 → 2026-12-13 |
| 等級 | **加分** |
| 時數 | **3–5h** |
| 擋門檻 | 否 |
| 上游 | [WEEK_20261207](../../WEEK_20261207.md) |
| 畫面｜交哪個檔｜不要碰｜卡住找誰 | 拉線當下的半透明管線｜`GridCanvas.vue` 的連接預覽；必要時 `PipelineShape.vue` 的透明度｜格線那一組、`LayoutView.vue`、`Electric.vue`、`DeviceShape.vue`｜toby（彎折）、dernoson（合入） |

---

## 0. 白話目標

正式管線已經用 `PipelineShape`。正在拉的那一段仍是黃線或紅線，在 `GridCanvas.vue` 約 460 行。

這週把連接中的樣子做成半透明。電樁互相衝突的樣式不要做。

---

## 1. 必做

1. 連接預覽改成看得到的半透明管線。不合法時仍要看得出不能放，沿用現在的紅色即可。
2. 只改預覽那一段。格線那一組是 harry 的 `showGrid`，不要改。
3. 開 PR。Storybook 或畫布上要看得出來。

---

## 2. 不要做

- 改 `LayoutView.vue`（toby 的彎折與選取）
- 改 `Electric.vue`、`DeviceShape.vue`
- 做電樁衝突
- 改正式管線提交後的走線

---

## 3. DoD

- [ ] 拉線時看得到半透明預覽，不再只是一條色線
- [ ] diff 沒有格線那一組、沒有 `LayoutView.vue`
- [ ] 有 PR

未交：預覽維持黃線／紅線。不擋 12/13。
