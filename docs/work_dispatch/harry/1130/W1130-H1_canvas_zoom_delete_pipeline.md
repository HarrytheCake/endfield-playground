# W1130-H1｜harry｜佈局視角：縮放、刪除、管線樣式、拿取

| meta | value |
|------|-------|
| 週次 | 2026-11-30 → 2026-12-06 |
| 等級 | **確定** |
| 時數 | **6–10h** |
| 擋門檻 | 擋本週 V5（縮放、刪設備、管線改掛）。後面幾項同一張，做不完寫停點 |
| 上游 | [WEEK_20261130](../../WEEK_20261130.md)、[M1](../../MBD/1130/W1130-M1_device_icon_and_rotation.md) |
| 畫面｜交哪個檔｜不要碰｜卡住找誰 | 佈局視角的縮放、刪除、管線外形、拿取游標｜`src/editor/layout/LayoutView.vue`；`src/editor/layout/GridCanvas.vue`｜`DeviceShape.vue` 內部、`PipelineShape.vue` 內部、`MainLayout.vue`、`layoutStore` 簽名、多選 store｜MBD（`rotation` 契約）、dernoson（合入） |

---

## 0. 白話目標

11/29 點名的畫布缺口都在這兩個檔。函式已經在，這週是接上。

照下面順序做。超過時數就停在做完的那一步，PR 寫停點，下週同一人續。

---

## 1. 必做（按這個順序）

1. **滾輪。** `LayoutView.vue` 聽 wheel，呼叫 `useGridViewport` 已有的 `zoomBy` 或 `zoomAt`（錨點用游標）。不要重寫 viewport。
2. **刪除設備。** 有選中設備時，Delete 或 Backspace 呼叫 `layoutStore.removeDevice`。不要改走 `editorStore.removeDevices`。管線：畫布目前沒有管線選取。本週刪得到選中的設備即可。PR 寫一句「管線刪除停在沒有選取」。不要做多選 store，也不要為了刪管線新開一套選取狀態。
3. **管線樣式。** `GridCanvas.vue` 約 348–366 行的 `<path>` 與圓點，改成一個 `<PipelineShape>`。傳入 `waypoints`、`kind`（用管線的 `media`）、`cellSize`。草稿折線（`connectionPreview`）維持原樣。
4. **拿取。** `armedMachineId` 有值時，游標或滑鼠旁的佔格框要看得出正在拿哪一台（沿用畫布已有的佔格預覽即可）。成功落下後呼叫 `usePlacementIntent().disarm()`。這覆寫 `handleCellClick` 現在的「成功後保留意圖供連續落子」：放下一台就要再點工具列才能放下一台。不要改 `editorStore.disarmPlacement`（那是舊殼）。
5. **傳給 DeviceShape 的兩個值。** `:rotation="device.rotation"`，型別是 `0|1|2|3`，不是角度。佔格位置用 `resolveDisplayGrid` 的旋轉後寬高，讓外形落在轉過的格子上；不要在 `GridCanvas` 再套一層旋轉。`deviceSizes` 上面「尚未處理旋轉」那行註解一起改掉。電力：`flowStore.totalPowerSupply < totalPowerDemand` 時，`power > 0` 的設備傳 `:unpowered="true"`。這是全場比較，不要做新的電力偵測器。機器圖由 `DeviceShape` 自己讀，這裡不必再傳 `iconUrl`。

---

## 2. 不要做

- 改 `DeviceShape.vue`、`PipelineShape.vue`、`Electric.vue` 的內部
- 改 `MainLayout.vue` 與右側數字
- 新建管線選取或框選
- 改 `layoutStore.removeDevice`／`removePipeline` 的簽名

---

## 3. DoD

- [ ] 滾輪可以放大縮小，格子仍對得上
- [ ] 選中一台設備後 Delete 會把它拿掉
- [ ] 正式管線看到 `PipelineShape` 的素材，不再是綠色折線加圓點
- [ ] 拿取中看得到設備；放下後武裝解除
- [ ] `DeviceShape` 收到 `rotation` 與缺電時的 `unpowered`
- [ ] PR 寫明管線刪除停在沒有選取；若 4 或 5 沒做完，寫停在哪一步

未交：畫布維持現況。不換人。
