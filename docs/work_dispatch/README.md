# 每週派工（work_dispatch）

| meta | value |
|------|-------|
| version | **v3.27（2026-12-01；W1130 發出，驗收標竿延到 12/27）** |
| 本週區間 | **2026-11-30 → 2026-12-06**（[WEEK_20261130](./WEEK_20261130.md) **v1.1**） |
| 上週區間 | 2026-11-23 → 2026-11-29（[WEEK_20261123](./WEEK_20261123.md) **v1.1**；已結算） |
| 上游 | [ROADMAP_OUTLINE](../roadmap/ROADMAP_OUTLINE.md) **v1.31** |

---

## 0. 先看這裡

| 你想知道 | 打開 |
|----------|------|
| **我這週要交什麼** | 下表 **1130** |
| 這週全隊／驗收 | [WEEK_20261130.md](./WEEK_20261130.md) |
| **檔案鎖** | [WEEK_20261130.md](./WEEK_20261130.md) §2.2 |
| L1 API／詞彙 | [`/dev/l1-contract-lab`](../aaaaa/dev/USAGE_l1_contract_lab.md)、[LAB 指南](./aaaaa/1018/LAB_l1_contract_guide.md) |

### 本週（11/30–12/06｜驗收延長後的第一週）

| code | 工單 | 一句話 |
|------|------|--------|
| [aaaaa](./aaaaa/1130/) | [A0](./aaaaa/1130/W1130-A0_item_summary_and_recipe.md) | 源生產為無限；存貨口不算消耗；送出目前配方名稱。會上見 [周會報告](./aaaaa/1130/INTRO_meeting_1130.md) |
| [toby](./toby/1130/) | [T1](./toby/1130/W1130-T1_stats_alerts_and_recipe.md) | 註冊 W001、傳配方名稱、總覽外框對齊頂欄 |
| [harry](./harry/1130/) | [H1](./harry/1130/W1130-H1_canvas_zoom_delete_pipeline.md) | 滾輪、刪設備、管線改掛 PipelineShape、拿取後解除 |
| [paper](./paper/1130/) | [P1](./paper/1130/W1130-P1_object_panel_style.md) | 一般物件資訊與取貨口兩張稿 |
| [shirone](./shirone/1130/) | [S1](./shirone/1130/W1130-S1_object_panel_style.md) | 兩種物件資訊做成 PR |
| [MBD](./MBD/1130/) | [M1](./MBD/1130/W1130-M1_device_icon_and_rotation.md) | 設備讀 webp，並依 rotation 轉動 |
| [goodmorning](./goodmorning/1130/) | [G1](./goodmorning/1130/W1130-G1_logistics_icons.md) | 物流卡片補圖 |
| [dernoson](./dernoson/1130/) | [D0](./dernoson/1130/W1130-D0_gate.md) | 守閘 |
| [azure9572](./azure9572/1130/) | [Z0](./azure9572/1130/W1130-Z0_pause.md) | 本週不派新功能 |
| [casey](./casey/README.md) | — | **已退出，不再派工** |

上週工單在各人的 `1123/`。

---

## 1. 定案摘要（全員）

1. **驗收標竿＝2026-12-27。** 11/29 的程式條件已在 master，現場勾選未回寫，M4 不標全過
2. **aaaaa** 只改產耗語意與配方名稱。右側怎麼畫由 toby 接
3. **toby** 註冊已有的 W001，把配方名稱傳進卡片，並對齊總覽外框
4. **harry** 接畫布：縮放、刪設備、管線樣式、拿取後解除。管線選取排 12/13
5. **paper ↔ shirone** 做物件資訊與取貨口。稿未到，shirone 仍開工
6. **MBD** 改 `DeviceShape` 的圖與旋轉。**goodmorning** 只補物流 webp
7. **azure** 本週不派。**dernoson** 守閘
8. **avery、casey** 不派工

---

## 2. 目錄

`1130/`＝本週（11/30–12/06）；`1123/`／`1109/`／…＝封存。

---

## 3. 本週狀態

| 檔 | 狀態 |
|----|------|
| WEEK_20261130 | **v1.1** |
| ROADMAP_OUTLINE | **v1.31** |
