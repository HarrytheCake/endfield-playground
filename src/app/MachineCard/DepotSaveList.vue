<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import { useDragScroll } from '@/composables/useDragScroll';
import missingImage from '@/assets/items/missing.webp';
import type { DepotItem } from './types';

/** 倉庫存貨口下半部：正在存入的物品 */
const props = defineProps<{
    /** 正在存入倉庫的物品；閒置時為空陣列 */
    items: DepotItem[];
}>();

/** 點亮的物品（索引）；每個物品各自切換，換一批物品時清空 */
const active = reactive(new Set<number>());
watch(
    () => props.items,
    () => active.clear(),
);

/** 點擊目前只切換樣式（設計稿 click 變體），功能尚未定義 */
function onClick(index: number): void {
    if (active.has(index)) active.delete(index);
    else active.add(index);
    /** TODO: 點擊物品後的功能待定 */
}

/** 物品清單的捲動容器，交給 `useDragScroll` 支援拖曳捲動 */
const listRef = ref<HTMLElement | null>(null);
useDragScroll(listRef);
</script>

<template>
    <ul ref="listRef" class="depot-save">
        <li
            v-for="(item, index) in items"
            :key="index"
            class="save-item"
            :class="{ active: active.has(index) }"
            @click="onClick(index)"
        >
            <span class="plate">
                <img :src="item.image || missingImage" alt="" draggable="false" />
            </span>
            <span class="item-name">{{ item.name }}</span>
        </li>
    </ul>
</template>

<style scoped>
/* 座標取自設計稿 Equipment Information Deport Loader（frame 左上為 9,188） */
.depot-save {
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    gap: 10px 5px;
    height: 100%;
    margin: 0;
    padding: 26px 5px 8px 17px;
    box-sizing: border-box;
    list-style: none;
    overflow-y: auto;
    scrollbar-width: none;
}

.depot-save::-webkit-scrollbar {
    display: none;
}

.save-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    width: 97px;
    cursor: pointer;
}

.plate {
    position: relative;
    width: 60px;
    height: 60px;
    box-sizing: border-box;
    border: 3px solid #eefd1c;
    border-radius: 50%;
    background: #2b2b2b;
    box-shadow:
        0 4px 4px rgba(0, 0, 0, 0.25),
        inset 0 4px 4px rgba(0, 0, 0, 0.25);
}

/* 設計稿 click 變體：下半轉暗黃的漸層底，外圈黃色光暈 */
.save-item.active .plate {
    background: linear-gradient(180deg, #1c1c1c 49.5%, #63690f 100%);
    box-shadow:
        0 0 6px 1px #eefd1c,
        0 4px 4px rgba(0, 0, 0, 0.25),
        inset 0 4px 4px rgba(0, 0, 0, 0.25);
}

.plate img {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 60px;
    height: 60px;
    transform: translate(-50%, -50%);
}

.item-name {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 16px;
    font-weight: 400;
    line-height: 18px;
    color: #cfcfcf;
}
</style>
