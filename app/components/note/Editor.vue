<script setup lang="ts">
import { Save, Trash2, View, SquarePenIcon } from "@lucide/vue";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { marked } from "marked";
import DOMPurify from "isomorphic-dompurify";

const props = defineProps<{
  noteId: string;
}>();

const emit = defineEmits<{
  deleteNote: [];
  saved: [];
}>();

const {
  title,
  content,
  pending,
  error,
  saving,
  saved,
  deleting,
  uploadingImage,
  saveError,
  saveNote,
  deleteNote,
  uploadNoteImage,
} = useNoteDetail(() => props.noteId);

const isMarkdown = ref(false);
const cursorPosition = ref(0);
let saveTimer: ReturnType<typeof setTimeout> | undefined;

watch(
  [pending, content],
  ([isPending, val], [wasPending]) => {
    if (wasPending && !isPending) {
      isMarkdown.value = Boolean(val.trim());
    }
  },
  { once: true },
);

function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    await saveNote();
    emit("saved");
  }, 800);
}

async function handleManualSave() {
  clearTimeout(saveTimer);
  await saveNote();
  emit("saved");
}

async function handleDelete() {
  clearTimeout(saveTimer);
  try {
    await deleteNote();
    emit("deleteNote");
  } catch {
    // saveError shown below
  }
}

const renderedHtml = computed(() => {
  const headerHtml = marked.parse(`# ${title.value || "Untitled"}`) as string;
  const contentHtml = marked.parse(content.value || "") as string;
  return DOMPurify.sanitize(`${headerHtml}\n${contentHtml}`);
});

function updateCursorPosition(event: Event) {
  cursorPosition.value = (event.target as HTMLTextAreaElement).selectionStart ?? 0;
}

async function handlePaste(event: ClipboardEvent) {
  const items = event.clipboardData?.items;
  if (!items) return;

  for (const item of items) {
    if (!item.type.startsWith("image/")) continue;
    event.preventDefault();
    const file = item.getAsFile();
    if (file) {
      const imageUuid = await uploadNoteImage(file);
      const pos = cursorPosition.value;
      const markdown = `\n![](/api/image/${imageUuid})\n`;
      content.value = `${content.value.slice(0, pos)}${markdown}${content.value.slice(pos)}`;
      await handleManualSave();
    }
    return;
  }
}

onUnmounted(() => clearTimeout(saveTimer));
</script>

<template>
  <div class="space-y-3">
    <Saved :show="saved" />

    <p v-if="pending" class="py-8 text-sm text-muted-foreground">Loading note…</p>

    <p v-else-if="error" class="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
      Unable to load note: {{ error.message }}
    </p>

    <template v-else>
      <div class="flex items-center gap-2">
        <Input
          v-model="title"
          type="text"
          class="h-10 text-lg font-bold"
          placeholder="Note title"
          @input="scheduleSave"
        />

        <span v-if="saving || uploadingImage" class="shrink-0 text-xs text-primary">
          {{ uploadingImage ? "Uploading…" : "Saving…" }}
        </span>

        <Button
          variant="outline"
          size="icon"
          :aria-label="isMarkdown ? 'Edit note' : 'Preview markdown'"
          :title="isMarkdown ? 'Edit note' : 'Preview markdown'"
          @click="isMarkdown = !isMarkdown"
        >
          <SquarePenIcon v-if="isMarkdown" />
          <View v-else />
        </Button>

        <Button
          size="icon"
          aria-label="Save note"
          title="Save note"
          :disabled="saving"
          @click="handleManualSave"
        >
          <Save />
        </Button>

        <Button
          variant="outline"
          size="icon"
          aria-label="Delete note"
          title="Delete note"
          :disabled="deleting"
          class="border-destructive/40 text-destructive hover:bg-destructive/15 hover:text-destructive"
          @click="handleDelete"
        >
          <Trash2 />
        </Button>
      </div>

      <p v-if="saveError" class="text-sm text-destructive">{{ saveError }}</p>

      <div
        v-if="isMarkdown"
        class="markdown-body min-h-[45vh] rounded-lg border bg-card p-5"
        v-html="renderedHtml"
      />
      <Textarea
        v-else
        v-model="content"
        class="min-h-[60vh] resize-none bg-card p-4 text-sm leading-relaxed"
        placeholder="Start writing (Markdown & image paste supported)…"
        @input="scheduleSave"
        @click="updateCursorPosition"
        @select="updateCursorPosition"
        @keyup="updateCursorPosition"
        @paste="handlePaste"
      />
    </template>
  </div>
</template>
