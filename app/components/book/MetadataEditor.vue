<script setup lang="ts">
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Book, BookStatus } from "~/shared/types/book";
import { BookCategories } from "~/composables/BookCategories";

type EditableBook = Pick<
  Book,
  "id" | "title" | "category" | "status" | "last_read" | "description" | "source"
>;

const props = defineProps<{
  book: EditableBook;
  saving?: boolean;
  deleting?: boolean;
  notesCount?: number;
  memoryCardCount?: number;
}>();

const emit = defineEmits<{
  save: [
    payload: {
      id: string;
      title: string;
      category: string[];
      status: BookStatus;
      last_read: string | null;
      description: string;
      file: File | null;
    },
  ];
  delete: [id: string];
}>();

const presetCategories = BookCategories();

const title = ref(props.book.title);
const status = ref<BookStatus>(props.book.status || "Want to Read");
const lastRead = ref(props.book.last_read ? props.book.last_read.slice(0, 10) : "");
const description = ref(props.book.description ?? "");
const selectedCategories = ref<string[]>([...(props.book.category ?? [])]);
const customCategoryInput = ref("");
const replacementFile = ref<File | null>(null);

watch(
  () => props.book,
  (book) => {
    title.value = book.title;
    status.value = book.status || "Want to Read";
    lastRead.value = book.last_read ? book.last_read.slice(0, 10) : "";
    description.value = book.description ?? "";
    selectedCategories.value = [...(book.category ?? [])];
    replacementFile.value = null;
  },
  { deep: true },
);

function addPresetCategory(cat: string) {
  if (cat && !selectedCategories.value.includes(cat)) {
    selectedCategories.value.push(cat);
  }
}

function addCustomCategory() {
  const parts = customCategoryInput.value
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);
  for (const part of parts) {
    if (!selectedCategories.value.includes(part)) {
      selectedCategories.value.push(part);
    }
  }
  customCategoryInput.value = "";
}

function removeCategory(cat: string) {
  selectedCategories.value = selectedCategories.value.filter((item) => item !== cat);
}

function onFileChange(event: Event) {
  replacementFile.value = (event.target as HTMLInputElement).files?.[0] ?? null;
}

function submit() {
  if (customCategoryInput.value.trim()) addCustomCategory();
  emit("save", {
    id: props.book.id,
    title: title.value.trim(),
    category: selectedCategories.value,
    status: status.value,
    last_read: lastRead.value || null,
    description: description.value,
    file: replacementFile.value,
  });
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="submit">
    <div v-if="notesCount !== undefined || memoryCardCount !== undefined" class="flex flex-wrap gap-2">
      <Badge v-if="notesCount !== undefined" variant="secondary">
        {{ notesCount }} notes
      </Badge>
      <Badge v-if="memoryCardCount !== undefined" variant="secondary">
        {{ memoryCardCount }} cards
      </Badge>
    </div>

    <label class="grid gap-1.5 text-sm font-medium">
      Title
      <Input v-model="title" required />
    </label>

    <div class="grid gap-4 sm:grid-cols-2">
      <div class="grid gap-1.5 text-sm font-medium">
        <span>Status</span>
        <Select v-model="status">
          <SelectTrigger class="w-full">
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Want to Read">Want to Read</SelectItem>
            <SelectItem value="Reading">Reading</SelectItem>
            <SelectItem value="Finished">Finished</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <label class="grid gap-1.5 text-sm font-medium">
        Last read
        <Input v-model="lastRead" type="date" />
      </label>
    </div>

    <div class="grid gap-2 text-sm font-medium">
      <span>Categories</span>
      <div v-if="selectedCategories.length" class="flex flex-wrap gap-1.5">
        <span
          v-for="cat in selectedCategories"
          :key="cat"
          class="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-0.5 text-xs text-primary"
        >
          {{ cat }}
          <button
            type="button"
            class="text-muted-foreground hover:text-foreground"
            @click="removeCategory(cat)"
          >
            ×
          </button>
        </span>
      </div>

      <div class="grid gap-2 sm:grid-cols-2">
        <Select @update:model-value="(val) => addPresetCategory(String(val))">
          <SelectTrigger class="w-full">
            <SelectValue placeholder="Add preset category…" />
          </SelectTrigger>
          <SelectContent class="max-h-60">
            <SelectItem v-for="cat in presetCategories" :key="cat" :value="cat">
              {{ cat }}
            </SelectItem>
          </SelectContent>
        </Select>

        <div class="flex gap-2">
          <Input
            v-model="customCategoryInput"
            placeholder="Custom category…"
            @keydown.enter.prevent="addCustomCategory"
          />
          <Button type="button" variant="outline" @click="addCustomCategory">
            Add
          </Button>
        </div>
      </div>
    </div>

    <label class="grid gap-1.5 text-sm font-medium">
      {{ book.source ? "Replace PDF file (optional)" : "Attach PDF file" }}
      <Input type="file" accept="application/pdf,.pdf" @change="onFileChange" />
    </label>

    <label class="grid gap-1.5 text-sm font-medium">
      Description
      <Textarea v-model="description" rows="4" placeholder="What is this book about?" />
    </label>

    <div class="flex items-center justify-between border-t pt-4">
      <Button
        type="button"
        variant="ghost"
        :disabled="deleting || saving"
        class="text-destructive hover:bg-destructive/15 hover:text-destructive"
        @click="emit('delete', book.id)"
      >
        {{ deleting ? "Deleting…" : "Delete book" }}
      </Button>

      <Button type="submit" :disabled="saving || deleting || !title.trim()">
        {{ saving ? "Saving…" : "Save details" }}
      </Button>
    </div>
  </form>
</template>
