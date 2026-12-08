# 每週派工（work_dispatch）

| meta | value |
|------|-------|
| version | **v3.29（2026-12-08；W1207 補派供電範圍）** |
| 本週區間 | **2026-12-07 → 2026-12-13**（[WEEK_20261207](./WEEK_20261207.md) **v1.1**） |
| 上週區間 | 2026-11-30 → 2026-12-06（[WEEK_20261130](./WEEK_20261130.md) **v1.1**；已結算） |
| 上游 | [ROADMAP_OUTLINE](../roadmap/ROADMAP_OUTLINE.md) **v1.34** |

---

## 0. 先看這裡

| 你想知道 | 打開 |
|----------|------|
| **我這週要交什麼** | 下表 **1207** |
| 這週全隊／驗收 | [WEEK_20261207.md](./WEEK_20261207.md) |
| **檔案鎖** | [WEEK_20261207.md](./WEEK_20261207.md) §2.2 |
| L1 API／詞彙 | [`/dev/l1-contract-lab`](../aaaaa/dev/USAGE_l1_contract_lab.md)、[LAB 指南](./aaaaa/1018/LAB_l1_contract_guide.md) |

### 本週（12/07–12/13｜管線彎折與頂欄）

| code | 工單 | 一句話 |
|------|------|--------|
| [harry](./harry/1207/) | [H1](./harry/1207/W1207-H1_nav_grid_and_icons.md) | 頂欄圖示改接網格開關，不再置中 |
| [toby](./toby/1207/) | [T1](./toby/1207/W1207-T1_pipeline_bend_and_select.md) | 彎折點；做完再選取與刪除 |
| [shirone](./shirone/1207/) | [S1](./shirone/1207/W1207-S1_machinecard_cleanup.md) | MachineCard 整理成一套，並能關閉 |
| [paper](./paper/1207/) | [P1](./paper/1207/W1207-P1_header_and_close.md) | 頂欄樣式、關閉、物件圖跟上實作 |
| [MBD](./MBD/1207/) | [M1](./MBD/1207/W1207-M1_pipeline_connecting_style.md) | 連接中的半透明管線。加分 |
| [aaaaa](./aaaaa/1207/) | [A1](./aaaaa/1207/W1207-A1_power_coverage.md) | 供電範圍。範圍內才生產，外面停產 |
| [azure9572](./azure9572/1207/) | [Z1](./azure9572/1207/W1207-Z1_power_range.md) | 不寫第二套 |
| [goodmorning](./goodmorning/1207/) | [G0](./goodmorning/1207/W1207-G0_pause.md) | 本週不派 |
| [aaaaa](./aaaaa/1207/) | [A0](./aaaaa/1207/W1207-A0_dispatch.md) | 這批工單 |
| [dernoson](./dernoson/1207/) | [D0](./dernoson/1207/W1207-D0_gate.md) | 守閘 |
| [casey](./casey/README.md) | — | **已退出，不再派工** |

上週工單在各人的 `1130/`。

---

## 1. 定案摘要（全員）

1. **驗收標竿＝2026-12-27。** 現場勾選未回寫，M4 不標全過
2. **harry** 只接頂欄：圖示與網格開關。樣式可以停
3. **toby** 先做管線彎折，再做選取與刪除。不建多選 store
4. **shirone** 整理一套 `MachineCard`，並能關閉選取。**paper** 交頂欄與關閉的稿
5. **MBD** 加分：連接中的半透明管線。**aaaaa** 補電力判斷：供電樁 12×12 內才生產。**azure** 不寫第二套
6. **goodmorning** 本週不派。**dernoson** 守閘。**aaaaa** 交工單，並補電力判斷
7. **avery、casey** 不派工

---

## 2. 目錄

`1207/`＝本週（12/07–12/13）；`1130/`／`1123/`／…＝封存。

---

## 3. 本週狀態

| 檔 | 狀態 |
|----|------|
| WEEK_20261207 | **v1.1** |
| ROADMAP_OUTLINE | **v1.34** |
