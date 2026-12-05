/**
 * 物品圖示查詢（L2）
 *
 * 圖檔與對照表由 `docs/harry/scripts/fetch-item-icons.mjs` 從遊戲資料產生：
 * `src/assets/items/<遊戲 iconId>.webp`，以及 `icon-map.json`（繁中物品名稱 → iconId）。
 * 專案的物品 id 就是繁中名稱，所以直接以名稱查詢。
 */

import iconIdByName from '@/assets/items/icon-map.json';

/** 物品圖：iconId → 打包後 URL。以檔名作 key，不依賴 glob 回傳路徑的格式 */
const itemIconUrls = new Map(
    Object.entries(
        import.meta.glob<string>('@/assets/items/*.webp', { eager: true, import: 'default' }),
    ).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.webp'.length), url]),
);

/**
 * 依物品名稱查圖片 URL。
 * @param name 物品繁中名稱（瓶裝素材傳顯示用的瓶名）
 * @returns 沒有對照或圖檔時為 `undefined`，交給元件的缺圖貼圖
 */
export function getItemIconUrl(name: string): string | undefined {
    const iconId = (iconIdByName as Record<string, string>)[name];
    return iconId ? itemIconUrls.get(iconId) : undefined;
}
