import getWeekNumber from "~/utils/getWeekNumber";
import type { WeeklyAim, YearlyAim } from "~/shared/types/aim";

export interface Quote {
  q: string;
  a: string;
}

export interface DailyTodoSummary {
  uuid: string;
  title: string;
  description: string;
  date?: string;
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function useHome() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentWeek = getWeekNumber(now);
  const todayStr = formatLocalDate(now);

  const {
    data: quote,
    pending: quotePending,
    refresh: refreshQuote,
  } = useFetch<Quote>("/api/quote", {
    default: () => ({
      q: "The secret of getting ahead is getting started.",
      a: "Mark Twain",
    }),
  });

  const {
    data: yearlyAim,
    pending: yearlyPending,
  } = useFetch<YearlyAim>("/api/yearlyaim", {
    query: { year: currentYear },
    default: () => ({ year: currentYear, content: "" }),
  });

  const {
    data: weeklyAims,
    pending: weeklyPending,
  } = useFetch<WeeklyAim[]>("/api/weeklyaim", {
    query: { year: currentYear },
    default: () => [],
  });

  const {
    data: todayTodos,
    pending: todoPending,
  } = useFetch<DailyTodoSummary[]>("/api/todo", {
    query: { date: todayStr },
    default: () => [],
  });

  const currentWeeklyAim = computed(
    () =>
      weeklyAims.value.find((aim) => aim.weeknum === currentWeek) ?? {
        weeknum: currentWeek,
        year: currentYear,
        aims: "",
      },
  );

  const todayTodo = computed(() => todayTodos.value[0] ?? null);

  return {
    currentYear,
    currentWeek,
    todayStr,
    quote,
    quotePending,
    refreshQuote,
    yearlyAim,
    yearlyPending,
    currentWeeklyAim,
    weeklyPending,
    todayTodo,
    todoPending,
  };
}
