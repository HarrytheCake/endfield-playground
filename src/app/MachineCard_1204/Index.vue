<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDragScroll } from '@/composables/useDragScroll';
import RecipeRow from './RecipeRow.vue';
import DepotTakeList from './DepotTakeList.vue';
import DepotSaveList from './DepotSaveList.vue';
import missingImage from '@/assets/machines/missing.webp';
import type { MachineCardEmits, MachineCardProps } from './types';

/** 設計稿面板高度，也是初始高度 */
const DEFAULT_HEIGHT = 686;
/** 向下拉伸可縮到的最小高度；最大高度為面板頂端到視窗底部 */
const MIN_HEIGHT = 400;
/** 上半部輸入／輸出物品最多顯示的行數，超過的以「…」表示 */
const MAX_ITEM_LINES = 3;

const props = defineProps<MachineCardProps>();
const emit = defineEmits<MachineCardEmits>();

/** 只有一般機器才有目前配方、輸入物品與可用配方一覽 */
const regular = computed(() => (props.type === 'regular' ? props : null));

/** 正在運行（selected）的配方置頂，其餘維持原順序；保留原始索引供事件回傳 */
const orderedRecipes = computed(() => {
    const entries = (regular.value?.recipes ?? []).map((recipe, index) => ({ recipe, index }));
    return [
        ...entries.filter(({ recipe }) => recipe.selected),
        ...entries.filter(({ recipe }) => !recipe.selected),
    ];
});

const currentRecipeText = computed(() => {
    const recipe = regular.value?.recipes.find((r) => r.selected);
    if (!recipe) return '-';
    return recipe.duration === undefined ? recipe.name : `${recipe.name}(${recipe.duration}s)`;
});

/** 上半部物品欄：取貨口顯示輸出物品，其餘顯示輸入物品；超過行數上限時最後一行加「…」 */
const itemField = computed(() => {
    const [label, items] =
        props.type === 'depot-take'
            ? ['輸出物品', props.outputItems]
            : ['輸入物品', props.inputItems];
    if (items.length === 0) return { label, lines: ['-'] };
    if (items.length <= MAX_ITEM_LINES) return { label, lines: items };
    const lines = items.slice(0, MAX_ITEM_LINES);
    lines[MAX_ITEM_LINES - 1] += '…';
    return { label, lines };
});

/** 白線下箭頭：收起上半部資訊，讓可用配方一覽往上展開 */
const infoCollapsed = ref(false);

const listRef = ref<HTMLElement | null>(null);
useDragScroll(listRef);

const rootRef = ref<HTMLElement | null>(null);
const height = ref(DEFAULT_HEIGHT);
/** 拉伸中的起點；`null` 表示沒有在拉 */
let resize: { y: number; height: number; max: number } | null = null;

function onResizeStart(event: PointerEvent): void {
    if (event.button !== 0 || !rootRef.value) return;
    // 阻止後續相容的 mousedown，避免外層 useDragScroll 一起捲動與選取文字
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    const max = window.innerHeight - rootRef.value.getBoundingClientRect().top;
    resize = { y: event.clientY, height: height.value, max: Math.max(MIN_HEIGHT, max) };
}

function onResizeMove(event: PointerEvent): void {
    if (!resize) return;
    const next = resize.height + event.clientY - resize.y;
    height.value = Math.round(Math.min(resize.max, Math.max(MIN_HEIGHT, next)));
}

function onResizeEnd(): void {
    resize = null;
}
</script>

<template>
    <div ref="rootRef" class="machine-card" :style="{ height: `${height}px` }">
        <div class="title">已選取：{{ name }}</div>

        <img
            v-if="!infoCollapsed"
            class="machine-image"
            :src="image || missingImage"
            :alt="name"
            draggable="false"
        />

        <dl v-if="!infoCollapsed" class="info">
            <div class="info-field">
                <dt>耗電量</dt>
                <dd>{{ power }}kW</dd>
            </div>
            <div v-if="regular" class="info-field">
                <dt>目前配方</dt>
                <dd>{{ currentRecipeText }}</dd>
            </div>
            <div class="info-field">
                <dt>{{ itemField.label }}</dt>
                <dd>
                    <span v-for="(line, index) in itemField.lines" :key="index">{{ line }}</span>
                </dd>
            </div>
        </dl>

        <section
            v-if="props.type === 'regular'"
            class="recipes"
            :class="{ expanded: infoCollapsed }"
        >
            <button
                type="button"
                class="info-toggle"
                :class="{ collapsed: infoCollapsed }"
                :aria-label="infoCollapsed ? '展開機器資訊' : '收起機器資訊'"
                :aria-expanded="!infoCollapsed"
                @click="infoCollapsed = !infoCollapsed"
            />
            <h3 class="recipes-title">可用配方一覽</h3>
            <div ref="listRef" class="recipe-list">
                <RecipeRow
                    v-for="{ recipe, index } in orderedRecipes"
                    :key="index"
                    :recipe="recipe"
                    @click="emit('select-recipe', recipe, index)"
                />
            </div>
        </section>
        <section v-else-if="props.type === 'depot-take'" class="depot">
            <DepotTakeList
                :items="props.items"
                @select="(item, index) => emit('select-item', item, index)"
            />
        </section>
        <section v-else class="depot">
            <DepotSaveList :items="props.savingItems" />
        </section>

        <!-- 收縮面板箭頭：位於面板高度 50%，目前僅顯示不觸發事件 -->
        <div class="collapse-arrow" aria-hidden="true" />

        <div
            class="resize-handle"
            role="separator"
            aria-orientation="horizontal"
            aria-label="向下拖曳調整面板高度"
            @pointerdown="onResizeStart"
            @pointermove="onResizeMove"
            @pointerup="onResizeEnd"
            @pointercancel="onResizeEnd"
        />
    </div>
</template>

<style scoped>
/* 座標皆取自設計稿 Equipment Information（451×686） */
.machine-card {
    position: relative;
    width: 451px;
    box-sizing: border-box;
    border-left: 3px solid #eefd1c;
    border-radius: 0 40px 0 0;
    background: #4e4e4e;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.25);
    font-family: 'HarmonyOS Sans TC', sans-serif;
    color: #ffffff;
    user-select: none;
}

.title {
    height: 52px;
    box-sizing: border-box;
    /* 右側留給機器圖，過長名稱以「…」截斷 */
    padding: 12px 167px 0 19px;
    border-radius: 0 40px 0 0;
    background: #3d3d3d;
    font-size: 24px;
    font-weight: 300;
    line-height: 28px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.machine-image {
    position: absolute;
    top: 30px;
    left: 284px;
    width: 153px;
    height: 153px;
    object-fit: contain;
}

.info {
    position: absolute;
    top: 63px;
    left: 27px;
    width: 232px;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
    font-size: 18px;
    line-height: 21px;
}

.info-field:first-child {
    margin-bottom: 2px;
}

.info-field {
    display: flex;
    justify-content: space-between;
    gap: 8px;
}

.info-field dt {
    flex-shrink: 0;
    font-weight: 400;
}

.info-field dd {
    min-width: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 3px;
    font-weight: 300;
}

.info-field dd > span {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.recipes {
    position: absolute;
    top: 188px;
    left: 10px;
    right: 14px;
    bottom: 14px;
    display: flex;
    flex-direction: column;
    border-top: 1px solid #dadada;
}

.recipes.expanded {
    top: 63px;
}

/* 倉庫取貨／存貨口下半部的框（設計稿 x9～445），內容由各自元件排版 */
.depot {
    position: absolute;
    top: 188px;
    left: 6px;
    right: 6px;
    bottom: 14px;
    border-top: 1px solid #dadada;
}

/* 白線正下方置中的白色小箭頭：朝上表示可收起上半部，收起後朝下 */
.info-toggle {
    position: absolute;
    top: 0;
    left: 50%;
    width: 29px;
    height: 14px;
    padding: 0;
    border: 0;
    transform: translateX(-50%);
    background: transparent;
    cursor: pointer;
}

.info-toggle::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 8px;
    width: 13px;
    height: 8px;
    background: #ffffff;
    clip-path: polygon(50% 0, 100% 100%, 0 100%);
}

.info-toggle.collapsed::after {
    clip-path: polygon(0 0, 100% 0, 50% 100%);
}

.recipes-title {
    margin: 16px 0 18px 7px;
    font-size: 20px;
    font-weight: 400;
    line-height: 23px;
}

.recipe-list {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 11px;
    padding: 0 5px 8px 7px;
    overflow-y: auto;
    scrollbar-width: none;
}

.recipe-list::-webkit-scrollbar {
    display: none;
}

.recipe-list > * {
    flex-shrink: 0;
    cursor: pointer;
}

.collapse-arrow {
    position: absolute;
    top: 50%;
    right: -6px;
    width: 20px;
    height: 39px;
    transform: translateY(-50%);
    background: #eefd1c;
    clip-path: polygon(100% 0, 100% 100%, 0 50%);
}

.resize-handle {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 10px;
    cursor: ns-resize;
    touch-action: none;
}
</style>
