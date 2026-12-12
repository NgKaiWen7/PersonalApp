<script setup lang="ts">
definePageMeta({ middleware: "auth" });

const {
  selectedDate,
  currentTodo,
  pending,
  error,
  saving,
  saved,
  saveError,
  selectDate,
  saveTodo,
} = useTodo();

const formattedHeading = computed(() =>
  selectedDate.value.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }),
);

async function handleSave(payload: { uuid: string; title: string; description: string }) {
  try {
    await saveTodo(payload.uuid, payload.title, payload.description);
  } catch {
    // saveError shown in DayCard
  }
}
</script>

<template>
  <div class="flex min-h-[calc(100dvh-5.5rem)] flex-col overflow-hidden rounded-xl border bg-card">
    <TodoWeeklyScroller :selected-date="selectedDate" />
    <TodoDateScroller :selected-date="selectedDate" @date-change="selectDate" />

    <p v-if="error" class="p-6 text-sm text-destructive">
      Unable to load daily plan: {{ error.message }}
    </p>

    <div v-else class="min-h-0 flex-1">
      <TodoDayCard
        :uuid="currentTodo.uuid"
        :date-label="formattedHeading"
        :title="currentTodo.title"
        :description="currentTodo.description"
        :loading="pending"
        :saving="saving"
        :saved="saved"
        :error-message="saveError"
        @save="handleSave"
      />
    </div>
  </div>
</template>
