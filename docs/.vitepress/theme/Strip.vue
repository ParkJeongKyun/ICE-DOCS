<script setup lang="ts">
/** 디스크나 파일의 배치도: 앞에서 뒤로 이어지는 영역 (size는 폭의 비율) */
defineProps<{
  label?: string;
  parts: {
    name: string;
    note?: string;
    size?: number;
    kind?: 'meta' | 'used' | 'free' | 'slack';
  }[];
}>();
</script>

<template>
  <figure class="ice-strip">
    <figcaption v-if="label">{{ label }}</figcaption>
    <div>
      <section
        v-for="part in parts"
        :key="part.name"
        :class="part.kind ?? 'used'"
        :style="{ flexGrow: part.size ?? 1 }"
      >
        <b>{{ part.name }}</b>
        <span v-if="part.note">{{ part.note }}</span>
      </section>
    </div>
  </figure>
</template>
