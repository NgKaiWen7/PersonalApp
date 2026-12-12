<script setup lang="ts">
import type { WeeklyAim } from "~/shared/types/aim";
import getWeekNumber from "~/utils/getWeekNumber";
import { getIsoWeekYear, getWeekDateRange, useAims } from "~/composables/useAims";
import WeeklyAimDialog from "~/components/aims/WeeklyAimDialog.vue";
import { ScrollArea, ScrollBar } from "~/components/ui/scroll-area";

const props = defineProps<{
  selectedDate: Date;
}>();

const weekButtons = ref<Record<number, HTMLElement>>({});
const selectedWeek = computed(() => getWeekNumber(props.selectedDate));
const selectedYear = computed(() => getIsoWeekYear(props.selectedDate));

const {
  yearlyAim,
  aimList,
  weeklyPending: pending,
  weeklyError: error,
  upsertLocalWeeklyAim,
} = useAims(selectedYear);

function centerSelectedWeek() {
  nextTick(() => {
    weekButtons.value[selectedWeek.value]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  });
}

function handleSaved(savedAim: WeeklyAim) {
  upsertLocalWeeklyAim(savedAim);
}

watch([selectedWeek, selectedYear], centerSelectedWeek);
watch(pending, (isPending) => {
  if (!isPending) centerSelectedWeek();
});
onMounted(centerSelectedWeek);
</script>

<template>
  <div class="border-b bg-card/60">
    <div class="flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
      <div class="flex min-w-0 items-center gap-2.5">
        <span class="shrink-0 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {{ selectedYear }} Weekly Aims
        </span>
        <span
          v-if="yearlyAim.content"
          class="truncate rounded bg-accent px-2 py-0.5 text-xs text-primary"
          :title="yearlyAim.content"
        >
          {{ yearlyAim.content }}
        </span>
      </div>

      <NuxtLink to="/aims" class="shrink-0 text-xs text-muted-foreground hover:text-primary">
        All Aims →
      </NuxtLink>
    </div>

    <p v-if="pending" class="px-4 py-4 text-sm text-muted-foreground">
      Loading weekly aims…
    </p>
    <p v-else-if="error" class="px-4 py-4 text-sm text-destructive">
      Unable to load weekly aims.
    </p>

    <ScrollArea v-else class="w-full min-w-0 whitespace-nowrap">
      <div class="flex h-24 w-max items-center gap-2 px-4">
        <WeeklyAimDialog
          v-for="aim in aimList"
          :key="`${aim.year}-${aim.weeknum}`"
          :aim="aim"
          @saved="handleSaved"
        >
          <template #trigger>
            <button
              :ref="(el) => { if (el) weekButtons[aim.weeknum] = el as HTMLElement; }"
              type="button"
              class="flex h-20 w-60 shrink-0 flex-col rounded-lg border p-2.5 text-left transition-colors"
              :class="
                aim.weeknum === selectedWeek
                  ? 'border-primary bg-accent'
                  : 'bg-card hover:border-primary/40'
              "
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-semibold text-primary">
                  Week {{ aim.weeknum }}
                </span>
                <span class="text-[10px] text-muted-foreground">
                  {{ getWeekDateRange(aim.year, aim.weeknum).label }}
                </span>
              </div>
              <span
                class="mt-1 line-clamp-2 whitespace-normal text-xs leading-relaxed"
                :class="!aim.aims && 'italic text-muted-foreground'"
              >
                {{ aim.aims || "No aim set yet." }}
              </span>
            </button>
          </template>
        </WeeklyAimDialog>
      </div>

      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  </div>
</template>
