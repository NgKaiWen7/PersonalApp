<script setup lang="ts">
import type { WeeklyAim } from "~/shared/types/aim";
import getWeekNumber from "~/utils/getWeekNumber";
import getWeeksInYear from "~/utils/getWeeksInYear";
import WeeklyAimDialog from "~/components/aims/WeeklyAimDialog.vue";
import { ScrollArea, ScrollBar } from "~/components/ui/scroll-area";

const props = defineProps<{
  selectedDate: Date;
}>();

const weekButtons = ref<Record<number, HTMLElement>>({});

function getIsoWeekYear(date: Date) {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNumber = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNumber);
  return target.getUTCFullYear();
}

const selectedWeek = computed(() => getWeekNumber(props.selectedDate));
const selectedYear = computed(() => getIsoWeekYear(props.selectedDate));

const { data: aims, pending, error } = await useFetch<WeeklyAim[]>("/api/weeklyaim", {
  query: { year: selectedYear },
  default: () => [],
});

const aimList = computed<WeeklyAim[]>(() => {
  const totalWeeks = getWeeksInYear(selectedYear.value);

  return Array.from({ length: totalWeeks }, (_, index) => {
    const weeknum = index + 1;
    return aims.value.find(
      (aim) => aim.weeknum === weeknum && Number(aim.year) === selectedYear.value,
    ) ?? {
      weeknum,
      year: selectedYear.value,
      aims: "",
    };
  });
});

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
  const index = aims.value.findIndex(
    (aim) => aim.weeknum === savedAim.weeknum && Number(aim.year) === Number(savedAim.year),
  );

  if (index === -1) {
    aims.value = [...aims.value, savedAim];
  } else {
    aims.value[index] = savedAim;
  }
}

watch([selectedWeek, selectedYear], centerSelectedWeek);
watch(pending, (isPending) => {
  if (!isPending) {
    centerSelectedWeek();
  }
});
onMounted(centerSelectedWeek);
</script>

<template>
  <div class="border-b border-white/[0.08] bg-neutral-950 text-white">
    <div class="px-4 pt-3 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
      {{ selectedYear }} weekly aims
    </div>

    <p v-if="pending" class="px-4 py-5 text-sm text-neutral-500">
      Loading weekly aims…
    </p>
    <p v-else-if="error" class="px-4 py-5 text-sm text-red-300">
      Unable to load weekly aims.
    </p>

    <ScrollArea v-else class="w-full min-w-0 whitespace-nowrap">
      <div class="flex h-[104px] w-max items-center gap-2 px-4">
        <WeeklyAimDialog
          v-for="aim in aimList"
          :key="`${aim.year}-${aim.weeknum}`"
          :aim="aim"
          @saved="handleSaved"
        >
          <template #trigger>
            <button
              :ref="(element) => {
                if (element) weekButtons[aim.weeknum] = element as HTMLElement
              }"
              type="button"
              :class="[
                'flex h-[84px] w-64 shrink-0 flex-col rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
                aim.weeknum === selectedWeek
                  ? 'border-amber-400 bg-amber-400/10 text-stone-100'
                  : 'border-stone-800 bg-stone-900 text-stone-300 hover:border-amber-400/50',
              ]"
            >
              <span class="text-xs font-bold text-amber-400">Week {{ aim.weeknum }}</span>
              <span class="mt-1 line-clamp-2 whitespace-normal text-sm leading-5">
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
