<script lang="ts">
import { ref } from 'vue';
export * from './types.ts';

/** 設計稿面板高度，也是初始高度 */
const DEFAULT_HEIGHT = 686;

/**
 * 切換設備或收合重開時是否保留使用者拉伸後的面板高度。
 * - `true`：保留上次拉伸的高度（預設）
 * - `false`：每次切換設備或重新開啟皆重置為 `DEFAULT_HEIGHT`
 */
const PERSIST_RESIZED_HEIGHT = true;

/** 跨卸載／切換設備保存的拉伸高度（模組層級，僅於 `PERSIST_RESIZED_HEIGHT === true` 使用） */
const persistedHeight = ref(DEFAULT_HEIGHT);
</script>

<script setup lang="ts">
import { computed, watch } from 'vue';
import { useDragScroll } from '@/composables/useDragScroll';
import RecipeRow from './RecipeRow.vue';
import DepotTakeList from './DepotTakeList.vue';
import DepotSaveList from './DepotSaveList.vue';
import Button from '@/app/MachineCard/Button.vue';
import missingImage from '@/assets/machines/missing.webp';
import type { MachineCardEmits, MachineCardProps } from './types.ts';

/** 向下拉伸可縮到的最小高度；最大高度為面板頂端到視窗底部 */
const MIN_HEIGHT = 400;
/** 上半部資訊（耗電量＋目前配方＋物品）收合時最多顯示的行數 */
const MAX_INFO_ROWS = 5;
/** 上半部物品行距（行高 21＋間距 3） */
const INFO_ROW_PITCH = 24;
/** 下半部框收合時（或不超過 5 行時）距卡片頂端的位置，即第 5 行下方 */
const LOWER_TOP = 188;

const props = defineProps<MachineCardProps>();
const emit = defineEmits<MachineCardEmits>();

/** 只有一般機器才有目前配方、輸入物品與可用配方一覽 */
const regular = computed(() => (props.type === 'regular' ? props : null));

/** 正在運行（`isRunning`）的配方置頂，其餘維持原順序；保留原始索引供事件回傳 */
const orderedRecipes = computed(() => {
    const entries = (regular.value?.formulas ?? []).map((recipe, index) => ({ recipe, index }));
    return [
        ...entries.filter(({ recipe }) => recipe.isRunning),
        ...entries.filter(({ recipe }) => !recipe.isRunning),
    ];
});

/** 上半部「目前配方」顯示文字；上層未傳 `selectedRecipe` 時顯示 `-` */
const currentRecipeText = computed(() => regular.value?.selectedRecipe || '-');

/** 白線下箭頭：上半部超過 5 行時可展開顯示全部物品；預設收合，切換機器時重置 */
const infoExpanded = ref(false);
watch(
    () => props.id,
    () => {
        infoExpanded.value = false;
    },
);

/** 上半部物品欄：取貨口顯示輸出物品，其餘顯示輸入物品 */
const itemField = computed(() => {
    const [label, items] =
        props.type === 'depot-take'
            ? ['輸出物品', props.outputItems]
            : ['輸入物品', props.inputItems];
    const all = items.length === 0 ? ['-'] : items;
    /** 物品欄之前的行數：耗電量，一般機器再加目前配方 */
    const rowsBefore = props.type === 'regular' ? 2 : 1;
    const extraRows = Math.max(0, rowsBefore + all.length - MAX_INFO_ROWS);
    if (extraRows === 0 || infoExpanded.value) return { label, lines: all, extraRows };
    /** 收合：只留到第 5 行，第 5 行尾端加「...」 */
    const lines = all.slice(0, MAX_INFO_ROWS - rowsBefore);
    lines[lines.length - 1] += '...';
    return { label, lines, extraRows };
});

/** 下半部框的位置：收合時固定 188，展開時跟在最後一行下方（超出卡片的情況待決策） */
const lowerTop = computed(
    () => LOWER_TOP + (infoExpanded.value ? itemField.value.extraRows * INFO_ROW_PITCH : 0),
);

/** 可用配方一覽的捲動容器，交給 `useDragScroll` 支援拖曳捲動 */
const listRef = ref<HTMLElement | null>(null);
useDragScroll(listRef);

/** 卡片根元素，拉伸時用來量測頂端位置以算出可拉到的最大高度 */
const rootRef = ref<HTMLElement | null>(null);
/** 卡片目前高度（px）；保留拉伸高度時共用模組層級的 `persistedHeight`，否則每個實例各自一份 */
const height = PERSIST_RESIZED_HEIGHT ? persistedHeight : ref(DEFAULT_HEIGHT);

/** 不保留拉伸高度時，切換設備就把高度重置回設計稿高度 */
if (!PERSIST_RESIZED_HEIGHT) {
    watch(
        () => props.id,
        () => {
            height.value = DEFAULT_HEIGHT;
        },
    );
}
/**
 * 實際顯示的高度：拉伸高度受上層給的 `maxHeight` 限制（不低於 `MIN_HEIGHT`）。
 * 只裁顯示、不改寫 `height`，空間變大時（如工具列收合）回到使用者拉伸的高度。
 */
const displayHeight = computed(() =>
    props.maxHeight === undefined
        ? height.value
        : Math.min(height.value, Math.max(MIN_HEIGHT, Math.floor(props.maxHeight))),
);

/** 拉伸中的起點；`null` 表示沒有在拉 */
let resize: { y: number; height: number; max: number } | null = null;

/**
 * 開始向下拉伸：記錄起點與可拉到的最大高度（面板頂端到視窗底部，且不超過上層給的 `maxHeight`），並捕捉指標以便拖出把手外仍能追蹤。
 *
 * @param event 拉伸把手上的 pointerdown 事件；只接受主鍵
 */
function onResizeStart(event: PointerEvent): void {
    if (event.button !== 0 || !rootRef.value) return;
    /** 阻止後續相容的 mousedown，避免外層 useDragScroll 一起捲動與選取文字 */
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    const max = Math.min(
        window.innerHeight - rootRef.value.getBoundingClientRect().top,
        props.maxHeight ?? Infinity,
    );
    resize = { y: event.clientY, height: displayHeight.value, max: Math.max(MIN_HEIGHT, max) };
}

/**
 * 拉伸中：依指標位移更新高度，並限制在 `MIN_HEIGHT` 與起點時算出的最大高度之間。
 *
 * @param event 拉伸把手上的 pointermove 事件；未在拉伸時忽略
 */
function onResizeMove(event: PointerEvent): void {
    if (!resize) return;
    const next = resize.height + event.clientY - resize.y;
    height.value = Math.round(Math.min(resize.max, Math.max(MIN_HEIGHT, next)));
}

/** 結束拉伸（放開或指標被取消），清掉起點紀錄 */
function onResizeEnd(): void {
    resize = null;
}
</script>

<template>
    <div ref="rootRef" class="machine-card" :style="{ height: `${displayHeight}px` }">
        <div class="title">已選取：{{ name }}</div>

        <img class="machine-image" :src="iconUrl || missingImage" :alt="name" draggable="false" />

        <dl class="info">
            <div class="info-field">
                <dt>耗電量</dt>
                <dd>{{ power || '-' }}</dd>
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

        <button
            v-if="itemField.extraRows > 0"
            type="button"
            class="info-toggle"
            :class="{ expanded: infoExpanded }"
            :style="{ top: `${lowerTop}px` }"
            :aria-label="infoExpanded ? '收起機器資訊' : '展開機器資訊'"
            :aria-expanded="infoExpanded"
            @click="infoExpanded = !infoExpanded"
        />

        <section v-if="props.type === 'regular'" class="recipes" :style="{ top: `${lowerTop}px` }">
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
        <section
            v-else-if="props.type === 'depot-take'"
            class="depot"
            :style="{ top: `${lowerTop}px` }"
        >
            <DepotTakeList
                :items="props.items"
                @select="(item, index) => emit('select-item', item, index)"
            />
        </section>
        <section v-else class="depot" :style="{ top: `${lowerTop}px` }">
            <DepotSaveList :items="props.savingItems" />
        </section>

        <!-- 右緣黃色收合三角形：沿用 MachineCard/Button.vue；收合時翻轉，點擊改觸發 expand -->
        <Button
            role="button"
            :flipped="props.collapsed"
            :aria-label="props.collapsed ? '展開物件資訊面板' : '收起物件資訊面板'"
            :aria-expanded="!props.collapsed"
            @click.stop="props.collapsed ? emit('expand') : emit('collapse')"
        />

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

/* 倉庫取貨／存貨口下半部的框（設計稿 x9～445），內容由各自元件排版 */
.depot {
    position: absolute;
    top: 188px;
    left: 6px;
    right: 6px;
    bottom: 14px;
    border-top: 1px solid #dadada;
}

/* 白線正下方置中的白色小箭頭：收合時朝下（可展開），展開後朝上 */
.info-toggle {
    position: absolute;
    z-index: 1;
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
    clip-path: polygon(0 0, 100% 0, 50% 100%);
}

.info-toggle.expanded::after {
    clip-path: polygon(50% 0, 100% 100%, 0 100%);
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
