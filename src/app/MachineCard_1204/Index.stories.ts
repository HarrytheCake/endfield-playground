import type { Meta, StoryObj } from '@storybook/vue3-vite';
import MachineCard from './Index.vue';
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
        type: 'regular',
        name: '精煉爐',
        image: refineryImage,
        power: 10,
        selectedRecipe: '形容詞重息壤(15s)',
        inputItems: ['紫晶礦(30/s)', '唐貓礦(30/s)'],
        recipes: [
            {
                name: '神秘重息壤',
                duration: 15,
                inputs: [
                    { name: '紫晶纖維', image: fiberImage, amount: 2 },
                    { name: '紫晶纖維', image: fiberImage, amount: 3 },
                ],
                outputs: [
                    { name: '紫晶纖維', image: fiberImage, amount: 1 },
                    { name: '紫晶纖維', image: fiberImage, amount: 4 },
                    { name: '藍鐵瓶-液化重息壤', image: fiberImage, amount: 2 },
                ],
            },
            {
                name: '紫晶纖維',
                duration: 15,
                inputs: [{ name: '紫晶礦', image: fiberImage, amount: 1 }],
                outputs: [{ name: '紫晶纖維', image: fiberImage, amount: 1 }],
            },
            {
                name: '形容詞重息壤',
                duration: 15,
                selected: true,
                inputs: [
                    { name: '紫晶纖維', image: fiberImage, amount: 2 },
                    { name: '紫晶纖維', image: fiberImage, amount: 3 },
                ],
                outputs: [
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
        type: 'regular',
        name: '名稱很長很長很長的精煉爐',
        image: refineryImage,
        power: 25,
        inputItems: ['紫晶礦(30/s)', '唐貓礦(30/s)', '藍鐵礦(15/s)', '息壤(10/s)'],
        recipes: [
            {
                name: '紫晶纖維',
                duration: 15,
                inputs: [{ name: '紫晶礦', image: fiberImage, amount: 1 }],
                outputs: [{ name: '紫晶纖維', image: fiberImage, amount: 1 }],
            },
            {
                name: '神秘重息壤',
                duration: 15,
                inputs: [
                    { name: '紫晶纖維', image: fiberImage, amount: 2 },
                    { name: '紫晶纖維', image: fiberImage, amount: 3 },
                ],
                outputs: [
                    { name: '紫晶纖維', image: fiberImage, amount: 1 },
                    { name: '紫晶纖維', image: fiberImage, amount: 4 },
                    { name: '藍鐵瓶-液化重息壤', image: fiberImage, amount: 2 },
                ],
            },
            {
                name: '紫晶纖維',
                duration: 15,
                inputs: [{ name: '紫晶礦', image: fiberImage, amount: 1 }],
                outputs: [{ name: '紫晶纖維', image: fiberImage, amount: 1 }],
            },
            {
                name: '神秘重息壤',
                duration: 15,
                inputs: [
                    { name: '紫晶纖維', image: fiberImage, amount: 2 },
                    { name: '紫晶纖維', image: fiberImage, amount: 3 },
                ],
                outputs: [
                    { name: '紫晶纖維', image: fiberImage, amount: 1 },
                    { name: '紫晶纖維', image: fiberImage, amount: 4 },
                    { name: '藍鐵瓶-液化重息壤', image: fiberImage, amount: 2 },
                ],
            },
            {
                name: '紫晶纖維',
                duration: 15,
                inputs: [{ name: '紫晶礦', image: fiberImage, amount: 1 }],
                outputs: [{ name: '紫晶纖維', image: fiberImage, amount: 1 }],
            },
            {
                name: '神秘重息壤',
                duration: 15,
                inputs: [
                    { name: '紫晶纖維', image: fiberImage, amount: 2 },
                    { name: '紫晶纖維', image: fiberImage, amount: 3 },
                ],
                outputs: [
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
        type: 'regular',
        name: '精煉爐',
        power: 0,
        inputItems: [],
        recipes: [
            {
                name: '紫晶纖維',
                duration: undefined,
                inputs: [{ name: '紫晶礦', amount: 1 }],
                outputs: [{ name: '紫晶纖維', amount: 1 }],
            },
        ],
    },
};

/** 取貨口：選取的物品置頂且菱形亮起；搜尋列依名稱篩選，無結果時清單留空 */
export const DepotTake: Story = {
    name: '倉庫取貨口',
    args: {
        type: 'depot-take',
        name: '倉庫取貨口',
        image: depotTakeImage,
        power: 10,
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
};

/** 存貨口：列出正在存入的物品，點擊只切換樣式 */
export const DepotSave: Story = {
    name: '倉庫存貨口',
    args: {
        type: 'depot-save',
        name: '倉庫存貨口',
        image: depotSaveImage,
        power: 10,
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
        type: 'depot-save',
        name: '倉庫存貨口',
        power: 0,
        inputItems: [],
        savingItems: [],
    },
};
