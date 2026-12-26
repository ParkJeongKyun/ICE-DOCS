<script setup lang="ts">
/** 화면 그림: 누르면 원래 크기로, pins는 번호를 붙일 자리 (가로 %, 세로 %) */
defineProps<{
  src: string;
  alt: string;
  width?: number;
  pins?: [x: number, y: number][];
}>();
</script>

<template>
  <a
    class="ice-shot"
    :href="src"
    target="_blank"
    rel="noopener"
    :style="width ? { maxWidth: `${width}px` } : undefined"
  >
    <img :src="src" :alt="alt" loading="lazy" />
    <i
      v-for="([x, y], i) in pins"
      :key="i"
      :style="{ left: `${x}%`, top: `${y}%` }"
      aria-hidden="true"
      >{{ i + 1 }}</i
    >
  </a>
</template>
