/**
 * layoutStore.transformDevices／removeDevices — 群組移動、旋轉、刪除
 *
 * 釘：整批一個歷史步驟、invalid 時整批不寫、未變時 no-op、群組內互換位置不被中間狀態擋。
 */

import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useLayoutStore } from '@/store/layoutStore';
import { useHistoryStore } from '@/store/historyStore';
import type { PlacedDevice } from '@/types/layout';

/** 1×1 分流器，方便排位置 */
function splitter(id: string, x: number, y: number): PlacedDevice {
    return { id, machineType: 'splitter', position: { x, y, z: 0 }, rotation: 0 };
}

describe('layoutStore.transformDevices', () => {
    let layout: ReturnType<typeof useLayoutStore>;
    let history: ReturnType<typeof useHistoryStore>;

    beforeEach(() => {
        setActivePinia(createPinia());
        layout = useLayoutStore();
        history = useHistoryStore();
        layout.addDevice(splitter('a', 0, 0));
        layout.addDevice(splitter('b', 2, 0));
    });

    it('多台移動與旋轉一次寫入，一次 undo 全部還原', () => {
        const result = layout.transformDevices([
            { id: 'a', position: { x: 5, y: 5, z: 0 } },
            { id: 'b', position: { x: 7, y: 5, z: 0 }, rotation: 2 },
        ]);
        expect(result.ok).toBe(true);
        expect(layout.devices.find((d) => d.id === 'a')?.position).toEqual({ x: 5, y: 5, z: 0 });
        expect(layout.devices.find((d) => d.id === 'b')?.rotation).toBe(2);

        history.undo();
        expect(layout.devices.find((d) => d.id === 'a')?.position).toEqual({ x: 0, y: 0, z: 0 });
        expect(layout.devices.find((d) => d.id === 'b')?.position).toEqual({ x: 2, y: 0, z: 0 });
        expect(layout.devices.find((d) => d.id === 'b')?.rotation).toBe(0);
    });

    it('群組內互換位置：整批檢查，不因中間狀態被擋', () => {
        const result = layout.transformDevices([
            { id: 'a', position: { x: 2, y: 0, z: 0 } },
            { id: 'b', position: { x: 0, y: 0, z: 0 } },
        ]);
        expect(result.ok).toBe(true);
        expect(layout.layoutIssues.conflicts).toEqual([]);
    });

    it('任一台不合法：整批不寫、不進歷史', () => {
        const before = history.canUndo;
        const result = layout.transformDevices([
            { id: 'a', position: { x: 9, y: 9, z: 0 } },
            { id: 'missing', position: { x: 1, y: 1, z: 0 } },
        ]);
        expect(result).toEqual({ ok: false, reason: 'invalid', invalidIds: ['missing'] });
        expect(layout.devices.find((d) => d.id === 'a')?.position).toEqual({ x: 0, y: 0, z: 0 });
        expect(history.canUndo).toBe(before);
    });

    it('同一台列兩次視為不合法', () => {
        const result = layout.transformDevices([
            { id: 'a', rotation: 1 },
            { id: 'a', rotation: 2 },
        ]);
        expect(result.ok).toBe(false);
    });

    it('全部與現況相同：no-op，不新增歷史', () => {
        layout.transformDevices([{ id: 'a', rotation: 1 }]);
        history.undo();
        expect(history.canRedo).toBe(true);
        const result = layout.transformDevices([{ id: 'a', position: { x: 0, y: 0, z: 0 } }]);
        expect(result.ok).toBe(true);
        /** no-op 不進歷史，原本的 redo 仍在 */
        expect(history.canRedo).toBe(true);
    });
});

describe('layoutStore.removeDevices', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        const layout = useLayoutStore();
        layout.addDevice(splitter('a', 0, 0));
        layout.addDevice(splitter('b', 2, 0));
        layout.addDevice(splitter('c', 4, 0));
    });

    it('一次刪除多台，一次 undo 全部回來', () => {
        const layout = useLayoutStore();
        expect(layout.removeDevices(['a', 'c']).ok).toBe(true);
        expect(layout.devices.map((d) => d.id)).toEqual(['b']);
        useHistoryStore().undo();
        expect(layout.devices.map((d) => d.id)).toEqual(['a', 'b', 'c']);
    });

    it('任一 id 不存在：整批不刪', () => {
        const layout = useLayoutStore();
        const result = layout.removeDevices(['a', 'missing']);
        expect(result).toEqual({ ok: false, reason: 'invalid', invalidIds: ['missing'] });
        expect(layout.devices).toHaveLength(3);
    });
});
