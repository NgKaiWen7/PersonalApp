<script setup lang="ts">
import { ChevronLeft, ChevronRight } from "@lucide/vue";
import { Button } from "@/components/ui/button";
import { formatLocalDate, parseLocalDate } from "~/composables/useTodo";

const props = defineProps<{
  selectedDate: Date;
}>();

const emit = defineEmits<{
  "date-change": [date: Date];
}>();

const today = new Date();
today.setHours(0, 0, 0, 0);

const dateInputStr = computed(() => formatLocalDate(props.selectedDate));
const isToday = computed(() => dateInputStr.value === formatLocalDate(today));

function shiftDate(days: number) {
  const next = new Date(
    props.selectedDate.getFullYear(),
    props.selectedDate.getMonth(),
    props.selectedDate.getDate() + days,
  );
  emit("date-change", next);
}

function handleDatePicker(event: Event) {
  const parsed = parseLocalDate((event.target as HTMLInputElement).value);
  if (parsed) emit("date-change", parsed);
}
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-2 border-b bg-background px-5 py-2.5">
    <div class="flex items-center gap-1.5">
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label="Previous day"
        @click="shiftDate(-1)"
      >
        <ChevronLeft class="size-4" />
      </Button>

      <input
        :value="dateInputStr"
        type="date"
        aria-label="Pick date"
        class="h-8 rounded-md border bg-card px-2.5 text-sm outline-none focus:border-primary"
        @change="handleDatePicker"
      />

      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label="Next day"
        @click="shiftDate(1)"
      >
        <ChevronRight class="size-4" />
      </Button>
    </div>

    <Button
      v-if="!isToday"
      type="button"
      size="sm"
      variant="outline"
      class="border-crimson/50 text-crimson hover:bg-crimson/10 hover:text-crimson"
      @click="emit('date-change', new Date(today))"
    >
      Today
    </Button>
  </div>
</template>
