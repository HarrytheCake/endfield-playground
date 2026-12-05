<script setup lang="ts">
/**
 * AppHeader/Index.vue
 *
 * 主畫面頂欄（L3，純展示）：設計稿 `2067:78` Panel／Header，整頁位置見 sample `3650:132`。
 * 尺寸、顏色取自設計稿：標題底板 419×55、方鈕 58×55 圓角 8、區域下拉 330×55 黃底線 4、
 * 圓鈕 55×55、縮放膠囊 244×55 圓角 25（sample 版寬度）；元件間距 26，標題後 28。
 * 資料只由 props 進入、操作只由 emits 通知上層，不讀任何 store。
 */
import { computed } from 'vue';
import type { BaseRegion } from '@/store/canvasStore';

const props = defineProps<{
    /** 目前選中的基地區域；`null` 為自由畫布 */
    baseRegion: BaseRegion;
    /** 是否有可復原的操作 */
    canUndo: boolean;
    /** 是否有可重做的操作 */
    canRedo: boolean;
    /** 目前縮放倍率；畫布未就緒時為 `null`，縮放與重置視角停用 */
    zoom: number | null;
    /** 縮放下限 */
    minZoom: number;
    /** 縮放上限 */
    maxZoom: number;
}>();

const emit = defineEmits<{
    /** 點擊設定鈕（開啟快捷鍵設定） */
    (e: 'open-settings'): void;
    /** 點擊匯入鈕 */
    (e: 'import'): void;
    /** 點擊匯出鈕 */
    (e: 'export'): void;
    /** 在區域下拉選了基地 */
    (e: 'update:baseRegion', value: BaseRegion): void;
    /** 點擊復原 */
    (e: 'undo'): void;
    /** 點擊重做 */
    (e: 'redo'): void;
    /** 點擊取景框鈕（重置視角） */
    (e: 'reset-view'): void;
    /** 拖動縮放滑桿，回傳新的倍率 */
    (e: 'update:zoom', value: number): void;
}>();

/** 區域選項：對應 canvasStore 的 BaseRegion 三種值 */
const REGION_OPTIONS: readonly { label: string; value: BaseRegion }[] = [
    { label: '四號谷地', value: 'valley4' },
    { label: '武陵地區', value: 'wuling' },
    { label: '自由畫布', value: null },
];

/** 下拉觸發鈕顯示的目前區域名稱 */
const regionLabel = computed(
    () => REGION_OPTIONS.find((option) => option.value === props.baseRegion)?.label ?? '自由畫布',
);

/** UDropdownMenu 的選項；選取時通知上層 */
const regionItems = computed(() =>
    REGION_OPTIONS.map((option) => ({
        label: option.label,
        onSelect: () => emit('update:baseRegion', option.value),
    })),
);

/**
 * 縮放滑桿以 log2 刻度呈現，讓 0.25～4 倍在滑桿上左右對稱（1 倍在正中央）。
 * 畫布未就緒時固定在 0（1 倍）。
 */
const zoomSliderValue = computed({
    get: () => Math.log2(props.zoom ?? 1),
    set: (value: number) => emit('update:zoom', 2 ** value),
});

/** 方鈕（設定、匯入、匯出）共用樣式：58×55、圓角 8、#4E4E4E */
const SQUARE_BUTTON_UI = {
    base: 'h-[55px] w-[58px] justify-center rounded-[8px] bg-[#4e4e4e] hover:bg-[#5a5a5a] disabled:bg-[#4e4e4e] disabled:opacity-40',
    leadingIcon: 'size-[25px] text-white',
};

/** 圓鈕（復原、重做、取景框）共用樣式：55×55 圓形 */
const ROUND_BUTTON_UI = {
    base: 'size-[55px] justify-center rounded-full bg-[#4e4e4e] hover:bg-[#5a5a5a] disabled:bg-[#4e4e4e] disabled:opacity-40',
    leadingIcon: 'size-[25px] text-white',
};
</script>

<template>
    <div
        class="flex h-[55px] items-center font-['HarmonyOS_Sans_TC',sans-serif] text-white select-none"
        data-figma-id="2067:78"
    >
        <!-- 標題底板 419×55：左側黃塊 53、洋紅 4×16 與青色 4×39 裝飾條 -->
        <div class="relative h-[55px] w-[419px] shrink-0 bg-[#2b2b2b]">
            <div class="absolute top-0 left-0 h-[55px] w-[53px] bg-[#edfc1b]" />
            <div class="absolute top-0 left-[61px] h-[16px] w-[4px] bg-[#e3007e]" />
            <div class="absolute top-[16px] left-[61px] h-[39px] w-[4px] bg-[#00ffff]" />
            <p class="absolute top-[13px] left-[82px] text-[24px] leading-[28px] font-normal">
                終末地集成工業模擬器
            </p>
            <p
                class="absolute top-[25px] left-[347px] text-[12px] leading-[14px] font-light text-[#a4a4a4]"
            >
                ver1.0.0
            </p>
        </div>

        <div class="ml-[28px] flex items-center gap-[26px]">
            <UButton
                icon="i-lucide-settings"
                color="neutral"
                variant="ghost"
                :ui="SQUARE_BUTTON_UI"
                aria-label="設定"
                @click="emit('open-settings')"
            />
            <UButton
                icon="i-lucide-folder-down"
                color="neutral"
                variant="ghost"
                :ui="SQUARE_BUTTON_UI"
                aria-label="匯入藍圖"
                @click="emit('import')"
            />
            <UButton
                icon="i-lucide-folder-up"
                color="neutral"
                variant="ghost"
                :ui="SQUARE_BUTTON_UI"
                aria-label="匯出藍圖"
                @click="emit('export')"
            />

            <!-- 區域下拉 330×55：底部 4px 黃線 -->
            <UDropdownMenu :items="regionItems" :content="{ align: 'start' }">
                <UButton
                    color="neutral"
                    variant="ghost"
                    leading-icon="i-lucide-layout-panel-left"
                    trailing-icon="i-lucide-chevron-down"
                    :label="regionLabel"
                    :ui="{
                        base: 'h-[55px] w-[330px] gap-0 rounded-none border-b-4 border-[#edfc1b] bg-[#4e4e4e] pr-[14px] pl-[16px] hover:bg-[#5a5a5a] data-[state=open]:bg-[#5a5a5a]',
                        leadingIcon: 'size-[25px] text-white',
                        label: 'ml-[31px] flex-1 text-left text-[20px] font-light text-white',
                        trailingIcon: 'size-[20px] text-white',
                    }"
                    aria-label="切換區域"
                />
            </UDropdownMenu>

            <div class="h-[53px] w-px bg-white" />

            <UButton
                icon="i-lucide-undo-2"
                color="neutral"
                variant="ghost"
                :ui="ROUND_BUTTON_UI"
                :disabled="!props.canUndo"
                aria-label="復原"
                @click="emit('undo')"
            />
            <UButton
                icon="i-lucide-redo-2"
                color="neutral"
                variant="ghost"
                :ui="ROUND_BUTTON_UI"
                :disabled="!props.canRedo"
                aria-label="重做"
                @click="emit('redo')"
            />
            <UButton
                icon="i-lucide-crop"
                color="neutral"
                variant="ghost"
                :ui="ROUND_BUTTON_UI"
                :disabled="props.zoom === null"
                aria-label="重置視角"
                @click="emit('reset-view')"
            />

            <!-- 縮放膠囊 244×55、圓角 25：放大鏡＋長條（底 #3C3C3C、填色 #DADADA） -->
            <div
                class="flex h-[55px] w-[244px] items-center gap-[19px] rounded-[25px] bg-[#4e4e4e] pr-[20px] pl-[19px]"
            >
                <UIcon name="i-lucide-zoom-in" class="size-[25px] shrink-0 text-white" />
                <USlider
                    v-model="zoomSliderValue"
                    :min="Math.log2(props.minZoom)"
                    :max="Math.log2(props.maxZoom)"
                    :step="0.01"
                    :disabled="props.zoom === null"
                    class="flex-1"
                    aria-label="縮放"
                    :ui="{
                        track: 'h-[10px] rounded-[25px] bg-[#3c3c3c]',
                        range: 'rounded-[25px] bg-[#dadada]',
                        thumb: 'size-[14px] bg-[#dadada] ring-0',
                    }"
                />
            </div>
        </div>
    </div>
</template>
