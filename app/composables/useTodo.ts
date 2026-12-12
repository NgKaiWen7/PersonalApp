import getWeekNumber from "~/utils/getWeekNumber";
import { getIsoWeekYear } from "~/composables/useAims";
import type { YearlyAim } from "~/shared/types/aim";

export interface TodoItem {
  uuid: string;
  title: string;
  description: string;
  date?: string;
}

export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return null;
  const parsed = new Date(y, m - 1, d);
  parsed.setHours(0, 0, 0, 0);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function useTodo() {
  const route = useRoute();
  const router = useRouter();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const initialQueryDate = Array.isArray(route.query.date)
    ? route.query.date[0]
    : route.query.date;
  const initialDate =
    (typeof initialQueryDate === "string" && parseLocalDate(initialQueryDate)) ||
    new Date(today);

  const selectedDate = ref<Date>(initialDate);
  const formattedDate = computed(() => formatLocalDate(selectedDate.value));

  const selectedWeek = computed(() => getWeekNumber(selectedDate.value));
  const selectedIsoYear = computed(() => getIsoWeekYear(selectedDate.value));

  const {
    data: todos,
    pending,
    error,
    refresh,
  } = useFetch<TodoItem[]>("/api/todo", {
    key: () => `todo-${formattedDate.value}`,
    query: {
      date: formattedDate,
    },
    default: () => [],
  });

  const { data: yearlyAim } = useFetch<YearlyAim>("/api/yearlyaim", {
    key: () => `yearlyaim-${selectedIsoYear.value}`,
    query: {
      year: selectedIsoYear,
    },
    default: () => ({
      year: selectedIsoYear.value,
      content: "",
    }),
  });

  const currentTodo = computed<TodoItem>(() => {
    return (
      todos.value?.[0] ?? {
        uuid: "",
        title: "",
        description: "",
        date: formattedDate.value,
      }
    );
  });

  const saving = ref(false);
  const saved = ref(false);
  const saveError = ref("");
  let savedResetTimer: ReturnType<typeof setTimeout> | undefined;

  function selectDate(date: Date) {
    const normalized = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    selectedDate.value = normalized;
    const nextStr = formatLocalDate(normalized);
    const todayStr = formatLocalDate(today);
    router.replace({
      query: {
        ...route.query,
        date: nextStr === todayStr ? undefined : nextStr,
      },
    });
  }

  async function saveTodo(uuid: string, title: string, description: string) {
    saving.value = true;
    saveError.value = "";
    const targetDate = formattedDate.value;

    try {
      let updated: TodoItem;
      if (uuid) {
        updated = await $fetch<TodoItem>(`/api/todo/${uuid}`, {
          method: "PATCH",
          body: { title, description },
        });
      } else {
        updated = await $fetch<TodoItem>("/api/todo", {
          method: "POST",
          body: { date: targetDate, title, description },
        });
      }

      if (formattedDate.value === targetDate) {
        todos.value = [updated];
      }

      saved.value = true;
      clearTimeout(savedResetTimer);
      savedResetTimer = setTimeout(() => {
        saved.value = false;
      }, 1200);

      return updated;
    } catch (err: any) {
      saveError.value = err?.data?.statusMessage || "Failed to save daily aim.";
      throw err;
    } finally {
      saving.value = false;
    }
  }

  return {
    today,
    selectedDate,
    formattedDate,
    selectedWeek,
    selectedIsoYear,
    yearlyAim,
    currentTodo,
    pending,
    error,
    saving,
    saved,
    saveError,
    selectDate,
    saveTodo,
    refresh,
  };
}
