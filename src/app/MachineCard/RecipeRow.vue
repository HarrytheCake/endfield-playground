<script setup lang="ts">
import { computed, ref } from 'vue';
import { useEventListener, useScroll } from '@vueuse/core';
import FormulaItem from '@/components/FormulaItem/Index.vue';
import { useDragScroll } from '@/composables/useDragScroll';
import type { Formula } from './types';

/** 可用配方一覽中單筆配方（週期、運行標籤與可橫向捲動的物品列）之屬性定義 */
defineProps<{
    /** 要顯示的配方；`isRunning` 為 true 時視為正在運行 */
    recipe: Formula;
}>();

const rowRef = ref<HTMLElement | null>(null);

/** 內容變動（例如換成另一筆配方）時重新判斷兩側是否還能捲動 */
const { arrivedState } = useScroll(rowRef, {
    offset: { left: 1, right: 1 },
    observe: { mutation: true },
});

/** 左側還有內容可捲時顯示左側提示，右側同理；兩側都捲不動時都不顯示 */
const canScrollLeft = computed(() => !arrivedState.left);
const canScrollRight = computed(() => !arrivedState.right);

useDragScroll(rowRef);

/** 滑鼠滾輪水平捲動，並阻斷外層垂直滾動穿透 */
function onWheel(e: WheelEvent): void {
    const el = rowRef.value;
    if (!el || el.scrollWidth <= el.clientWidth) return;

    e.preventDefault();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    el.scrollLeft += delta;
}

useEventListener(rowRef, 'wheel', onWheel, { passive: false });
</script>

<template>
    <div class="recipe">
        <div class="recipe-head">
            <span class="duration">週期{{ recipe.duration ?? '-' }}s</span>
            <!-- 設計稿 running：僅正在運行（isRunning）的配方顯示 -->
            <span v-if="recipe.isRunning" class="running-badge">
                <svg width="20" height="12" viewBox="0 0 20 12" fill="none" aria-hidden="true">
                    <path d="M0 0.35L9.8 6L0 11.65Z" fill="#2B2B2B" />
                    <path d="M10 0.35L19.8 6L10 11.65Z" fill="#2B2B2B" />
                </svg>
                正在運作中
            </span>
        </div>

        <div class="row-wrapper">
            <div ref="rowRef" class="row" :class="{ running: recipe.isRunning }">
                <template v-for="(item, index) in recipe.input" :key="`in-${index}`">
                    <span v-if="index > 0" class="operator plus">+</span>
                    <FormulaItem :item="item" />
                </template>
                <span class="operator arrow">→</span>
                <template v-for="(item, index) in recipe.output" :key="`out-${index}`">
                    <span v-if="index > 0" class="operator plus">+</span>
                    <FormulaItem :item="item" />
                </template>
            </div>

            <div v-if="canScrollLeft" class="scroll-hint left" />
            <div v-if="canScrollRight" class="scroll-hint right" />
        </div>
    </div>
</template>

<style scoped>
.recipe-head {
    display: flex;
    align-items: center;
    gap: 5px;
    height: 20px;
    margin-bottom: 4px;
}

/* 設計稿「週期」文字框寬 78px，運行標籤因此固定在 left 82.92px（78＋間距 5） */
.duration {
    min-width: 78px;
    font-size: 18px;
    font-weight: 400;
    line-height: 20px;
    color: #cfcfcf;
}

.running-badge {
    display: inline-flex;
    align-items: center;
    /* 設計稿 running：兩個三角形起於左側 8px、間隔 10px，文字起於 30px */
    gap: 2px;
    width: 105px;
    padding-left: 8px;
    box-sizing: border-box;
    height: 20px;
    border-radius: 4px;
    background: #eefd1c;
    font-size: 14px;
    font-weight: 500;
    line-height: 16px;
    color: #2b2b2b;
    white-space: nowrap;
}

.row-wrapper {
    position: relative;
}

.row {
    display: flex;
    align-items: center;
    gap: 3px;
    height: 93px;
    box-sizing: border-box;
    padding: 10px 0 7px 14px;
    overflow-x: auto;
    background: rgba(43, 43, 43, 0.2);
    color: #cfcfcf;
    cursor: grab;
    user-select: none;
    scrollbar-width: none;
}

.row::-webkit-scrollbar {
    display: none;
}

/* 設計稿正在運行的配方底色較深（不透明度 0.5，其餘 0.2） */
.row.running {
    background: rgba(43, 43, 43, 0.5);
}

/* flex 容器捲到底時 padding-right 會被吃掉，改用尾端佔位保留與左側相同的留白 */
.row::after {
    content: '';
    flex: 0 0 14px;
    height: 1px;
}

.row :deep(img) {
    -webkit-user-drag: none;
    pointer-events: none;
}

.operator {
    flex-shrink: 0;
    font-size: 16px;
    font-weight: 700;
    line-height: 19px;
    text-align: center;
}

.operator.plus {
    width: 10px;
}

.operator.arrow {
    width: 35px;
}

/* 設計稿 scolling hint：10px 漸層底＋白色箭頭，提示該側仍可捲動 */
.scroll-hint {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 13px;
    pointer-events: none;
}

.scroll-hint::before,
.scroll-hint::after {
    content: '';
    position: absolute;
}

.scroll-hint::before {
    top: 0;
    bottom: 0;
    width: 10px;
}

.scroll-hint::after {
    top: 50%;
    width: 7px;
    height: 13px;
    transform: translateY(-50%);
    background: #ffffff;
}

.scroll-hint.left {
    left: 0;
}

.scroll-hint.left::before {
    left: 0;
    background: linear-gradient(270deg, rgba(71, 71, 71, 0) 0%, #3c3c3c 100%);
}

.scroll-hint.left::after {
    left: 5px;
    clip-path: polygon(100% 0, 100% 100%, 0 50%);
}

.scroll-hint.right {
    right: 0;
}

.scroll-hint.right::before {
    right: 0;
    background: linear-gradient(90deg, rgba(71, 71, 71, 0) 0%, #3c3c3c 100%);
}

.scroll-hint.right::after {
    right: 5px;
    clip-path: polygon(0 0, 0 100%, 100% 50%);
}
</style>
