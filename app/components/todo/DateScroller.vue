<script setup lang="ts">
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { formatLocalDate, parseLocalDate } from "~/composables/useTodo";

const props = defineProps<{
  selectedDate: Date;
}>();

const emit = defineEmits<{
  "date-change": [date: Date];
}>();

const dateButtons = ref<Record<number, HTMLElement>>({});
const offsets = Array.from({ length: 29 }, (_, i) => i - 14);

const today = new Date();
today.setHours(0, 0, 0, 0);

const selectedOffset = computed(() => {
  const target = new Date(
    props.selectedDate.getFullYear(),
    props.selectedDate.getMonth(),
    props.selectedDate.getDate(),
  );
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
});

const dateInputStr = computed(() => formatLocalDate(props.selectedDate));

function getDateForOffset(offset: number): Date {
  const d = new Date(today);
  d.setDate(d.getDate() + offset);
  return d;
}

function formatOffsetLabel(offset: number): string {
  return getDateForOffset(offset).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function centerSelectedButton() {
  nextTick(() => {
    dateButtons.value[selectedOffset.value]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  });
}

function handleDatePicker(event: Event) {
  const parsed = parseLocalDate((event.target as HTMLInputElement).value);
  if (parsed) emit("date-change", parsed);
}

watch(selectedOffset, centerSelectedButton);
onMounted(centerSelectedButton);
</script>

<template>
  <div class="relative border-b bg-background">
    <ScrollArea class="w-full min-w-0 whitespace-nowrap">
      <div class="flex h-18 w-max items-center gap-1.5 px-4 pr-56">
        <Button
          v-for="offset in offsets"
          :key="offset"
          :ref="(el: any) => {
            const dom = el?.$el ?? el;
            if (dom) dateButtons[offset] = dom;
          }"
          :variant="offset === selectedOffset ? 'default' : 'ghost'"
          class="h-14 min-w-24 shrink-0 flex-col gap-0.5 rounded-lg"
          :class="offset !== selectedOffset && 'text-muted-foreground'"
          @click="emit('date-change', getDateForOffset(offset))"
        >
          <span class="text-xs font-semibold">
            {{ offset === 0 ? "Today" : formatOffsetLabel(offset) }}
          </span>
          <span class="text-[11px] opacity-75">
            {{ offset === 0 ? formatOffsetLabel(0) : offset > 0 ? `+${offset}d` : `${offset}d` }}
          </span>
        </Button>
      </div>

      <ScrollBar orientation="horizontal" />
    </ScrollArea>

    <div class="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-2 bg-background/95 pl-2">
      <input
        :value="dateInputStr"
        type="date"
        aria-label="Pick date"
        class="h-8 rounded-md border bg-card px-2 text-xs outline-none focus:border-primary"
        @change="handleDatePicker"
      />
      <Button
        v-if="selectedOffset !== 0"
        size="sm"
        variant="outline"
        class="border-crimson/50 text-crimson hover:bg-crimson/10 hover:text-crimson"
        @click="emit('date-change', new Date(today))"
      >
        Today
      </Button>
    </div>
  </div>
</template>
