<script setup lang="ts">
/**
 * CollapseTriangle/Index.vue
 *
 * 側欄收合用的黃色三角形按鈕（L3，純展示）：外觀與互動比照工具列底部的收合三角形
 * （#EEFD1C、平時 80% 不透明、滑過 100%、切換時翻轉 180 度，300ms）。
 * 寬 20、高 40，與物件資訊卡右緣三角形同尺寸；定位由上層負責。
 */
const props = defineProps<{
    /** 三角形尖端朝向；切換時以旋轉過渡，不直接換圖 */
    pointing: 'left' | 'right';
    /** 無障礙名稱，描述點擊後的動作（如「收合產線總覽」） */
    label: string;
    /** 受控面板目前是否展開，供 `aria-expanded` */
    expanded: boolean;
}>();

const emit = defineEmits<{
    /** 點擊三角形 */
    (e: 'click'): void;
}>();
</script>

<template>
    <button
        type="button"
        class="group flex h-[40px] w-[20px] cursor-pointer items-center justify-center"
        :aria-label="props.label"
        :aria-expanded="props.expanded"
        @click="emit('click')"
    >
        <!-- 尖端朝左為基準，朝右時轉 180 度 -->
        <span
            class="h-[40px] w-[20px] bg-[#eefd1c] opacity-80 transition-[transform,opacity] duration-300 ease-out [clip-path:polygon(100%_0%,100%_100%,0%_50%)] group-hover:opacity-100"
            :class="props.pointing === 'right' ? 'rotate-180' : ''"
        />
    </button>
</template>
