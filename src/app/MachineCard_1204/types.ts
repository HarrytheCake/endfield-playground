import type { FormulaItem } from '../../components/FormulaItem/types';

export type { FormulaItem };

/**
 * 機器卡片的三種模式類型。
 * - `regular`：一般加工機器（有配方列表與目前配方）
 * - `depot-take`：倉庫取貨口（可搜尋並選取輸出物品）
 * - `depot-save`：倉庫存貨口（僅顯示目前正在存入的物品）
 */
export type MachineCardType = 'regular' | 'depot-take' | 'depot-save';

/**
 * 一般機器（Regular）下半部配方列表中的單筆配方資料。
 * 配方內的輸入與輸出物品直接複用 FormulaItem 元件規格。
 */
export interface Formula {
    /** 單次生產週期（秒），顯示於配方上方「週期{duration}s」；未提供時顯示 `-` */
    duration?: number;
    /** 配方所需的輸入物品列表 */
    input: FormulaItem[];
    /** 配方產出的輸出物品列表 */
    output: FormulaItem[];
    /** 是否為目前選取（即正在運行）的配方：置頂並標示「正在運作中」；單選由資料來源保證 */
    isRunning?: boolean;
}

/**
 * 倉庫取貨／存貨用的基礎物品規格。
 * 基於 FormulaItem，但強制要求 `name` 以便於顯示與搜尋過濾。
 */
export interface DepotItem extends FormulaItem {
    /** 物品名稱（必填，供顯示與搜尋過濾使用） */
    name: string;
}

/**
 * 倉庫取貨口（Depot Take）下半部可選取的物品規格。
 */
export interface DepotTakeItem extends DepotItem {
    /** 是否為目前選取的物品（用於置頂與高亮顯示；單選由資料來源保證） */
    selected?: boolean;
}

/**
 * 三種機器卡片共用的基礎屬性（識別碼、標題、耗電量、機器圖片）。
 */
export interface MachineCardBaseProps {
    /** 機器唯一識別碼 */
    id: string;
    /** 機器名稱，顯示於標題「已選取：{name}」 */
    name: string;
    /** 機器運行耗電量文字描述（例如「10kW」）；未提供時顯示 `-` */
    power?: string;
    /** 機器外觀展示圖片網址或本地資源路徑；未提供時由元件內部 fallback 顯示紫黑缺失貼圖（src/assets/machines/missing.webp） */
    iconUrl?: string;
    /** 卡片是否已被收合：右緣三角形翻成向右，點擊改為觸發 `expand`；位移動畫由上層負責 */
    collapsed?: boolean;
    /**
     * 卡片可用的最大高度（px），由上層依版面給定（例如扣掉下方工具列）；未提供時只受視窗底部限制。
     * 顯示高度與拉伸上限都取此值，但不低於最小高度，再不夠時由上層捲動。
     */
    maxHeight?: number;
}

/**
 * 一般機器（Regular）卡片屬性。
 */
export interface RegularMachineCardProps extends MachineCardBaseProps {
    /** 卡片類型：一般機器 */
    type: 'regular';
    /** 當前已選取的配方文字描述，顯示於上半部「目前配方」；未提供時顯示 `-` */
    selectedRecipe?: string;
    /** 上半部「輸入物品」列表（每筆為已格式化字串，如 `'紫晶礦(30/s)'`） */
    inputItems: string[];
    /** 下半部可供選擇的配方列表（以各筆的 `isRunning` 標記目前運行項目） */
    formulas: Formula[];
}

/**
 * 倉庫取貨口（Depot Take）卡片屬性。
 */
export interface DepotTakeMachineCardProps extends MachineCardBaseProps {
    /** 卡片類型：倉庫取貨口 */
    type: 'depot-take';
    /** 上半部「輸出物品」列表（每筆為已格式化字串，如 `'紫晶礦(30/s)'`） */
    outputItems: string[];
    /** 下半部可供搜尋與點選的所有物品列表（以各筆的 `selected` 標記目前選取項目） */
    items: DepotTakeItem[];
}

/**
 * 倉庫存貨口（Depot Save）卡片屬性。
 */
export interface DepotSaveMachineCardProps extends MachineCardBaseProps {
    /** 卡片類型：倉庫存貨口 */
    type: 'depot-save';
    /** 上半部「輸入物品」列表（每筆為已格式化字串，如 `'紫晶礦(30/s)'`） */
    inputItems: string[];
    /** 下半部顯示目前正在存入倉庫的物品；閒置未存入時為空陣列 */
    savingItems: DepotItem[];
}

/**
 * MachineCard 機器卡片元件之屬性定義（判別聯集，依 `type` 區分三種模式）。
 */
export type MachineCardProps =
    | RegularMachineCardProps
    | DepotTakeMachineCardProps
    | DepotSaveMachineCardProps;

/**
 * MachineCard 機器卡片元件之事件定義。
 */
export interface MachineCardEmits {
    /** Regular 模式：點擊下半部配方時觸發，回傳點擊的配方資料與其於 `formulas` 中的索引 */
    (e: 'select-recipe', recipe: Formula, index: number): void;
    /** Depot Take 模式：點擊下半部物品時觸發，回傳點擊的物品資料與其於 `items` 中的原始索引；選取與取消由上層改 `selected` 決定 */
    (e: 'select-item', item: DepotTakeItem, index: number): void;
    /** 點擊右緣黃色三角形時對外觸發，通知上層收起卡片 */
    (e: 'collapse'): void;
    /** 收合狀態下點擊右緣黃色三角形時對外觸發，通知上層展開卡片 */
    (e: 'expand'): void;
}
