<script setup lang="ts">
/** 구조도: 위에서 아래로 이어지는 층, 층마다 칸 여러 개 */
defineProps<{
  layers: { name: string; items: [title: string, note?: string][] }[];
}>();
</script>

<template>
  <div class="ice-layers">
    <section v-for="layer in layers" :key="layer.name">
      <h4>{{ layer.name }}</h4>
      <ul>
        <li v-for="[title, note] in layer.items" :key="title">
          <b>{{ title }}</b>
          <span v-if="note">{{ note }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>
