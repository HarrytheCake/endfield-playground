<script setup lang="ts">
/**
 * 機器卡片邊緣操作按鈕元件（僅供 MachineCard 內部使用）。
 * 外層負責卡片邊緣定位（.button），內層為純 CSS 刻出的向左指示三角形（.triangle）。
 * 外觀與互動比照工具列的收合三角形：平時 80% 不透明、滑過 100%，收合時翻轉 180 度。
 */
withDefaults(
    defineProps<{
        /** 卡片已收合：三角形翻成向右，並整個移到卡片右緣外側，卡片滑出畫面時仍完整露出 */
        flipped?: boolean;
    }>(),
    { flipped: false },
);
</script>

<template>
    <div class="button" :class="{ flipped }">
        <div class="triangle" />
    </div>
</template>

<style scoped>
/* 按鈕位置定位層（貼附於卡片右側，位於標題列 52px 下緣至卡片底部的 50% 垂直置中） */
.button {
    position: absolute;
    top: calc(52px + (100% - 52px) / 2);
    transform: translateY(-50%);
    right: -10px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 300ms ease-out;
}

/* 收合時再往右移 10px，三角形完全落在卡片外 */
.button.flipped {
    transform: translate(10px, -50%);
}

/* 三角形本體（純 CSS 刻出，高度 40px）；不透明度與翻轉比照工具列收合三角形 */
.triangle {
    width: 20px;
    height: 40px;
    background-color: #eefd1c;
    clip-path: polygon(100% 0%, 100% 100%, 0% 50%);
    opacity: 0.8;
    transition:
        transform 300ms ease-out,
        opacity 150ms ease-out;
}

.button:hover .triangle {
    opacity: 1;
}

.button.flipped .triangle {
    transform: rotate(180deg);
}
</style>
