/**
 * toolbarMachines selector 單元測試（V11-H1）
 */

import { describe, it, expect } from 'vitest';
import {
    DEFAULT_TOOLBAR_MACHINE_TAG,
    TOOLBAR_CATEGORY_LABELS,
    TOOLBAR_MACHINE_TAGS,
    formatMachineSizeText,
    getMachineIconUrl,
    getToolbarMachineIconUrl,
    listToolbarMachines,
} from '@/editor/toolbar/toolbarMachines';

describe('toolbarMachines', () => {
    it('預設分類為基礎生產且含粉碎機 3×3', () => {
        expect(DEFAULT_TOOLBAR_MACHINE_TAG).toBe('基礎生產');
        const rows = listToolbarMachines();
        const crusher = rows.find((r) => r.id === 'crusher');
        expect(crusher).toMatchObject({
            name: '粉碎機',
            sizeText: '3×3',
            width: 3,
            height: 3,
        });
    });

    it('塑型機／灌裝機佔格文字與 width×height 一致', () => {
        expect(
            listToolbarMachines('基礎生產').find((r) => r.id === 'shaping_machine')?.sizeText,
        ).toBe('3×3');
        expect(
            listToolbarMachines('合成製造').find((r) => r.id === 'filling_machine')?.sizeText,
        ).toBe('6×4');
    });

    it('物流設備含分流器 1×1', () => {
        const rows = listToolbarMachines('物流設備');
        expect(rows.find((r) => r.id === 'splitter')).toMatchObject({
            name: '分流器',
            sizeText: '1×1',
        });
    });

    it('formatMachineSizeText', () => {
        expect(formatMachineSizeText({ width: 2, height: 4 })).toBe('2×4');
    });

    it('有圖的機型帶 iconUrl；沒有圖的機型為 undefined', () => {
        expect(getMachineIconUrl('crusher')).toMatch(/crusher.*\.webp/);
        expect(listToolbarMachines('基礎生產').find((r) => r.id === 'crusher')?.iconUrl).toBe(
            getToolbarMachineIconUrl('crusher'),
        );
        /** 物流元件圖由 fetch-item-icons.mjs 產生 */
        expect(listToolbarMachines('物流設備').find((r) => r.id === 'splitter')?.iconUrl).toMatch(
            /splitter.*\.webp/,
        );
        /** 專案自訂的源／匯節點在遊戲裡沒有對應建築，沒有圖 */
        expect(getMachineIconUrl('item_source')).toBeUndefined();
        expect(getToolbarMachineIconUrl('item_source')).toBeUndefined();
    });

    it('工具列優先用去掉底部淡出的工具列專用圖，沒有時退回原圖', () => {
        expect(getToolbarMachineIconUrl('crusher')).toMatch(/toolbar\/crusher.*\.webp/);
        expect(getToolbarMachineIconUrl('crusher')).not.toBe(getMachineIconUrl('crusher'));
        /** 物流元件圖不在遊戲大圖示表內，沒有工具列專用圖 */
        expect(getToolbarMachineIconUrl('splitter')).toBe(getMachineIconUrl('splitter'));
    });

    it('每個分類都有兩字顯示文字', () => {
        for (const tag of TOOLBAR_MACHINE_TAGS) {
            expect(TOOLBAR_CATEGORY_LABELS[tag]).toHaveLength(2);
        }
    });
});
