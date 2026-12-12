<script setup lang="ts">
import { CheckSquare, Eye, Save, SquarePen } from "@lucide/vue";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const props = defineProps<{
  uuid: string;
  dateLabel: string;
  title: string;
  description: string;
  loading?: boolean;
  saving?: boolean;
  saved?: boolean;
  errorMessage?: string;
}>();

const emit = defineEmits<{
  save: [payload: { uuid: string; title: string; description: string }];
}>();

const localTitle = ref(props.title);
const localDescription = ref(props.description);
const checklistPreview = ref(false);

watch(
  () => [props.uuid, props.title, props.description] as const,
  ([, nextTitle, nextDesc]) => {
    localTitle.value = nextTitle;
    localDescription.value = nextDesc;
  },
);

const isDirty = computed(
  () => localTitle.value !== props.title || localDescription.value !== props.description,
);

function handleSave() {
  emit("save", {
    uuid: props.uuid,
    title: localTitle.value,
    description: localDescription.value,
  });
}

function insertTaskItem() {
  const prefix = localDescription.value && !localDescription.value.endsWith("\n") ? "\n" : "";
  localDescription.value = `${localDescription.value}${prefix}- [ ] `;
  checklistPreview.value = false;
}

const parsedLines = computed(() =>
  (localDescription.value || "").split("\n").map((raw, index) => {
    const match = /^(\s*[-*]\s*\[)([ xX])(\]\s*)(.*)$/.exec(raw);
    return match
      ? { index, raw, isTask: true, checked: match[2]!.toLowerCase() === "x", text: match[4] ?? "" }
      : { index, raw, isTask: false, checked: false, text: raw };
  }),
);

const taskStats = computed(() => {
  const tasks = parsedLines.value.filter((l) => l.isTask);
  return { total: tasks.length, done: tasks.filter((l) => l.checked).length };
});

function toggleTaskLine(lineIndex: number) {
  const lines = (localDescription.value || "").split("\n");
  if (lines[lineIndex] === undefined) return;
  lines[lineIndex] = lines[lineIndex]!.replace(
    /^(\s*[-*]\s*\[)([ xX])(\]\s*)/,
    (_, p1, state, p3) => `${p1}${state.toLowerCase() === "x" ? " " : "x"}${p3}`,
  );
  localDescription.value = lines.join("\n");
}
</script>

<template>
  <div class="flex h-full flex-col" @keydown.meta.s.prevent="handleSave" @keydown.ctrl.s.prevent="handleSave">
    <Saved :show="Boolean(saved)" />

    <div class="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-2 text-xs text-muted-foreground">
      <div class="flex items-center gap-3">
        <span class="font-medium text-foreground">{{ dateLabel }}</span>
        <span v-if="taskStats.total > 0" class="rounded bg-accent px-2 py-0.5 text-primary">
          {{ taskStats.done }}/{{ taskStats.total }} done
        </span>
        <span v-if="isDirty && !saving" class="text-primary">Unsaved changes</span>
        <span v-if="errorMessage" class="text-destructive">{{ errorMessage }}</span>
      </div>

      <div class="flex items-center gap-1.5">
        <Button type="button" variant="ghost" size="xs" @click="insertTaskItem">
          <CheckSquare class="size-3.5 text-primary" />
          + Task
        </Button>

        <Button
          v-if="taskStats.total > 0"
          type="button"
          variant="ghost"
          size="xs"
          @click="checklistPreview = !checklistPreview"
        >
          <SquarePen v-if="checklistPreview" class="size-3.5" />
          <Eye v-else class="size-3.5" />
          {{ checklistPreview ? "Edit" : "Checklist" }}
        </Button>

        <Button
          type="button"
          size="xs"
          :disabled="saving || !isDirty"
          @click="handleSave"
        >
          <Save class="size-3.5" />
          {{ saving ? "Saving…" : "Save" }}
        </Button>
      </div>
    </div>

    <p v-if="loading" class="p-6 text-sm text-muted-foreground">Loading daily plan…</p>

    <template v-else>
      <Input
        v-model="localTitle"
        class="h-auto rounded-none border-0 bg-transparent px-5 py-4 text-2xl font-bold shadow-none focus-visible:ring-0 sm:text-4xl"
        placeholder="Daily Aim Title"
      />

      <div v-if="checklistPreview" class="min-h-[55vh] flex-1 space-y-1.5 overflow-y-auto px-5 py-3">
        <template v-for="line in parsedLines" :key="line.index">
          <label
            v-if="line.isTask"
            class="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/60"
          >
            <input
              type="checkbox"
              :checked="line.checked"
              class="mt-1 size-4 accent-primary"
              @change="toggleTaskLine(line.index)"
            />
            <span :class="line.checked && 'text-muted-foreground line-through'">
              {{ line.text || "Untitled task" }}
            </span>
          </label>
          <p v-else-if="line.raw.trim()" class="px-2 text-sm text-muted-foreground">
            {{ line.raw }}
          </p>
        </template>
      </div>

      <Textarea
        v-else
        v-model="localDescription"
        class="min-h-[55vh] flex-1 resize-none rounded-none border-0 bg-transparent px-5 py-3 text-base leading-8 shadow-none focus-visible:ring-0 sm:text-lg"
        placeholder="Write your daily aims and tasks (use '- [ ] task' for checkboxes)…"
      />
    </template>
  </div>
</template>
