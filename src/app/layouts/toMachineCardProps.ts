/**
 * 選中設備 → MachineCard_1204 props 的轉接（L2）
 *
 * 純函式，不讀 store；MainLayout 選中設備後呼叫。
 * 依設備性質選卡片模式（設計稿 `2465:87`／`3885:247`／`3712:1661`）：
 * - 可選產出素材的源設備（倉庫取貨口、基礎材料輸出點等）→ `depot-take`
 * - 倉庫存貨口 → `depot-save`
 * - 其餘 → `regular`
 */

import type { MachineCardProps } from '@/app/MachineCard_1204/types';
import { sourceMaterialOptions } from '@/editor/sourceOutput/sourceMaterialOptions';
import { getMachineIconUrl } from '@/editor/toolbar/toolbarMachines';
import type { PlacedDevice } from '@/types/layout';
import type { Machine } from '@/types/machine';
import { getItemIconUrl } from './itemIcons';
import { toMachineCardFormulas } from './toMachineCardFormulas';

/** 倉庫存貨口的機器 id */
const DEPOT_SAVE_MACHINE_ID = 'warehouse_input';

/**
 * 源設備目前產出的文字，如 `紫晶礦(30/min)`；未設定速率時只顯示名稱。
 * @param device 設備實例
 * @returns 未設定產出時為空陣列（卡片顯示 `-`）
 */
function sourceOutputLines(device: PlacedDevice): string[] {
    if (!device.primaryOutput) return [];
    const rate = device.sourceRatePerMin;
    return [rate === undefined ? device.primaryOutput : `${device.primaryOutput}(${rate}/min)`];
}

/**
 * 組出卡片 props。
 * @param device 選中的設備實例
 * @param machine 設備的機器定義
 * @param selectedRecipe 引擎匹配到的配方名稱；尚未提供時卡片顯示 `-`
 * @returns 依設備性質決定 `type` 的卡片 props
 */
export function toMachineCardProps(
    device: PlacedDevice,
    machine: Machine,
    selectedRecipe: string | undefined,
): MachineCardProps {
    const base = {
        id: device.id,
        name: machine.name,
        /** 負值（含 -1 資料未定義）不是耗電量，留給卡片顯示 `-` */
        power: machine.power >= 0 ? `${machine.power}kW` : undefined,
        /** 沒有機器圖的機型為 undefined，卡片改用缺圖貼圖 */
        iconUrl: getMachineIconUrl(machine.id),
    };

    const materials = sourceMaterialOptions(machine);
    if (materials.length > 0) {
        return {
            ...base,
            type: 'depot-take',
            outputItems: sourceOutputLines(device),
            items: materials.map((material) => ({
                name: material.name,
                image: getItemIconUrl(material.name),
                selected: material.name === device.primaryOutput,
            })),
        };
    }

    if (machine.id === DEPOT_SAVE_MACHINE_ID) {
        /** 逐台的存入物品需要引擎逐設備產耗，目前沒有，先顯示 `-` 與空列表 */
        return { ...base, type: 'depot-save', inputItems: [], savingItems: [] };
    }

    return {
        ...base,
        type: 'regular',
        ...(selectedRecipe ? { selectedRecipe } : {}),
        /** 逐台的輸入物品需要引擎逐設備產耗，目前沒有，先顯示 `-` */
        inputItems: [],
        formulas: toMachineCardFormulas(machine, device.machineMode),
    };
}
