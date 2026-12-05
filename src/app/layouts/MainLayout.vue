<script setup lang="ts">
import { computed, ref } from 'vue';
import { useElementSize } from '@vueuse/core';
import Navbar from '@/editor/navbar/Navbar.vue';
import ToolbarPanel from '@/editor/toolbar/ToolbarPanel.vue';
import LayoutView from '@/editor/layout/LayoutView.vue';
import StatsPanel from '@/app/StatsPanel/Index.vue';
import type { StatsPanelProps } from '@/app/StatsPanel/types';
import MachineCard, { type MachineCardProps } from '@/app/MachineCard/Index.vue';
import SourceOutputPanel from '@/editor/sourceOutput/SourceOutputPanel.vue';
import { useLayoutStore } from '@/store/layoutStore';
import { useFlowStore } from '@/store/flowStore';
import { useValidationStore } from '@/store/validationStore';
import type { PlacedDevice } from '@/types/layout';
import { getMachineById } from '@/data/machines';
import { getMachineIconUrl } from '@/editor/toolbar/toolbarMachines';
import { toMachineCardFormulas } from './toMachineCardFormulas';
import { resolveDisplayGrid } from '@/utils/portUtils';
import { useFlowEngine } from '@/composables/useFlowEngine';
import { useValidation } from '@/composables/useValidation';
import { useDragScroll } from '@/composables/useDragScroll';
import { E001_deviceOverlap } from '@/lib/validation/detectors/E001_deviceOverlap';
import { E004_missingInput } from '@/lib/validation/detectors/E004_missingInput';
import { E005_missingOutput } from '@/lib/validation/detectors/E005_missingOutput';
import { W001_unmatchedMaterial } from '@/lib/validation/detectors/W001_unmatchedMaterial';
import { toTopology } from '@/utils/layout/toTopology';

/** 正式畫布的設備與連線來源，也供左側面板依選取 ID 查找設備。 */
const layoutStore = useLayoutStore();

/** 供左右面板讀取引擎結果；A0 合入前，配方名稱欄位可能尚未提供。 */
const flowStore: ReturnType<typeof useFlowStore> & {
    /** 以設備實例 ID 索引引擎已匹配的配方名稱。 */
    deviceRecipeLabels?: ReadonlyMap<string, string>;
} = useFlowStore();

/**
 * 目前選中的設備實例 id，`null` 表示未選取。  \
 * 同時供左側面板與 LayoutView 旋轉入口使用；單選身分仍由此處保存，透過 prop 傳給畫布。
 * 多重選取需要跨元件共用時再搬進 store。
 */
const selectedDeviceId = ref<string | null>(null);

/**
 * 物件資訊卡片是否被使用者收起（點卡片右緣黃色三角形）。   * 只隱藏卡片、不清掉選取，避免影響其他依選取運作的功能；再點一次設備就重新顯示。
 */
const devicePanelHidden = ref(false);

/**
 * 畫布選取設備：記下選取並重新顯示卡片。
 * @param deviceId 選中的設備 id；點空白處為 `null`
 */
function onSelectDevice(deviceId: string | null): void {
    selectedDeviceId.value = deviceId;
    devicePanelHidden.value = false;
}

/**
 * 選中的設備實例；找不到時為 `null`。  \
 * 每次從 store 反查而非保存快照：設備被復原移除後面板自動收起，不會顯示已不存在的設備。
 */
const selectedDevice = computed<PlacedDevice | null>(
    () => layoutStore.devices.find((d) => d.id === selectedDeviceId.value) ?? null,
);

/**
 * 選中設備轉成 MachineCard 的 props；找不到設備或機器定義時為 `null`，面板隨之隱藏。  \
 * 尺寸取目前旋轉後的顯示長寬。
 * 目前配方取自引擎的匹配結果，缺少名稱時由卡片顯示佔位符號。
 */
const selectedMachineCard = computed<MachineCardProps | null>(() => {
    const device = selectedDevice.value;
    if (!device) return null;
    const machine = getMachineById(device.machineType);
    if (!machine) return null;
    /** 與畫布共用旋轉後尺寸，避免選取面板仍顯示旋轉前長寬。 */
    const display = resolveDisplayGrid(machine.width, machine.height, device.rotation);
    /** 使用設備實例 ID，以區分同機型各自匹配到的配方。 */
    const selectedRecipe = flowStore.deviceRecipeLabels?.get(device.id);
    return {
        id: device.id,
        name: machine.name,
        sizeText: `${display.widthCells}×${display.heightCells}`,
        /** 負值（含 -1 資料未定義）不是耗電量，留給卡片顯示佔位符號 */
        power: machine.power >= 0 ? `${machine.power}kW` : undefined,
        /** 沒有機器圖的機型為 undefined，卡片改用內建占位圖 */
        iconUrl: getMachineIconUrl(machine.id),
        formulas: toMachineCardFormulas(machine, device.machineMode),
        ...(selectedRecipe ? { selectedRecipe } : {}),
    };
});

/** 左側物件資訊槽的 DOM；捲軸隱藏，改以按住左鍵拖曳捲動 */
const devicePanelRef = ref<HTMLElement | null>(null);
useDragScroll(devicePanelRef);

/**
 * 右側產線總覽是否展開，預設展開。  \
 * 收合只把欄寬歸零、不卸載 StatsPanel，避免面板內的輸入（如倉庫容量）在開合之間被重置。
 */
const statsOpen = ref(true);

/** 工具列外層定位容器；工具列根節點自帶 absolute 定位，高度要量它的第一個子元素 */
const toolbarDockRef = ref<HTMLElement | null>(null);

/** 工具列根節點；收合動畫期間高度會連續變化，交給 ResizeObserver 追蹤 */
const toolbarRoot = computed(
    () => (toolbarDockRef.value?.firstElementChild as HTMLElement | null | undefined) ?? null,
);

/** 工具列目前的實際高度（含上方 32px 視角分頁列） */
const { height: toolbarHeight } = useElementSize(toolbarRoot, undefined, { box: 'border-box' });

/** 視角分頁列高度：只佔左側與中央三角形，不壓到右欄，右欄可延伸到它旁邊 */
const TOOLBAR_TAB_STRIP_HEIGHT = 32;

/**
 * 右欄底部要讓給工具列面板的高度。   * 設計稿 `3650:132` 工具列橫跨全寬、右欄停在工具列面板上緣；工具列收合時右欄回到全高。
 */
const statsBottomInset = computed(() =>
    Math.max(0, Math.round(toolbarHeight.value) - TOOLBAR_TAB_STRIP_HEIGHT),
);

/** 正式頁共用的格子拓撲，讓驗證與產耗計算讀取同一組設備和連線。 */
const topology = computed(() => {
    const { devices, pipelines } = layoutStore.toSnapshot();
    return toTopology(devices, pipelines, [...layoutStore.connections]);
});

/**
 * 提供可追蹤的拓撲來源，讓兩個監聽器每次都讀取最新快照。
 * @returns 目前正式畫布的格子拓撲
 */
const getTopology = () => topology.value;

/** 供正式頁註冊偵測器並讀取警示。 */
const validationStore = useValidationStore();
/** 首次驗證會立即執行，因此先註冊正式頁的偵測器。 */
validationStore.registerDetector(E001_deviceOverlap);
validationStore.registerDetector(E004_missingInput);
validationStore.registerDetector(E005_missingOutput);
validationStore.registerDetector(W001_unmatchedMaterial);

/** 驗證先同步更新警示，讓後續產耗計算讀到最新結果。 */
useValidation(getTopology);
/** 合併連續的拓撲與警示變動，使用最新快照重算。 */
useFlowEngine(getTopology);

/** 將計算結果與警示轉成右欄的展示資料。 */
const statsPanelProps = computed<StatsPanelProps>(() => {
    /** 直接看畫布設備，讓清空時立即切換文案並將券數歸零。 */
    const hasDevices = layoutStore.devices.length > 0;
    return {
        hasDevices,
        power: { used: flowStore.totalPowerDemand, total: flowStore.totalPowerSupply },
        products: flowStore.itemSummary.map((item) => ({
            id: item.itemId,
            name: item.name,
            produce: item.produced,
            consume: item.consumed,
            profit: item.net,
            /** 直接展開產耗，讓零淨值的中間物也看得到生產與消耗。 */
            isExpanded: true,
        })),
        exchangeRate: hasDevices ? flowStore.deliveryTicketTotal : 0,
        exchangeRates: flowStore.deliveryTicketRates.map(({ currency, rate }) => ({
            currency,
            label: currency === 'wuling' ? '武陵調度券' : '谷地調度券',
            rate: hasDevices ? rate : 0,
        })),
        tips: validationStore.alerts.map(({ level, message }) => ({
            type: level,
            text: message,
        })),
    };
});
</script>

<template>
    <div class="editor-layout">
        <header class="area-navbar">
            <Navbar />
        </header>

        <div class="area-workspace">
            <!-- 畫布與疊在其上的浮層共用同一個定位容器 -->
            <div class="area-stage">
                <div class="area-canvas">
                    <LayoutView
                        :selected-device-id="selectedDeviceId"
                        @select-device="onSelectDevice"
                    />
                </div>
                <aside
                    v-if="selectedMachineCard && !devicePanelHidden"
                    ref="devicePanelRef"
                    class="area-device-panel"
                >
                    <MachineCard
                        v-bind="selectedMachineCard"
                        @collapse="devicePanelHidden = true"
                    />
                    <!-- C5：源設備才會渲染內容，非源設備此元件為空 -->
                    <SourceOutputPanel v-if="selectedDevice" :device="selectedDevice" />
                </aside>
                <!--
                    放在 stage 內而非 aside 內：收合後 aside 寬度為 0，按鈕仍需留在畫面上。
                    外包一層 div 承接定位：scoped style 的 data-v 屬性傳不進 UButton 的根節點。
                -->
                <div class="area-stats-toggle">
                    <UButton
                        size="sm"
                        color="neutral"
                        variant="soft"
                        :icon="
                            statsOpen ? 'i-lucide-panel-right-close' : 'i-lucide-panel-right-open'
                        "
                        :aria-label="statsOpen ? '收合產線總覽' : '展開產線總覽'"
                        :aria-expanded="statsOpen"
                        aria-controls="area-stats"
                        @click="statsOpen = !statsOpen"
                    />
                </div>
            </div>

            <aside
                id="area-stats"
                class="area-stats"
                :class="{ 'is-collapsed': !statsOpen }"
                :style="{ paddingBottom: `${statsBottomInset}px` }"
            >
                <div class="area-stats__body">
                    <StatsPanel v-bind="statsPanelProps" />
                </div>
            </aside>

            <!-- 工具列橫跨畫布與右欄（設計稿 3650:132），疊在右欄之上；右欄以 padding 讓出面板高度 -->
            <section ref="toolbarDockRef" class="area-toolbar-dock">
                <ToolbarPanel />
            </section>
        </div>
    </div>
</template>

<style scoped>
.editor-layout {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    background: #09090b;
}

.area-navbar {
    flex-shrink: 0;
    background-color: var(--ui-bg);
}

/* 工具列以本區為定位基準，才能同時橫跨畫布與右欄。 */
.area-workspace {
    position: relative;
    display: flex;
    flex: 1;
    min-height: 0;
    min-width: 0;
    container-type: inline-size;
}

/*
 * isolation 讓內部浮層的 z-index 只在 stage 內比較，
 * 不與 stage 以外的頂欄、右側欄互相覆蓋。
 */
.area-stage {
    position: relative;
    isolation: isolate;
    flex: 1;
    min-height: 0;
    min-width: 0;
    clip-path: inset(0);
}

.area-canvas {
    position: absolute;
    inset: 0;
}

/* 畫布補到總覽主體左緣，保留標籤左凸的 13px 與外框線 1px。 */
.area-stage:has(+ .area-stats:not(.is-collapsed)) {
    clip-path: inset(0 -14px 0 0);
}

/* 多延伸 8px，讓畫布右側圓角落在裁切範圍以外。 */
.area-stage:has(+ .area-stats:not(.is-collapsed)) .area-canvas {
    right: -22px;
}

/*
 * 寬度＝MachineCard 設計寬 451px＋右緣三角形凸出 10px，三角形不被裁切也不產生橫向溢出。
 * 卡片自帶底板，本槽不另鋪底色。高度隨卡片而不撐滿：卡片下方留給畫布接點擊。
 * 畫面比卡片矮時由本槽捲動；捲軸隱藏，改用滾輪或按住左鍵拖曳（useDragScroll）。
 */
.area-device-panel {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 10;
    width: 461px;
    max-height: 100%;
    overflow: auto;
    scrollbar-width: none;
}

.area-device-panel::-webkit-scrollbar {
    display: none;
}

/*
 * ToolbarPanel 根節點自帶 absolute 貼底定位與收合，本區只提供定位基準，不設高度。
 * pointer-events: none 讓工具列以外（含收合後）的區域把點擊交還畫布與右欄；
 * 工具列自己的可點元件以 pointer-events-auto 接收事件。
 * z-index 高於右欄：工具列在右欄之上（使用者 12-05 指定）。
 */
.area-toolbar-dock {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 20;
    pointer-events: none;
}

.area-stats-toggle {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    z-index: 30;
}

/* 寬度＝StatsPanel 設計寬 333px（主體 320＋標籤左凸 13）＋左邊框 1px */
.area-stats {
    position: relative;
    width: 334px;
    flex-shrink: 0;
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
    border-left: 1px solid transparent;
    transition: width 150ms ease;
}

.area-stats.is-collapsed {
    width: 0;
    border-left-width: 0;
}

/*
 * 內容寬度固定，收合動畫期間只裁切、不讓 StatsPanel 跟著重排。
 * 高度撐滿欄位：StatsPanel 根節點是 h-full，這層沒有高度時會退回內容高度。
 */
.area-stats__body {
    width: 333px;
    height: 100%;
}
</style>
