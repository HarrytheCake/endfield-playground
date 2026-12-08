# W1207-S1｜shirone｜MachineCard 整理與關閉

| meta | value |
|------|-------|
| 週次 | 2026-12-07 → 2026-12-13 |
| 等級 | **確定** |
| 時數 | 整理。主畫面已經接上，這張不擋別人 |
| 擋門檻 | 否 |
| 上游 | [WEEK_20261207](../../WEEK_20261207.md)、[P1](../../paper/1207/W1207-P1_header_and_close.md) |
| 畫面｜交哪個檔｜不要碰｜卡住找誰 | 一套物件面板，並且能關掉｜`src/app/MachineCard/`｜`Navbar`、`GridCanvas`、`LayoutView`、`DeviceShape`、右側總覽｜paper（稿）、dernoson（合入） |

---

## 0. 白話目標

物件資訊已經在主畫面上。`MachineCard_1204` 不要再拆出來，主程式就留在 `src/app/MachineCard/`。

這週把這套整理到可以繼續留在 master。看得到的結果是：面板上有辦法關掉選取，使用者不必只去點空白處。

會議確定不用收回那支箭頭。關閉可以是 X，或面板裡同等、一眼看得懂的按鈕。

---

## 1. 必做

1. 目錄裡只有一套卡片。不要新增 `MachineCard_1204`。
2. 關閉時清掉選取。選取存在 `MainLayout.vue` 的 `selectedDeviceId`。那裡只加這個監聽，把 id 設回 `null`。不要重排版面，不要改配方傳參。
3. 收回箭頭可以拿掉。paper 的稿若後到，差異收進同一張 PR。不要等稿才做關閉。
4. 開 PR。

---

## 2. 不要做

- 重做整個面板，或把卡片再拆成第二套
- 改頂欄、畫布、右側數字
- 改 `MainLayout.vue` 裡關閉以外的東西

---

## 3. DoD

- [ ] 沒有 `MachineCard_1204`
- [ ] 面板上能關掉，選取會清掉
- [ ] `MainLayout.vue` 的 diff 只有關閉這件事
- [ ] 有 PR

未交：主畫面維持現在的卡片。不擋 12/13。
