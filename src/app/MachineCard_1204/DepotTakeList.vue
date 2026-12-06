<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useDragScroll } from '@/composables/useDragScroll';
import missingImage from '@/assets/items/missing.webp';
import type { DepotTakeItem } from './types';

/** 倉庫取貨口下半部：搜尋列與可選取的物品清單 */
const props = defineProps<{
    /** 所有可取出的物品；`selected` 為 true 的那筆置頂 */
    items: DepotTakeItem[];
}>();

const emit = defineEmits<{
    /** 點擊某列時觸發，回傳物品與其於 `items` 中的原始索引 */
    (e: 'select', item: DepotTakeItem, index: number): void;
}>();

/** 搜尋列輸入的關鍵字，用來篩選物品名稱 */
const keyword = ref('');

/** 選取的置頂，其餘維持原順序，再依名稱篩選（不分大小寫）；保留原始索引 */
const visibleItems = computed(() => {
    const query = keyword.value.trim().toLowerCase();
    const entries = props.items
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => item.name.toLowerCase().includes(query));
    return [
        ...entries.filter(({ item }) => item.selected),
        ...entries.filter(({ item }) => !item.selected),
    ];
});

/** 菱形亮起的那一列（原始索引）；點擊只切換樣式，資料的 `selected` 變動時跟著同步 */
const activeIndex = ref<number | null>(null);
watch(
    () => props.items.findIndex((item) => item.selected),
    (index) => {
        activeIndex.value = index === -1 ? null : index;
    },
    { immediate: true },
);

/**
 * 點擊某列：切換該列的菱形亮起狀態，並把點擊的物品往外通知。
 *
 * @param item 被點擊的物品
 * @param index 該物品在 `items` 中的原始索引（不受置頂與搜尋影響）
 */
function onClick(item: DepotTakeItem, index: number): void {
    activeIndex.value = activeIndex.value === index ? null : index;
    emit('select', item, index);
}

/** 物品清單的捲動容器，交給 `useDragScroll` 支援拖曳捲動 */
const listRef = ref<HTMLElement | null>(null);
useDragScroll(listRef);
</script>

<template>
    <div class="depot-take">
        <label class="search">
            <svg
                class="search-icon"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                aria-hidden="true"
            >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
            </svg>
            <input
                v-model="keyword"
                type="search"
                placeholder="搜尋素材..."
                aria-label="搜尋素材"
            />
        </label>

        <ul ref="listRef" class="item-list">
            <li
                v-for="{ item, index } in visibleItems"
                :key="index"
                class="item-row"
                :class="{ active: activeIndex === index }"
                @click="onClick(item, index)"
            >
                <img
                    class="item-image"
                    :src="item.image || missingImage"
                    alt=""
                    draggable="false"
                />
                <span class="item-name">{{ item.name }}</span>
                <span class="diamond" aria-hidden="true" />
            </li>
        </ul>
    </div>
</template>

<style scoped>
/* 座標取自設計稿 Equipment Information Deport Unloader（frame 左上為 9,188） */
.depot-take {
    display: flex;
    flex-direction: column;
    gap: 16px;
    height: 100%;
    padding: 16px 5px 0 7px;
    box-sizing: border-box;
}

.search {
    position: relative;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    height: 36px;
    box-sizing: border-box;
    border: 1px solid #eefd1c;
    border-radius: 25px;
    background: #3c3c3c;
}

.search-icon {
    position: absolute;
    left: 15px;
    color: #ffffff;
    pointer-events: none;
}

.search input {
    width: 100%;
    height: 100%;
    padding: 0 50px;
    border: 0;
    outline: none;
    background: transparent;
    font: inherit;
    font-size: 18px;
    font-weight: 300;
    letter-spacing: 0.54px;
    text-align: center;
    color: #ffffff;
}

.search input::placeholder {
    font-weight: 250;
    color: rgba(255, 255, 255, 0.5);
}

.search input::-webkit-search-cancel-button {
    display: none;
}

.item-list {
    flex: 1;
    min-height: 0;
    margin: 0;
    padding: 0 0 8px;
    list-style: none;
    overflow-y: auto;
    scrollbar-width: none;
}

.item-list::-webkit-scrollbar {
    display: none;
}

/* 每列 60px：60×60 物品圖凸出於 44px 底板＋3px 黃色底線之上 */
.item-row {
    position: relative;
    display: flex;
    align-items: center;
    height: 60px;
    cursor: pointer;
}

.item-row::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 47px;
    box-sizing: border-box;
    border-bottom: 3px solid #eefd1c;
    border-radius: 4px;
    background: #2b2b2b;
}

.item-image {
    position: absolute;
    top: 0;
    left: 10px;
    width: 60px;
    height: 60px;
    object-fit: contain;
}

.item-name {
    position: relative;
    margin: 10px 0 0 80px;
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 18px;
    font-weight: 300;
    line-height: 21px;
    letter-spacing: 0.54px;
    color: #ffffff;
}

/* 設計稿 button：旋轉 45° 的方框，選取時外框與內菱形轉黃並發光（state=click） */
.diamond {
    position: relative;
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    margin: 10px 19px 0 15px;
    box-sizing: border-box;
    border: 1px solid #dadada;
    transform: rotate(45deg);
}

.diamond::after {
    content: '';
    position: absolute;
    inset: 2.6px;
    background: #eefd1c;
    opacity: 0;
}

.item-row.active .diamond {
    border-color: #eefd1c;
    filter: drop-shadow(0 0 4px #eefd1c);
}

.item-row.active .diamond::after {
    opacity: 1;
}
</style>
