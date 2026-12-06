/**
 * 群組移動與旋轉的格座標換算（L2 純函式）
 *
 * 拖曳中按旋轉鍵、或對框選群組按旋轉鍵時，整組設備繞同一個樞紐格順時針轉 90 度，
 * 再平移。結果只是預覽或要交給 `layoutStore.transformDevices` 的資料，不寫 store。
 */

import type { Rotation } from '@/types/editor';
import type { Position } from '@/types/euclideanSpace';
import { resolveDisplayGrid } from '@/utils/portUtils';

/** 參與變換的一台設備（取自 store 的快照） */
export interface GroupMember {
    /** 設備實例識別 */
    readonly id: string;
    /** 變換前的左上角格 */
    readonly position: Readonly<Position>;
    /** 變換前的旋轉步數 */
    readonly rotation: Rotation;
    /** 機型原始寬度（格，未旋轉） */
    readonly width: number;
    /** 機型原始高度（格，未旋轉） */
    readonly height: number;
}

/** 變換後的位置與旋轉 */
export interface GroupPlacement {
    /** 設備實例識別 */
    readonly id: string;
    /** 變換後的左上角格，z 沿用原值 */
    readonly position: Position;
    /** 變換後的旋轉步數 */
    readonly rotation: Rotation;
}

/** 一次群組變換的參數 */
export interface GroupTransform {
    /** 平移格數（X） */
    readonly dx: number;
    /** 平移格數（Y） */
    readonly dy: number;
    /** 順時針旋轉 90 度的次數；0 表示只平移 */
    readonly steps: number;
    /** 旋轉中心所在的格；以該格中心為軸，旋轉後各設備仍落在整數格 */
    readonly pivot: Readonly<Pick<Position, 'x' | 'y'>>;
}

/** 兩軸都在半格上的旋轉中心 */
interface CellCenter {
    /** 世界連續格 X */
    x: number;
    /** 世界連續格 Y */
    y: number;
}

/**
 * 取一台設備旋轉後的實際佔格範圍（左上含、右下不含）。
 * @param member 設備快照
 * @returns 世界格座標的矩形
 */
export function memberBounds(member: GroupMember): {
    left: number;
    top: number;
    right: number;
    bottom: number;
} {
    const display = resolveDisplayGrid(member.width, member.height, member.rotation);
    return {
        left: member.position.x,
        top: member.position.y,
        right: member.position.x + display.widthCells,
        bottom: member.position.y + display.heightCells,
    };
}

/**
 * 群組外框中心最接近的格；對群組按旋轉鍵時用它當樞紐，讓整組大致原地轉。
 * @param members 群組成員，至少一台
 * @returns 樞紐格（整數）
 */
export function groupPivotCell(members: readonly GroupMember[]): Pick<Position, 'x' | 'y'> {
    const bounds = members.map(memberBounds);
    const left = Math.min(...bounds.map((b) => b.left));
    const top = Math.min(...bounds.map((b) => b.top));
    const right = Math.max(...bounds.map((b) => b.right));
    const bottom = Math.max(...bounds.map((b) => b.bottom));
    return { x: Math.floor((left + right - 1) / 2), y: Math.floor((top + bottom - 1) / 2) };
}

/**
 * 將一點繞中心順時針轉 90 度 `steps` 次（畫面座標 y 向下）。
 * @param point 要轉的點
 * @param center 旋轉中心
 * @param steps 次數，會取 0–3
 * @returns 轉後的點
 */
function rotateAround(point: CellCenter, center: CellCenter, steps: number): CellCenter {
    let x = point.x - center.x;
    let y = point.y - center.y;
    for (let i = 0; i < ((steps % 4) + 4) % 4; i += 1) {
        [x, y] = [0 - y, x];
    }
    return { x: center.x + x, y: center.y + y };
}

/**
 * 對整組設備套用「繞樞紐格旋轉，再平移」。
 * 樞紐取格中心（整數 + 0.5），設備角點都是整數，轉完仍是整數，成員之間的相對位置不變。
 * @param members 變換前的成員快照
 * @param transform 平移、旋轉次數與樞紐格
 * @returns 每台的新位置與旋轉，順序同 `members`
 * @example
 * transformGroup(members, { dx: 2, dy: 0, steps: 1, pivot: { x: 3, y: 3 } });
 */
export function transformGroup(
    members: readonly GroupMember[],
    transform: GroupTransform,
): GroupPlacement[] {
    const center = { x: transform.pivot.x + 0.5, y: transform.pivot.y + 0.5 };
    return members.map((member) => {
        const bounds = memberBounds(member);
        const a = rotateAround({ x: bounds.left, y: bounds.top }, center, transform.steps);
        const b = rotateAround({ x: bounds.right, y: bounds.bottom }, center, transform.steps);
        return {
            id: member.id,
            position: {
                /** `+ 0` 把 -0 轉成 0，避免比較與序列化出現 -0 */
                x: Math.min(a.x, b.x) + transform.dx + 0,
                y: Math.min(a.y, b.y) + transform.dy + 0,
                z: member.position.z,
            },
            rotation: ((((member.rotation + transform.steps) % 4) + 4) % 4) as Rotation,
        };
    });
}
