<script setup lang="ts">
/** 흐름도: 순서대로 이어지는 단계 (좁은 화면에서는 위아래로) */
defineProps<{ steps: [title: string, note?: string][] }>();
</script>

<template>
  <ol class="ice-flow">
    <li v-for="[title, note] in steps" :key="title">
      <b>{{ title }}</b>
      <span v-if="note">{{ note }}</span>
    </li>
  </ol>
</template>
