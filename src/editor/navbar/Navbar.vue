<script setup lang="ts">
/**
 * 主畫面頂欄的接線（L2）：把 store 與畫布視角接到純展示的 AppHeader。
 *
 * 選取／平移／管線三種工具不在設計稿頂欄上：平移用按住空白鍵或中鍵拖曳，
 * 管線從設備的埠拖出，或按 P（`toggleConnectTool`，由 useShortcuts 全域監聽）。
 */
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useFileDialog } from '@vueuse/core';
import { useToast } from '@nuxt/ui/composables';
import AppHeader from '@/components/AppHeader/Index.vue';
import { useViewportControls } from '@/editor/layout/viewportControls';
import { useCanvasStore, type BaseRegion } from '@/store/canvasStore';
import { useHistoryStore } from '@/store/historyStore';
import { useKeybindingStore } from '@/store/keybindingStore';
import { useLayoutStore } from '@/store/layoutStore';
import { parseBlueprint, serializeBlueprint } from '@/utils/layout/blueprintIo';

/** 畫布視圖 store：讀寫目前選定的基地區域 */
const canvasStore = useCanvasStore();
const { baseRegion } = storeToRefs(canvasStore);
/** 歷史 store：只用 undo／redo 與 canUndo／canRedo（CLAUDE.md §5） */
const historyStore = useHistoryStore();
/** 快捷鍵 store：設定鈕開啟快捷鍵設定面板 */
const keybindingStore = useKeybindingStore();
/** 佈局 store：匯出取快照、匯入以 loadSnapshot 覆寫（進歷史，可復原） */
const layoutStore = useLayoutStore();
/** 畫布登記的視角控制；畫布未掛載時為 null */
const viewport = useViewportControls();
/** 匯入／匯出結果提示 */
const toast = useToast();

/** 匯出檔名 */
const EXPORT_FILE_NAME = 'factory-layout.json';

/** 頂欄顯示的縮放倍率；畫布未就緒時為 null */
const zoom = computed(() => viewport.value?.zoom.value ?? null);

/**
 * 區域下拉選了基地：寫入 canvasStore。
 * @param value 新的基地區域
 */
function handleBaseRegionChange(value: BaseRegion): void {
    canvasStore.setBaseRegion(value);
}

/**
 * 縮放滑桿：以畫布中心為錨點縮放。
 * @param value 目標倍率
 */
function handleZoom(value: number): void {
    viewport.value?.setZoom(value);
}

/** 匯出：目前佈局序列化成藍圖 JSON 並下載 */
function handleExport(): void {
    const blueprint = serializeBlueprint(layoutStore.toSnapshot());
    const blob = new Blob([JSON.stringify(blueprint, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = EXPORT_FILE_NAME;
    link.click();
    URL.revokeObjectURL(url);
}

/** 匯入用的檔案選擇器；一次一個 JSON */
const fileDialog = useFileDialog({
    accept: '.json,application/json',
    multiple: false,
    reset: true,
});

/**
 * 選好檔案後解析並載入。外部檔案先經 parseBlueprint 驗證形狀，再由 loadSnapshot 做語意檢查；
 * 有問題的 id 仍會載入，讓畫布標紅，這裡只提示數量。
 */
fileDialog.onChange(async (files) => {
    const file = files?.[0];
    if (!file) return;
    let data: unknown;
    try {
        data = JSON.parse(await file.text());
    } catch {
        toast.add({ title: '匯入失敗', description: '檔案不是有效的 JSON。', color: 'error' });
        return;
    }
    const result = parseBlueprint(data);
    if (!result.ok) {
        toast.add({ title: '匯入失敗', description: result.error, color: 'error' });
        return;
    }
    const issues = layoutStore.loadSnapshot(result.snapshot);
    const problemCount = issues.invalidIds.length + issues.conflicts.length;
    toast.add({
        title: '已匯入藍圖',
        description: problemCount > 0 ? `有 ${problemCount} 個問題，已在畫布標示。` : file.name,
        color: problemCount > 0 ? 'warning' : 'success',
    });
});
</script>

<template>
    <AppHeader
        :base-region="baseRegion"
        :can-undo="historyStore.canUndo"
        :can-redo="historyStore.canRedo"
        :zoom="zoom"
        :min-zoom="viewport?.minZoom ?? 0.25"
        :max-zoom="viewport?.maxZoom ?? 4"
        @open-settings="keybindingStore.openSettingsPanel()"
        @import="fileDialog.open()"
        @export="handleExport"
        @update:base-region="handleBaseRegionChange"
        @undo="historyStore.undo()"
        @redo="historyStore.redo()"
        @reset-view="viewport?.reset()"
        @update:zoom="handleZoom"
    />
</template>
