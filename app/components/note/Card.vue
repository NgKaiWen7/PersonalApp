<script setup lang="ts">
const emit = defineEmits(["click"]);

defineProps<{
  title?: string;
  description?: string;
}>();
</script>

<template>
  <button
    type="button"
    class="w-full rounded-lg border bg-card px-4 py-3 text-left transition-colors hover:border-primary/50"
    @click="emit('click')"
  >
    <p class="text-sm font-semibold">{{ title }}</p>
    <p v-if="description" class="mt-0.5 text-xs text-muted-foreground">
      {{ description }}
    </p>
  </button>
</template>
