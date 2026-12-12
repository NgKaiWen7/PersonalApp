<script setup lang="ts">
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "~/components/ui/pagination";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";

const props = defineProps<{
  bookId?: string;
}>();

const page = ref(1);
const limit = ref(20);
const search = ref("");

watch(search, () => {
  page.value = 1;
});

const query = computed(() => ({
  page: page.value,
  limit: limit.value,
  search: search.value,
  bookId: props.bookId,
}));

const {
  notes,
  total,
  totalPages,
  pending,
  error,
  creating,
  actionError,
  createNote,
  refresh,
} = useNotes(query);

const selectedNoteId = ref<string | null>(null);

function openNote(id: string) {
  if (!props.bookId) {
    navigateTo(`/notes/${id}`);
    return;
  }
  selectedNoteId.value = selectedNoteId.value === id ? null : id;
}

async function handleNewDraft() {
  const note = await createNote(props.bookId);
  if (!props.bookId) {
    await navigateTo(`/notes/${note.id}`);
  } else {
    selectedNoteId.value = note.id;
  }
}

async function handleDeleted(id: string) {
  if (selectedNoteId.value === id) selectedNoteId.value = null;
  await refresh();
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-col gap-2.5 sm:flex-row">
      <Input v-model="search" placeholder="Search notes…" class="sm:flex-1" />
      <Button :disabled="creating" @click="handleNewDraft">
        {{ creating ? "Creating…" : "+ New Draft" }}
      </Button>
    </div>

    <p v-if="actionError" class="text-sm text-destructive">{{ actionError }}</p>

    <p v-if="pending" class="text-sm text-muted-foreground">Loading notes…</p>
    <p v-else-if="error" class="text-sm text-destructive">
      Unable to load notes: {{ error.message }}
    </p>
    <p v-else-if="notes.length === 0" class="py-8 text-center text-sm text-muted-foreground">
      No notes found.
    </p>

    <div v-else class="space-y-2.5">
      <div v-for="note in notes" :key="note.id">
        <NoteCard
          v-if="note.id !== selectedNoteId"
          :title="note.title || 'Untitled Note'"
          @click="openNote(note.id)"
        />
        <div v-else class="rounded-xl border border-primary/40 bg-card p-3">
          <div class="mb-2 flex justify-end">
            <Button type="button" variant="ghost" size="xs" @click="selectedNoteId = null">
              Collapse
            </Button>
          </div>
          <NoteEditor
            :note-id="note.id"
            @delete-note="handleDeleted(note.id)"
            @saved="refresh"
          />
        </div>
      </div>
    </div>

    <div
      v-if="totalPages > 1"
      class="flex flex-col items-center justify-between gap-3 border-t pt-4 sm:flex-row"
    >
      <p class="text-xs text-muted-foreground">
        {{ total }} notes · Page {{ page }} / {{ totalPages }}
      </p>

      <Pagination
        :items-per-page="limit"
        :total="total"
        :sibling-count="1"
        :default-page="1"
        :page="page"
        @update:page="(p) => (page = p)"
      >
        <PaginationContent v-slot="{ items }" class="gap-1">
          <PaginationPrevious />

          <template v-for="(item, index) in items" :key="index">
            <PaginationItem
              v-if="item.type === 'page'"
              :value="item.value"
              :is-active="item.value === page"
            >
              {{ item.value }}
            </PaginationItem>
            <PaginationEllipsis v-else :index="index" />
          </template>

          <PaginationNext />
        </PaginationContent>
      </Pagination>
    </div>
  </div>
</template>
