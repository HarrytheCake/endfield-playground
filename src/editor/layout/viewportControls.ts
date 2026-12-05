/**
 * 佈局畫布視角的對外控制（L2）
 *
 * 視角狀態（縮放、平移）由 LayoutView 內的 `useGridViewport` 持有，頂欄的縮放滑桿與重置鈕
 * 不在同一棵元件子樹內。LayoutView 掛載時登記控制介面，頂欄透過 `useViewportControls` 讀取；
 * 畫布未掛載時為 `null`，頂欄據此停用對應按鈕。
 */

import { computed, shallowRef, type ComputedRef, type Ref } from 'vue';

/** 頂欄可用的視角操作 */
export interface ViewportControls {
    /** 目前縮放倍率（唯讀） */
    zoom: Readonly<Ref<number>>;
    /** 縮放下限 */
    minZoom: number;
    /** 縮放上限 */
    maxZoom: number;
    /**
     * 以畫布中心為錨點縮放到指定倍率（超出上下限會被夾住）。
     * @param nextZoom 目標倍率
     */
    setZoom: (nextZoom: number) => void;
    /** 回到預設視角（倍率 1、無平移） */
    reset: () => void;
}

/** 目前登記的控制介面；同一時間只有一個佈局畫布 */
const current = shallowRef<ViewportControls | null>(null);

/**
 * 登記畫布的視角控制；回傳的函式在畫布卸載時呼叫以撤銷登記。
 * @param controls 畫布提供的控制介面
 * @returns 撤銷登記；只在仍是同一份登記時才清空，避免新畫布先掛載後被舊畫布清掉
 */
export function registerViewportControls(controls: ViewportControls): () => void {
    current.value = controls;
    return () => {
        if (current.value === controls) current.value = null;
    };
}

/**
 * 取得目前的視角控制。
 * @returns 唯讀參照；畫布未掛載時值為 `null`
 */
export function useViewportControls(): ComputedRef<ViewportControls | null> {
    return computed(() => current.value);
}
