# W1207-H1｜harry｜認領已完成的畫布，並做頂欄

| meta | value |
|------|-------|
| 週次 | 2026-12-07 → 2026-12-13 |
| 等級 | **確定** |
| 時數 | **6–10h** |
| 擋門檻 | 擋本週 V1（頂欄）。認領的畫布功能要先整理再合 |
| 上游 | [WEEK_20261207](../../WEEK_20261207.md)、[PR #107 回覆](https://github.com/dernoson/endfield-playground/pull/107#issuecomment-7517871792) |
| 畫面｜交哪個檔｜不要碰｜卡住找誰 | 頂欄網格開關；已完成功能的整理｜`Navbar.vue`、`AppHeader/Index.vue`、`GridCanvas.vue` 的格線；認領所在的畫布與 `layoutStore`｜`MachineCard`、`useFlowEngine.ts`、`Electric.vue`｜dernoson（合入） |

---

## 0. 白話目標

12/08 主編要你先把目前進度，加上這週預計做完的，認領下來。其餘以後再派。

功能在 `dev/cake1207`，還沒進 master。這週不要整支直接合。先對過現有接口，再另開 PR。頂欄的網格開關同一週做完。

---

## 1. 已認領（你回覆：功能上已完成）

範圍以 [PR #107 的回覆](https://github.com/dernoson/endfield-playground/pull/107#issuecomment-7517871792) 為準：

- 埠點擊範圍：以埠為中心、邊長一格。設備內那半格，不動放開是選設備，朝埠外側拉線，其他方向拖設備。
- 工具列拿取時按 R 旋轉。換拿、放下或解除時歸 0。游標格仍是設備左上角。
- E／Q 畫線：正交折線、拖曳中按 R 加轉折、同媒質吸附、自由端延伸、方向一致才接合。新線走 `addPipeline`，延伸與接合走 `extendPipeline`，一次歷史。
- 從設備埠拉線與 E／Q 同一套。原本的 R 翻轉轉角、以及穿過端點改走空隙，拿掉。
- 管線選取與刪除：單擊選整條，框選只選框到的格。Delete／Backspace 刪被選的設備與管線格，剩下的段各自成線。

連接中的預覽也在這份認領裡（對應媒質的圖塊、50% 不透明度）。MBD 這週不改同一段。

---

## 2. 本週要做完

1. **整理是否違規。** 不復用已有接口與函式，算違規。對過 `addPipeline`、`removePipeline`、既有歷史。`extendPipeline` 若現有接口做得到，就改走現有的；做不到，PR 寫為什麼要新接口。
2. **頂欄。** `AppHeader` 那顆 `i-lucide-crop`（重置視角）現在接到 `viewport.reset()`。改呼叫已有的 `canvasStore.toggleGrid()`。`GridCanvas` 格線那一組讀 `showGrid`。對不上功能的圖示一起改，PR 寫每一顆從什麼改成什麼。
3. **樣式，有時間才做。** 標題 `font-light`、地區與復原之間的 `w-px` 白線、按鈕陰影、地區按鈕 `rounded-none`。paper 的稿先到就照稿；未到就停，PR 寫「樣式停在等稿」。

---

## 3. 不要做

- 把 `dev/cake1207` 整支直接合進 master
- 改 `MachineCard`、右側總覽、引擎、`Electric.vue`
- 重做物件圖裁切
- 再做一份跟 toby 平行的彎折

---

## 4. DoD

- [ ] 認領範圍與 PR #107 回覆一致，並另開實作 PR
- [ ] PR 寫每一處是復用既有接口，或為什麼要新接口
- [ ] 頂欄那顆按一下格線消失，再按一次出現，不再置中
- [ ] 樣式沒做完時，PR 寫停在第幾步

未交：頂欄維持現況。認領的功能留在分支，不換人重做。
