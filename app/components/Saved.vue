<script setup lang="ts">
const props = defineProps<{
  show: boolean;
}>();

const animals = ["🐶", "🐱", "🦊", "🐻", "🐼", "🦁", "🐸", "🦉", "🐙", "🦄"];
const animal = ref("🦉");

watch(
  () => props.show,
  (show) => {
    if (show) {
      animal.value = animals[Math.floor(Math.random() * animals.length)]!;
    }
  },
);
</script>

<template>
  <div
    v-if="show"
    class="fixed left-1/2 top-5 z-50 -translate-x-1/2 rounded-lg border border-primary/40 bg-card px-4 py-1.5 text-xs font-medium text-primary shadow-md"
  >
    {{ animal }} Saved
  </div>
</template>
