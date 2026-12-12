<script lang="ts" setup>
import { CalendarDays, CheckCircle2, Target } from "@lucide/vue";
import { getWeekDateRange } from "~/composables/useAims";
import { formatLocalDate } from "~/composables/useTodo";
import type { WeeklyAim } from "~/shared/types/aim";
import WeeklyAimDialog from "~/components/aims/WeeklyAimDialog.vue";
import { Card } from "~/components/ui/card";
import { Textarea } from "~/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

definePageMeta({ middleware: "auth" });

const {
  currentYear,
  currentWeek,
  selectedYearStr,
  year,
  yearlyAim,
  yearlyPending,
  yearlySaving,
  yearlySaveError,
  aimList,
  completedAimCount,
  weeklyPending,
  weeklyError,
  upsertLocalWeeklyAim,
  saveYearlyAim,
} = useAims();

const yearlyDialogOpen = ref(false);
const yearlyDraft = ref("");
const savedFlash = ref(false);
let savedTimer: ReturnType<typeof setTimeout> | undefined;

watch(yearlyDialogOpen, (isOpen) => {
  if (isOpen) yearlyDraft.value = yearlyAim.value.content;
});

const weekElementMap = ref<Record<number, HTMLElement>>({});

function scrollToCurrentWeek() {
  if (year.value !== currentYear) return;
  nextTick(() => {
    weekElementMap.value[currentWeek]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  });
}

onMounted(scrollToCurrentWeek);
watch(year, (nextYear) => {
  if (nextYear === currentYear) scrollToCurrentWeek();
});

function triggerSavedFlash() {
  savedFlash.value = true;
  clearTimeout(savedTimer);
  savedTimer = setTimeout(() => {
    savedFlash.value = false;
  }, 1200);
}

async function handleSaveYearly() {
  try {
    await saveYearlyAim(yearlyDraft.value);
    yearlyDialogOpen.value = false;
    triggerSavedFlash();
  } catch {
    // yearlySaveError shown in dialog
  }
}

function handleWeeklySaved(savedAim: WeeklyAim) {
  upsertLocalWeeklyAim(savedAim);
  triggerSavedFlash();
}

function getDailyRouteForWeek(aim: WeeklyAim): string {
  if (aim.year === currentYear && aim.weeknum === currentWeek) return "/todo";
  const { start } = getWeekDateRange(aim.year, aim.weeknum);
  const localMonday = new Date(
    start.getUTCFullYear(),
    start.getUTCMonth(),
    start.getUTCDate(),
  );
  return `/todo?date=${formatLocalDate(localMonday)}`;
}

function isCurrentWeek(aim: WeeklyAim) {
  return aim.weeknum === currentWeek && aim.year === currentYear;
}
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-6">
    <Saved :show="savedFlash" />

    <!-- Header -->
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="text-3xl font-bold tracking-tight text-primary">
          {{ year }} Aim Planning
        </h1>
        <p class="mt-1 text-sm text-muted-foreground">
          Set your aim for the year. Plan the steps. Make each week count.
        </p>
        <p class="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <CheckCircle2 class="size-3.5 text-primary" />
          {{ completedAimCount }} of {{ aimList.length }} weekly aims set
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <Button
          v-if="year === currentYear"
          type="button"
          variant="outline"
          size="sm"
          @click="scrollToCurrentWeek"
        >
          <Target class="size-4 text-crimson" />
          Week {{ currentWeek }}
        </Button>
        <NuxtLink to="/todo">
          <Button type="button" size="sm">
            <CalendarDays class="size-4" />
            Today's Plan
          </Button>
        </NuxtLink>
      </div>
    </div>

    <!-- Sticky Yearly Aim & Year Switcher -->
    <div class="sticky top-14 z-20 -mx-4 space-y-3 border-b bg-background/95 px-4 py-3 backdrop-blur md:-mx-6 md:px-6">
      <Dialog v-model:open="yearlyDialogOpen">
        <Card class="gap-0 border-primary/40 py-0 transition-colors hover:border-primary">
          <DialogTrigger
            class="grid w-full cursor-pointer grid-cols-[5rem_minmax(0,1fr)] items-start gap-4 p-4 text-left sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:p-5"
          >
            <div class="flex flex-col items-start gap-1">
              <span class="rounded bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">
                {{ year }}
              </span>
              <span class="text-xs text-muted-foreground">Yearly aim</span>
            </div>
            <p
              class="min-w-0 whitespace-pre-wrap break-words text-sm leading-relaxed"
              :class="!yearlyAim.content && 'italic text-muted-foreground'"
            >
              {{ yearlyPending ? "Loading…" : yearlyAim.content || "No yearly aim set yet. Click to define your overarching goal." }}
            </p>
          </DialogTrigger>
        </Card>

        <DialogContent class="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle class="text-primary">{{ year }} Yearly Aim</DialogTitle>
            <DialogDescription>
              Choose the main intention guiding {{ year }}.
            </DialogDescription>
          </DialogHeader>

          <div class="space-y-2">
            <Textarea
              v-model="yearlyDraft"
              maxlength="400"
              :placeholder="`Overarching aim for ${year}…`"
              class="min-h-40 resize-y"
            />
            <div class="flex items-center justify-between text-xs text-muted-foreground">
              <span class="text-destructive">{{ yearlySaveError }}</span>
              <span>{{ yearlyDraft.length }}/400</span>
            </div>
          </div>

          <DialogFooter class="gap-2">
            <Button type="button" variant="ghost" :disabled="yearlySaving" @click="yearlyDialogOpen = false">
              Cancel
            </Button>
            <Button type="button" :disabled="yearlySaving" @click="handleSaveYearly">
              {{ yearlySaving ? "Saving…" : "Save Aim" }}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Tabs v-model="selectedYearStr">
        <TabsList class="w-full">
          <TabsTrigger class="flex-1" :value="String(currentYear - 1)">
            {{ currentYear - 1 }}
          </TabsTrigger>
          <TabsTrigger class="flex-1" :value="String(currentYear)">
            {{ currentYear }}
          </TabsTrigger>
          <TabsTrigger class="flex-1" :value="String(currentYear + 1)">
            {{ currentYear + 1 }}
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>

    <!-- Weekly List -->
    <p v-if="weeklyPending" class="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
      Loading weekly aims…
    </p>
    <p v-else-if="weeklyError" class="rounded-xl border border-destructive/40 bg-destructive/10 p-5 text-sm text-destructive">
      Unable to load weekly aims.
    </p>

    <section v-else class="grid gap-3">
      <div
        v-for="aim in aimList"
        :key="`${aim.year}-${aim.weeknum}`"
        :ref="(el) => { if (el) weekElementMap[aim.weeknum] = el as HTMLElement; }"
      >
        <Card
          class="gap-0 py-0 transition-colors hover:border-primary/40"
          :class="isCurrentWeek(aim) && 'border-primary ring-1 ring-primary/50'"
        >
          <WeeklyAimDialog :aim="aim" @saved="handleWeeklySaved">
            <template #trigger>
              <button
                type="button"
                class="grid min-h-28 w-full cursor-pointer grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-4 p-4 text-left sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:p-5"
              >
                <div class="flex flex-col items-start gap-1">
                  <div class="flex items-center gap-1.5">
                    <span class="grid size-7 place-items-center rounded bg-accent text-xs font-bold text-primary">
                      {{ String(aim.weeknum).padStart(2, "0") }}
                    </span>
                    <span
                      v-if="isCurrentWeek(aim)"
                      class="rounded bg-crimson px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white"
                    >
                      Now
                    </span>
                  </div>
                  <span class="text-xs font-medium">Week {{ aim.weeknum }}</span>
                  <span class="text-[11px] text-muted-foreground">
                    {{ getWeekDateRange(aim.year, aim.weeknum).label }}
                  </span>
                </div>

                <p
                  class="min-w-0 whitespace-pre-wrap break-words text-sm leading-relaxed"
                  :class="!aim.aims.trim() && 'italic text-muted-foreground'"
                >
                  {{ aim.aims || "No aim set yet. Click to plan this week." }}
                </p>
              </button>
            </template>
          </WeeklyAimDialog>

          <div class="flex items-center justify-between border-t px-4 py-2 text-xs text-muted-foreground sm:px-5">
            <span :class="aim.aims.trim() && 'font-medium text-primary'">
              {{ aim.aims.trim() ? "Aim set" : "Not set" }} · {{ aim.aims.length }}/200
            </span>

            <NuxtLink :to="getDailyRouteForWeek(aim)" class="hover:text-primary">
              Daily plan →
            </NuxtLink>
          </div>
        </Card>
      </div>
    </section>
  </div>
</template>
