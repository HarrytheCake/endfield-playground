/**
 * 機器配方 → MachineCard「可用配方一覽」的轉接（L2）
 *
 * 純函式，不讀 store；MainLayout 選中設備後呼叫。
 */

import type { Formula, FormulaItem } from '@/app/MachineCard_1204/types';
import { getRecipesForMachine } from '@/data/products';
import { getMachineMode, type Machine } from '@/types/machine';
import { getItemIconUrl } from './itemIcons';

/**
 * 物品在卡片上顯示的名稱：瓶裝素材（`藍鐵瓶-清水`）只顯示瓶子本身（`藍鐵瓶`），暫不標內容物。
 *
 * @param itemId 物品 id
 * @returns 顯示名稱；非瓶裝素材原樣回傳
 */
export function toItemDisplayName(itemId: string): string {
    return itemId.split('-')[0];
}

/**
 * 配方物品轉成卡片物品：名稱經 `toItemDisplayName`，圖示依顯示名稱查詢。
 *
 * @param itemId 物品 id（繁中名稱）
 * @param amount 數量
 * @returns 卡片物品；查無圖示時不帶 `image`，交給 FormulaItem 的缺圖貼圖
 */
function toFormulaItem(itemId: string, amount: number): FormulaItem {
    const name = toItemDisplayName(itemId);
    const image = getItemIconUrl(name);
    return image ? { name, image, amount } : { name, amount };
}

/**
 * 取得機器在目前型態下的可用配方，轉成 MachineCard 的 `Formula`。
 *
 * 配方只篩型態、不篩環境：卡片是「這台機器能做什麼」的總覽，環境限制由引擎在計算時判斷。
 * 物品圖示來自 `itemIcons`；查無圖示的物品不帶 `image`。
 * 名稱經 `toItemDisplayName`，瓶裝素材只顯示瓶名。
 *
 * @param machine 機器定義
 * @param machineMode 設備型態；缺省依 `modes[0]` 解釋（與引擎一致）
 * @returns 依資料原順序排列的配方；沒有配方的機型（如物流元件）回傳空陣列
 */
export function toMachineCardFormulas(
    machine: Machine,
    machineMode: string | undefined,
): Formula[] {
    const modeId = machine.modes.length > 0 ? getMachineMode(machine, machineMode).id : undefined;
    return getRecipesForMachine(machine.name, modeId).map((recipe) => ({
        duration: recipe.timeSeconds,
        input: recipe.inputs.map((item) => toFormulaItem(item.itemId, item.quantity)),
        output: recipe.outputs.map((item) => toFormulaItem(item.itemId, item.quantity)),
    }));
}
