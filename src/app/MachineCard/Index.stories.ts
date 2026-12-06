import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import MachineCard, { type DepotTakeItem } from './Index.vue';
import fiberImage from '@/assets/items/purple_crystal_fiber.webp';
import refineryImage from '@/assets/machines/refinery.webp';
import depotTakeImage from '@/assets/machines/warehouse_output.webp';
import depotSaveImage from '@/assets/machines/warehouse_input.webp';

const meta = {
    title: 'L3/MachineCard_1204',
    component: MachineCard,
    parameters: { layout: 'fullscreen' },
    // 模擬主畫面：貼齊左側、距頂部 108px（1080 的 10%）
    decorators: [() => ({ template: '<div style="padding-top: 108px"><story /></div>' })],
} satisfies Meta<typeof MachineCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 第三筆為正在運行的配方，應被置頂並標示「正在運作中」；長配方左右出現捲動提示 */
export const Regular: Story = {
    name: '一般機器（運行配方置頂）',
    args: {
        id: 'refinery',
        type: 'regular',
        name: '精煉爐',
        iconUrl: refineryImage,
        power: '10kW',
        selectedRecipe: '形容詞重息壤(15s)',
        inputItems: ['紫晶礦(30/s)', '唐貓礦(30/s)'],
        formulas: [
            {
                duration: 15,
                input: [
                    { name: '紫晶纖維', image: fiberImage, amount: 2 },
                    { name: '紫晶纖維', image: fiberImage, amount: 3 },
                ],
                output: [
                    { name: '紫晶纖維', image: fiberImage, amount: 1 },
                    { name: '紫晶纖維', image: fiberImage, amount: 4 },
                    { name: '藍鐵瓶-液化重息壤', image: fiberImage, amount: 2 },
                ],
            },
            {
                duration: 15,
                input: [{ name: '紫晶礦', image: fiberImage, amount: 1 }],
                output: [{ name: '紫晶纖維', image: fiberImage, amount: 1 }],
            },
            {
                duration: 15,
                isRunning: true,
                input: [
                    { name: '紫晶纖維', image: fiberImage, amount: 2 },
                    { name: '紫晶纖維', image: fiberImage, amount: 3 },
                ],
                output: [
                    { name: '紫晶纖維', image: fiberImage, amount: 1 },
                    { name: '紫晶纖維', image: fiberImage, amount: 4 },
                    { name: '藍鐵瓶-液化重息壤', image: fiberImage, amount: 2 },
                ],
            },
        ],
    },
};

/** 輸入物品超過三行時第三行加「…」；多筆配方可縱向捲動 */
export const ManyInputsAndRecipes: Story = {
    name: '邊界：輸入物品超過三行、配方很多',
    args: {
        id: 'refinery_long',
        type: 'regular',
        name: '名稱很長很長很長的精煉爐',
        iconUrl: refineryImage,
        power: '25kW',
        inputItems: ['紫晶礦(30/s)', '唐貓礦(30/s)', '藍鐵礦(15/s)', '息壤(10/s)'],
        formulas: [
            {
                duration: 15,
                input: [{ name: '紫晶礦', image: fiberImage, amount: 1 }],
                output: [{ name: '紫晶纖維', image: fiberImage, amount: 1 }],
            },
            {
                duration: 15,
                input: [
                    { name: '紫晶纖維', image: fiberImage, amount: 2 },
                    { name: '紫晶纖維', image: fiberImage, amount: 3 },
                ],
                output: [
                    { name: '紫晶纖維', image: fiberImage, amount: 1 },
                    { name: '紫晶纖維', image: fiberImage, amount: 4 },
                    { name: '藍鐵瓶-液化重息壤', image: fiberImage, amount: 2 },
                ],
            },
            {
                duration: 15,
                input: [{ name: '紫晶礦', image: fiberImage, amount: 1 }],
                output: [{ name: '紫晶纖維', image: fiberImage, amount: 1 }],
            },
            {
                duration: 15,
                input: [
                    { name: '紫晶纖維', image: fiberImage, amount: 2 },
                    { name: '紫晶纖維', image: fiberImage, amount: 3 },
                ],
                output: [
                    { name: '紫晶纖維', image: fiberImage, amount: 1 },
                    { name: '紫晶纖維', image: fiberImage, amount: 4 },
                    { name: '藍鐵瓶-液化重息壤', image: fiberImage, amount: 2 },
                ],
            },
            {
                duration: 15,
                input: [{ name: '紫晶礦', image: fiberImage, amount: 1 }],
                output: [{ name: '紫晶纖維', image: fiberImage, amount: 1 }],
            },
            {
                duration: 15,
                input: [
                    { name: '紫晶纖維', image: fiberImage, amount: 2 },
                    { name: '紫晶纖維', image: fiberImage, amount: 3 },
                ],
                output: [
                    { name: '紫晶纖維', image: fiberImage, amount: 1 },
                    { name: '紫晶纖維', image: fiberImage, amount: 4 },
                    { name: '藍鐵瓶-液化重息壤', image: fiberImage, amount: 2 },
                ],
            },
        ],
    },
};

/** 沒有選取配方、沒有輸入物品、缺週期與機器圖時顯示 `-` 與缺圖方塊 */
export const Empty: Story = {
    name: '邊界：未選配方與缺值',
    args: {
        id: 'refinery_empty',
        type: 'regular',
        name: '精煉爐',
        inputItems: [],
        formulas: [
            {
                duration: undefined,
                input: [{ name: '紫晶礦', amount: 1 }],
                output: [{ name: '紫晶纖維', amount: 1 }],
            },
        ],
    },
};

/**
 * 取貨口：選取的物品置頂且菱形亮起；搜尋列依名稱篩選，無結果時清單留空。
 * 卡片只發 `select-item`，由這裡扮演上層回寫 `selected`：點未選的改選它，點已選的取消。
 */
export const DepotTake: Story = {
    name: '倉庫取貨口',
    args: {
        id: 'warehouse_output',
        type: 'depot-take',
        name: '倉庫取貨口',
        iconUrl: depotTakeImage,
        power: '10kW',
        outputItems: ['藍鐵瓶-液化重息壤'],
        items: [
            { name: '唐貓礦', image: fiberImage },
            { name: '唐貓纖維', image: fiberImage },
            { name: '精煉唐貓礦', image: fiberImage, selected: true },
            { name: '精煉唐貓石', image: fiberImage },
            { name: '藍鐵瓶-液化重唐貓', image: fiberImage },
            { name: '超級唐重唐貓', image: fiberImage },
            { name: '唐貓石', image: fiberImage },
            { name: 'Amethyst Ore', image: fiberImage },
            { name: 'Ferrium Bottle', image: fiberImage },
        ],
    },
    render: (args) => ({
        components: { MachineCard },
        setup() {
            /** 上層掌管的物品清單；卡片只讀 `selected`，點擊結果由 `onSelectItem` 回寫 */
            const items = ref<DepotTakeItem[]>(args.type === 'depot-take' ? args.items : []);
            /**
             * 單選：點未選的物品改選它並取消其他；點已選的物品則全部取消。
             *
             * @param item 被點擊的物品（點擊前的狀態）
             * @param index 該物品在 `items` 中的原始索引
             */
            const onSelectItem = (item: DepotTakeItem, index: number) => {
                items.value = items.value.map((entry, i) => ({
                    ...entry,
                    selected: i === index && !item.selected,
                }));
            };
            return { args, items, onSelectItem };
        },
        template: '<MachineCard v-bind="args" :items="items" @select-item="onSelectItem" />',
    }),
};

/** 存貨口：列出正在存入的物品，點擊只切換樣式 */
export const DepotSave: Story = {
    name: '倉庫存貨口',
    args: {
        id: 'warehouse_input',
        type: 'depot-save',
        name: '倉庫存貨口',
        iconUrl: depotSaveImage,
        power: '10kW',
        inputItems: ['藍鐵瓶-液化重息壤', '唐貓礦', '精緻唐貓石'],
        savingItems: [
            { name: '藍鐵瓶', image: fiberImage },
            { name: '唐貓礦', image: fiberImage },
            { name: '精緻唐貓石', image: fiberImage },
        ],
    },
};

/** 存貨口閒置：沒有正在存入的物品 */
export const DepotSaveIdle: Story = {
    name: '邊界：存貨口閒置',
    args: {
        id: 'warehouse_input_idle',
        type: 'depot-save',
        name: '倉庫存貨口',
        power: '0kW',
        inputItems: [],
        savingItems: [],
    },
};
