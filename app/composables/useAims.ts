import type { MaybeRefOrGetter } from "vue";
import getWeekNumber from "~/utils/getWeekNumber";
import getWeeksInYear from "~/utils/getWeeksInYear";
import type { WeeklyAim, YearlyAim } from "~/shared/types/aim";

export function getIsoWeekYear(date: Date): number {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNumber = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNumber);
  return target.getUTCFullYear();
}

export function getWeekDateRange(year: number, weekNumber: number): { start: Date; end: Date; label: string } {
  // Jan 4 is always in ISO week 1
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const week1Monday = new Date(jan4);
  week1Monday.setUTCDate(jan4.getUTCDate() - jan4Day + 1);

  const start = new Date(week1Monday);
  start.setUTCDate(week1Monday.getUTCDate() + (weekNumber - 1) * 7);

  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);

  const fmt = (d: Date) =>
    d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });

  return {
    start,
    end,
    label: `${fmt(start)} – ${fmt(end)}`,
  };
}

export function useAims(initialYear?: MaybeRefOrGetter<number>) {
  const now = new Date();
  const currentYear = getIsoWeekYear(now);
  const currentWeek = getWeekNumber(now);

  const selectedYearStr = ref(String(toValue(initialYear) ?? currentYear));
  if (initialYear !== undefined) {
    watch(
      () => toValue(initialYear),
      (val) => {
        if (val && String(val) !== selectedYearStr.value) {
          selectedYearStr.value = String(val);
        }
      },
    );
  }

  const year = computed(() => Number(selectedYearStr.value) || currentYear);

  const {
    data: weeklyAimsRaw,
    pending: weeklyPending,
    error: weeklyError,
    refresh: refreshWeeklyAims,
  } = useFetch<WeeklyAim[]>("/api/weeklyaim", {
    key: () => `weeklyaim-${year.value}`,
    query: { year },
    default: () => [],
  });

  const {
    data: yearlyAimData,
    pending: yearlyPending,
    error: yearlyError,
    refresh: refreshYearlyAim,
  } = useFetch<YearlyAim>("/api/yearlyaim", {
    key: () => `yearlyaim-${year.value}`,
    query: { year },
    default: () => ({
      year: year.value,
      content: "",
    }),
  });

  const yearlySaving = ref(false);
  const yearlySaveError = ref("");

  const yearlyAim = computed<YearlyAim>(() => ({
    year: year.value,
    content:
      Number(yearlyAimData.value?.year) === year.value
        ? (yearlyAimData.value?.content ?? "")
        : "",
  }));

  const aimList = computed<WeeklyAim[]>(() => {
    const totalWeeks = getWeeksInYear(year.value);
    const list = weeklyAimsRaw.value ?? [];

    return Array.from({ length: totalWeeks }, (_, index) => {
      const weeknum = index + 1;
      const existing = list.find(
        (aim) => aim.weeknum === weeknum && Number(aim.year) === year.value,
      );
      return (
        existing ?? {
          weeknum,
          year: year.value,
          aims: "",
        }
      );
    });
  });

  const completedAimCount = computed(
    () => aimList.value.filter((aim) => aim.aims.trim().length > 0).length,
  );

  function upsertLocalWeeklyAim(savedAim: WeeklyAim) {
    const current = [...(weeklyAimsRaw.value ?? [])];
    const index = current.findIndex(
      (aim) =>
        aim.weeknum === savedAim.weeknum &&
        Number(aim.year) === Number(savedAim.year),
    );
    if (index === -1) {
      current.push(savedAim);
    } else {
      current[index] = savedAim;
    }
    weeklyAimsRaw.value = current;
  }

  async function saveWeeklyAim(aim: WeeklyAim, draftContent: string): Promise<WeeklyAim> {
    let savedAim: WeeklyAim;
    if (aim.id == null) {
      const result = await $fetch<WeeklyAim[]>("/api/weeklyaim", {
        method: "POST",
        body: {
          weeknum: aim.weeknum,
          year: aim.year,
          aims: draftContent,
        },
      });
      savedAim = result[0] ?? {
        ...aim,
        aims: draftContent,
      };
    } else {
      const result = await $fetch<WeeklyAim[]>("/api/weeklyaim", {
        method: "PATCH",
        body: {
          id: aim.id,
          aims: draftContent,
        },
      });
      savedAim = result[0] ?? {
        ...aim,
        aims: draftContent,
      };
    }

    upsertLocalWeeklyAim(savedAim);
    await refreshNuxtData(`weeklyaim-${aim.year}`);
    return savedAim;
  }

  async function saveYearlyAim(content: string): Promise<YearlyAim> {
    yearlySaving.value = true;
    yearlySaveError.value = "";
    const targetYear = year.value;

    try {
      const saved = await $fetch<YearlyAim>("/api/yearlyaim", {
        method: "POST",
        body: {
          year: targetYear,
          content,
        },
      });
      yearlyAimData.value = saved;
      await refreshNuxtData(`yearlyaim-${targetYear}`);
      return saved;
    } catch (err: any) {
      yearlySaveError.value =
        err?.data?.statusMessage || "Unable to save yearly aim.";
      throw err;
    } finally {
      yearlySaving.value = false;
    }
  }

  return {
    currentYear,
    currentWeek,
    selectedYearStr,
    year,
    yearlyAim,
    yearlyPending,
    yearlyError,
    yearlySaving,
    yearlySaveError,
    aimList,
    completedAimCount,
    weeklyPending,
    weeklyError,
    saveWeeklyAim,
    upsertLocalWeeklyAim,
    saveYearlyAim,
    refreshWeeklyAims,
    refreshYearlyAim,
  };
}
