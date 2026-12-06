<script setup lang="ts">
import { computed, ref } from 'vue';
import { useElementSize } from '@vueuse/core';
import Navbar from '@/editor/navbar/Navbar.vue';
import ToolbarPanel from '@/editor/toolbar/ToolbarPanel.vue';
import LayoutView from '@/editor/layout/LayoutView.vue';
import StatsPanel from '@/app/StatsPanel/Index.vue';
import CollapseTriangle from '@/components/CollapseTriangle/Index.vue';
import type { StatsPanelProps } from '@/app/StatsPanel/types';
import MachineCard, {
    type DepotTakeItem,
    type MachineCardProps,
} from '@/app/MachineCard_1204/Index.vue';
import { useLayoutStore } from '@/store/layoutStore';
import { useFlowStore } from '@/store/flowStore';
import { useValidationStore } from '@/store/validationStore';
import type { PlacedDevice } from '@/types/layout';
import { getMachineById } from '@/data/machines';
import { toMachineCardProps } from './toMachineCardProps';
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
 * 物件資訊卡片是否被使用者收起（點卡片右緣黃色三角形）。
 * 收起時卡片滑出畫面左緣、只留翻轉後的三角形，比照工具列；再點三角形或再點一次設備就展開。
 * 不清掉選取，避免影響其他依選取運作的功能。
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
 * 選中設備轉成 MachineCard 的 props；找不到設備或機器定義時為 `null`，面板隨之隱藏。
 * 卡片模式（一般／取貨口／存貨口）與欄位對應見 `toMachineCardProps`。
 * 目前配方取自引擎的匹配結果，缺少名稱時由卡片顯示佔位符號。
 */
const selectedMachineCard = computed<MachineCardProps | null>(() => {
    const device = selectedDevice.value;
    if (!device) return null;
    const machine = getMachineById(device.machineType);
    if (!machine) return null;
    /** 使用設備實例 ID，以區分同機型各自匹配到的配方。 */
    return toMachineCardProps(device, machine, flowStore.deviceRecipeLabels?.get(device.id));
});

/**
 * 取貨口卡片點選素材：寫入設備產出（取代原本的 SourceOutputPanel 下拉）。
 * 只呼叫 L1 高階 action，會進歷史；速率省略以沿用預設值。
 * @param item 點選的素材，`name` 即物品 id
 */
function onSelectDepotItem(item: DepotTakeItem): void {
    if (!selectedDeviceId.value) return;
    layoutStore.setDevicePrimaryOutput(selectedDeviceId.value, item.name);
}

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
 * 右欄底部要讓給工具列面板的高度。
 * 設計稿 `3650:132` 工具列橫跨全寬、右欄停在工具列面板上緣；工具列收合時右欄回到全高。
 */
const statsBottomInset = computed(() =>
    Math.max(0, Math.round(toolbarHeight.value) - TOOLBAR_TAB_STRIP_HEIGHT),
);

/** 畫布與浮層的定位容器；高度與工具列的定位基準（workspace）相同 */
const stageRef = ref<HTMLElement | null>(null);

/** 定位容器目前的高度，供物件資訊卡計算可用高度 */
const { height: stageHeight } = useElementSize(stageRef);

/** 物件資訊卡頂端位置（設計稿 sample 3650:132：卡片左上角在 y=108，頂欄下方） */
const DEVICE_PANEL_TOP = 108;

/** 物件資訊卡底部與工具列（含視角分頁列）上緣的間距 */
const DEVICE_PANEL_BOTTOM_GAP = 10;

/**
 * 物件資訊卡可用的最大高度：卡片底部停在工具列上方，不被工具列蓋住。
 * 工具列收合時高度只剩分頁列，卡片可回到使用者拉伸的高度。
 */
const devicePanelMaxHeight = computed(() =>
    Math.max(
        0,
        stageHeight.value -
            DEVICE_PANEL_TOP -
            Math.round(toolbarHeight.value) -
            DEVICE_PANEL_BOTTOM_GAP,
    ),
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
        <div class="area-workspace">
            <!-- 畫布與疊在其上的浮層共用同一個定位容器 -->
            <div ref="stageRef" class="area-stage">
                <div class="area-canvas">
                    <LayoutView
                        :selected-device-id="selectedDeviceId"
                        @select-device="onSelectDevice"
                    />
                </div>
                <!-- 頂欄浮在畫布上（設計稿 3650:132），只橫跨畫布欄，右欄延伸到畫面頂端 -->
                <header class="area-navbar">
                    <Navbar />
                </header>
                <!-- 選取設備時由左滑入、取消選取時滑出（設計稿：開啟由左進場 0.3s ease-out） -->
                <Transition name="device-panel">
                    <aside
                        v-if="selectedMachineCard"
                        ref="devicePanelRef"
                        class="area-device-panel"
                        :class="{ 'is-collapsed': devicePanelHidden }"
                    >
                        <MachineCard
                            v-bind="selectedMachineCard"
                            :collapsed="devicePanelHidden"
                            :max-height="devicePanelMaxHeight"
                            @select-item="onSelectDepotItem"
                            @collapse="devicePanelHidden = true"
                            @expand="devicePanelHidden = false"
                        />
                    </aside>
                </Transition>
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

            <!--
                產線總覽的收合三角形（比照工具列）：放在 workspace 層、疊在右欄之上。
                展開時要貼齊總覽主體，會蓋到右欄左側 14px；收合後 aside 寬度為 0，按鈕仍需留在畫面上。
                垂直置中於右欄未被工具列蓋住的範圍。
            -->
            <div
                class="area-stats-toggle"
                :class="{ 'is-open': statsOpen }"
                :style="{ top: `calc(50% - ${statsBottomInset / 2}px)` }"
            >
                <CollapseTriangle
                    :pointing="statsOpen ? 'right' : 'left'"
                    :label="statsOpen ? '收合產線總覽' : '展開產線總覽'"
                    :expanded="statsOpen"
                    aria-controls="area-stats"
                    @click="statsOpen = !statsOpen"
                />
            </div>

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
    /* 與畫布底色一致（設計稿 Canvas 2063:23） */
    background: #3c3c3c;
}

/* 設計稿 sample 3650:132：頂欄距畫面頂 16px、左 10px，疊在畫布與物件資訊卡之上。 */
.area-navbar {
    position: absolute;
    top: 16px;
    left: 10px;
    z-index: 25;
}

/*
 * 工具列以本區為定位基準，才能同時橫跨畫布與右欄。
 * overflow: clip：右欄展開動畫開頭寬度接近 0，畫布卻已向右延伸 22px（見下方 .area-canvas），
 * 不裁掉會讓整頁短暫出現橫向捲軸、工具列被往上推。用 clip 而非 hidden，本區不會變成可捲動容器。
 */
.area-workspace {
    position: relative;
    display: flex;
    flex: 1;
    min-height: 0;
    min-width: 0;
    overflow: clip;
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
 * 卡片高度由 `devicePanelMaxHeight` 限制在工具列上方；空間小於卡片最小高度時才由本槽捲動，
 * 捲軸隱藏，改用滾輪或按住左鍵拖曳（useDragScroll）。
 */
.area-device-panel {
    position: absolute;
    /* 頂端同 DEVICE_PANEL_TOP（設計稿 y=108，頂欄下方）；左緣貼齊畫面（使用者 12-06 指定，稿上為 10px） */
    top: 108px;
    left: 0;
    z-index: 10;
    width: 461px;
    max-height: calc(100% - 108px);
    overflow: auto;
    scrollbar-width: none;
    transition: transform 300ms ease-out;
}

/*
 * 收起：卡片右緣對齊畫面左緣，只露出移到卡片外側的三角形。
 * 本槽寬度含右側 10px 三角形凸出，所以少移 10px；三角形此時超出本槽寬度，改為 overflow: visible 才不會被裁掉。
 */
.area-device-panel.is-collapsed {
    overflow: visible;
    transform: translateX(calc(-100% + 10px));
}

/* 選取／取消選取：連三角形一起滑出畫面左緣（收合後三角形外凸 20px，本槽已含 10px，再多移 10px） */
.device-panel-enter-from,
.device-panel-leave-to {
    transform: translateX(calc(-100% - 10px));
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

/*
 * 收合時貼齊畫面右緣；展開時貼齊總覽主體左緣：右欄寬 334 扣掉標籤左凸 13 與左邊框 1。
 * 與右欄寬度用同一條 300ms ease-out，動畫中保持貼齊。top 由模板依工具列高度給定。
 */
.area-stats-toggle {
    position: absolute;
    right: 0;
    z-index: 30;
    display: flex;
    transform: translateY(-50%);
    transition: right 300ms ease-out;
}

.area-stats-toggle.is-open {
    right: 320px;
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
    /* 內容靠右：收合時寬度縮小，總覽看起來是往右滑出（設計稿 2302:165 0.3s ease-out） */
    display: flex;
    justify-content: flex-end;
    transition: width 300ms ease-out;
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
    flex-shrink: 0;
    width: 333px;
    height: 100%;
}
</style>
