/**
 * groupTransform — 群組平移與繞樞紐格旋轉
 *
 * 釘：順時針方向、非正方設備轉後佔格、成員相對位置不變、轉四次回原位、平移與 z 保留。
 */

import { describe, expect, it } from 'vitest';
import { groupPivotCell, transformGroup, type GroupMember } from '@/editor/layout/groupTransform';

/** 建立成員快照 */
function member(
    id: string,
    x: number,
    y: number,
    width = 1,
    height = 1,
    rotation: GroupMember['rotation'] = 0,
): GroupMember {
    return { id, position: { x, y, z: 0 }, rotation, width, height };
}

describe('transformGroup', () => {
    it('只平移：位置加上位移，旋轉不變', () => {
        const [result] = transformGroup([member('a', 1, 2)], {
            dx: 3,
            dy: -1,
            steps: 0,
            pivot: { x: 0, y: 0 },
        });
        expect(result).toEqual({ id: 'a', position: { x: 4, y: 1, z: 0 }, rotation: 0 });
    });

    it('順時針：右邊的鄰居轉到下方', () => {
        const result = transformGroup([member('a', 0, 0), member('b', 1, 0)], {
            dx: 0,
            dy: 0,
            steps: 1,
            pivot: { x: 0, y: 0 },
        });
        expect(result.map((r) => r.position)).toEqual([
            { x: 0, y: 0, z: 0 },
            { x: 0, y: 1, z: 0 },
        ]);
        expect(result.map((r) => r.rotation)).toEqual([1, 1]);
    });

    it('3×1 設備繞中間格轉 90 度：變成 1×3 且中間格不動', () => {
        const [result] = transformGroup([member('a', 0, 1, 3, 1)], {
            dx: 0,
            dy: 0,
            steps: 1,
            pivot: { x: 1, y: 1 },
        });
        expect(result.position).toEqual({ x: 1, y: 0, z: 0 });
        expect(result.rotation).toBe(1);
    });

    it('轉四次回到原位與原旋轉', () => {
        const members = [member('a', 2, 3, 2, 3, 1), member('b', 5, 1, 3, 3, 2)];
        const result = transformGroup(members, { dx: 0, dy: 0, steps: 4, pivot: { x: 4, y: 4 } });
        expect(result.map((r) => r.position)).toEqual(members.map((m) => m.position));
        expect(result.map((r) => r.rotation)).toEqual([1, 2]);
    });

    it('保留 z 層', () => {
        const [result] = transformGroup(
            [{ ...member('a', 0, 0), position: { x: 0, y: 0, z: 1 } }],
            { dx: 1, dy: 1, steps: 2, pivot: { x: 0, y: 0 } },
        );
        expect(result.position.z).toBe(1);
    });
});

describe('groupPivotCell', () => {
    it('取外框中心所在的格', () => {
        expect(groupPivotCell([member('a', 0, 0, 3, 3)])).toEqual({ x: 1, y: 1 });
        expect(groupPivotCell([member('a', 0, 0), member('b', 4, 2)])).toEqual({ x: 2, y: 1 });
    });
});
