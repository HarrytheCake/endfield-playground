# Figma 設計稿 ↔ 程式元件對照表

**最後更新：** 2026-12-05（harry 整理，對照結果已經使用者逐項確認）
**用途：** 實作或修改 UI 前，先在這裡找到對應的 Figma frame，再照稿取數值與動畫。稿與程式對不上時，到 Discord 問 paper，不要自己補設計。

---

## 0. 設計稿來源

- **檔案：** <https://www.figma.com/design/sBhcmPITSwMGhQg5f5hZlz/>（檔名「禿忘救命啊 (Copy)」，是副本，可能落後 paper 的原檔）
- **頁面：** `2041:14`「我救火真的假的 (真的)」是現行稿；`0:1`「Orign」是舊稿，不用
- **在 Figma 找節點：** 網址加上 `?node-id=<id>`，把 id 的 `:` 換成 `-`，例如 `2465:87` → `?node-id=2465-87`
- **資料時間：** 結構取自 2026-12-05 的頁面讀取；文字與動畫取自 2026-10-26 的 REST 匯出。**10/26 之後新增的 frame 沒有文字與動畫資料**，表中標「10/26 後新增」

### 0.1 全稿共通的動畫規則

稿內沒有關鍵影格動畫，所有動畫都是 prototype 互動：

| 情境 | 稿的設定 |
|------|----------|
| 按鈕狀態切換（按下、點選、選取） | 淡入淡出（Dissolve）0.3s，ease-out |
| 傳送帶／管道圖塊切換選取狀態 | 淡入淡出 0.1s，ease-out |
| 面板開啟 | 滑入（Move in）0.3s，ease-out；方向見各面板 |
| 面板關閉 | 直接關閉，無動畫 |

> 滑入方向是「移動方向」：物件資訊卡從左滑入、產線總覽從右滑入、工具列由下往上滑入（已與使用者確認）。

---

## 1. 物件資訊卡 MachineCard ↔ `2465:87` Equipment Information（451×686）

程式位置：`src/app/MachineCard/`（L3，owner shirone）

| 程式 | Figma | 稿內內容 |
|------|-------|----------|
| `Index.vue` | `2465:87`＋底板 `2638:661` | 卡片外框與底色 |
| `Title.vue` | `2465:88` Title | 「物件資訊面板」 |
| `Machine.vue` | `2465:305` image（153×153） | 機器圖 |
| `Info.vue` | `2465:293` information | 「已選取：精煉爐」、`KW 2465:298`（尺寸 3*3、耗電量 10kW）、`formula 2465:301`（目前配方 紫晶纖維(15s)）；第二組配方 `3705:1337`（10/26 後新增） |
| `FormulaList.vue` | `2465:91` formula | 標題「可用配方一覽」（`2465:292`）＋列表 `2465:93` |
| `SingleFormula.vue` | `2465:94`／`2465:146`／`2465:188`／`2465:329` | 每列一筆配方（424×117） |
| `Button.vue` | `2465:306` collapse button（24×39） | 右緣收合三角形 |
| —（暫不處理） | `3962:248` collapse button（13×8） | 配方列表上方的小箭頭，10/26 後新增，用途待定 |

**動畫與觸發：**

- **開啟：** 滑入（由左進場），0.3s ease-out
- **觸發條件（已確認兩者都要成立）：** 在工具列點選機器（稿的設定，`2160:2`）**以及**在畫布選取已放置的設備（目前程式的行為）
- **關閉：** 按 `2465:306` 直接關閉
- **現況差異：** 程式目前沒有滑入動畫；工具列點機器不會開卡片

### 1.1 取貨口／存貨口資訊卡（10/26 後新增）

| Figma | 說明 |
|-------|------|
| `3885:247` Equipment Information Deport Unloader | 取貨口資訊卡；`3885:256` Material Export select＋`3887:748` Bar Search（素材選擇與搜尋） |
| `3712:1661` Equipment Information Deport Loader | 存貨口資訊卡；`3712:1670` Material Export select |

W1130 由 paper（P1 稿）與 shirone（S1 程式）處理。`src/editor/sourceOutput/SourceOutputPanel.vue` 的素材選擇與上述 Material Export select 性質相近，日後可參考。

---

## 2. 畫面其他區塊

| 程式 | Figma | 稿的動畫 | 現況差異 |
|------|-------|----------|----------|
| **產線總覽** `src/app/StatsPanel/` | `2302:81` Production Overview；程式已用 `data-figma-id` 標註（`2302:82` Detail、`2302:83` Attention、`2302:100` Result、`2302:138` Lable 等） | 開：`2302:165` 從右滑入 0.3s ease-out；關：`2302:187`；點 Attention 內的項目會捲動到 `2302:101` | `MainLayout.vue` 用寬度變化 150ms ease，時長與方式都不同 |
| **工具列** `src/editor/toolbar/ToolbarPanel.vue` | `2302:176` Tools Selection：頂條 `2404:146`、分類與機器 `2404:129`、視角切換 `2302:190` | 重開：`2302:178` 由下往上滑入 0.3s ease-out；分類按鈕淡入淡出 0.3s；機器按鈕有按下狀態並自動彈回（`2156:97`／`2156:99`）；點機器開啟物件資訊卡 | 收合用 300ms **ease-in-out**（稿為 ease-out）；分類顏色 300ms ease-out 已相符 |
| 視角切換（工具列內） | `2302:190`；按鈕狀態組 `2186:94`／`2186:110`／`2186:114`（Default／click） | 點擊淡入淡出 0.3s | 已有，300ms ease-out |
| **頂欄** `src/editor/navbar/Navbar.vue` | `2067:78` Panel／Header：標題「終末地集成工業模擬器 ver1.0.0」＋`2302:154`：Settings `2160:113`、Import `2160:122`、Export `2160:119`、區域 `2392:92`、Undo `2160:151`、Redo `2160:147`、frame `2167:195`、Zoom `2092:41` | 各按鈕按下淡入淡出 0.3s | **應對齊設計稿**（已確認）；目前只有「選取／移動畫布／管線」三顆與檔名標籤。負責人待定 |
| **區域下拉** `src/components/BaseRegionSelector/` | `2392:104` Size：主要核心·四號谷地／次要核心·四號谷地／主要核心·武陵 | 點區域按鈕後，在按鈕下方 51px 處淡入 0.3s | 已確認對應；目前未掛在正式頁 |
| 警示圖示 `src/components/WarningIcon/` | `3520:134` icon warning（Default／click）；icons 區 `2121:100` warning、`2121:102` error | 點擊切換狀態 | 未逐項比對 |
| —（暫不處理） | `2430:364` Hint（錯誤 799／警示 325 計數） | 無 | 已確認暫時忽略 |

---

## 3. 佈局畫布

程式位置：`src/editor/layout/`（`LayoutView.vue`、`GridCanvas.vue` 屬 L2；`shapes/` 下為外形元件）。Figma 位置：`2041:15` Main 內的示意與 `2062:21` assets 區。

| 程式 | Figma | 說明 |
|------|-------|------|
| 畫布底圖 | `2066:70` Canvas（Canvas、Grid、Gradient、DashLine） | 底色、格線、漸層、虛線框 |
| `DeviceShape.vue` | `2570:213` Equipment（3×3，135px）、`2570:329`（5×5，225px） | 一般設備 |
| `DeviceShape.vue` 選取 | `2590:566` Equipment select | 含 highlight 圖層 |
| `DeviceShape.vue` 異常 | `2570:433` Item error | 錯誤狀態 |
| 落子預覽（拿取中） | `2570:424` Equipment placement block | 拿取設備時的佔格框 |
| 缺電圖示 | `2573:501` 設備內電池圖示；icons 區 `2573:503` icon battery | 對應 `DeviceShape` 的 `unpowered` |
| `Electric.vue`（供電樁） | `2573:543` Electric：90px 圓形＋540×540 `Area`（供電範圍）；`2783:1078` 加上選取 highlight | |
| `PipelineShape.vue` | `2913:109` conveyor（直段 `2783:843` 等、彎段 `2783:933` 等）；管道 `3253:196` 等；異常 `3253:159`、`3539:132`、`3253:186`；素材圖塊 `3417:123`／`3417:139`／`3417:153`／`3417:165`（Default／click） | 圖塊選取狀態切換 0.1s |
| 物流設備 | `2570:231` converger、`2570:386` Belt bridge、`2570:307` pipe splitter | W1130 goodmorning 補物流圖 |
| 框選 | `2570:421` Select（540×225） | 尚未實作，不在本週範圍 |

---

## 4. 沒有對應或不使用

- **稿內沒有：** 快捷鍵設定面板（稿只有 Settings 按鈕）、流程視角（`src/components/FlowChart/`）、舊元件（`FactoryCanvas`、`InspectorSidebar`、`ProductionStats`）
- **不使用的稿：** `2494:87`「Trash meow」區（存檔提示、舊按鈕，屬廢棄草稿）、`0:1`「Orign」頁、`3650:132` sample（10/26 後新增，內容未確認）

---

## 5. 待決事項

| # | 事項 | 狀態 |
|---|------|------|
| 1 | 頂欄改成設計稿樣式的負責人 | 待定 |
| 2 | `3962:248` 小箭頭的用途 | 暫不處理 |
| 3 | `2430:364` 錯誤／警示計數 | 暫時忽略 |
| 4 | 10/26 後新增 frame 的文字與動畫 | 需重新匯出設計稿資料後補上 |
