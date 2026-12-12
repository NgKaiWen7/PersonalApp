<script setup lang="ts">
import { Layers, Pencil, Search } from "@lucide/vue";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Book } from "~/shared/types/book";
import type { UpdateBookPayload, UploadBookPayload } from "~/composables/useReadings";

definePageMeta({ middleware: "auth" });

const {
  books,
  filteredBooks,
  search,
  statusFilter,
  pending,
  error,
  uploading,
  savingId,
  deletingId,
  actionError,
  uploadBook,
  updateBook,
  deleteBook,
} = useReadings();

const editingBook = ref<Book | null>(null);
const saved = ref(false);
let savedTimer: ReturnType<typeof setTimeout> | undefined;

function flashSaved() {
  saved.value = true;
  clearTimeout(savedTimer);
  savedTimer = setTimeout(() => {
    saved.value = false;
  }, 1200);
}

async function handleUpload(payload: UploadBookPayload, done: () => void) {
  try {
    await uploadBook(payload);
    done();
    flashSaved();
  } catch {
    // actionError shown in dialog
  }
}

async function handleSaveDetails(payload: UpdateBookPayload) {
  try {
    await updateBook(payload);
    editingBook.value = null;
    flashSaved();
  } catch {
    // actionError shown in dialog
  }
}

async function handleDeleteBook(id: string) {
  try {
    await deleteBook(id);
    editingBook.value = null;
  } catch {
    // actionError shown in dialog
  }
}
</script>

<template>
  <div class="mx-auto w-full max-w-7xl space-y-6">
    <Saved :show="saved" />

    <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-primary">Readings</h1>
        <p class="mt-0.5 text-sm text-muted-foreground">
          {{ filteredBooks.length }} of {{ books.length }} books
        </p>
      </div>

      <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div class="relative w-full sm:w-64">
          <Search class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input v-model="search" placeholder="Search books…" class="pl-9" />
        </div>

        <Select v-model="statusFilter">
          <SelectTrigger class="w-full sm:w-44">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="Want to Read">Want to Read</SelectItem>
            <SelectItem value="Reading">Reading</SelectItem>
            <SelectItem value="Finished">Finished</SelectItem>
          </SelectContent>
        </Select>

        <BookUploadBookDialog
          :uploading="uploading"
          :error-message="actionError"
          @upload="handleUpload"
        />
      </div>
    </div>

    <p v-if="actionError && !editingBook" class="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm text-destructive">
      {{ actionError }}
    </p>

    <p v-if="pending" class="text-sm text-muted-foreground">Loading books…</p>
    <p v-else-if="error" class="text-sm text-destructive">
      Failed to load books: {{ error.message }}
    </p>

    <div v-else-if="filteredBooks.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card
        v-for="book in filteredBooks"
        :key="book.id"
        class="justify-between gap-4 p-5 transition-colors hover:border-primary/50"
      >
        <NuxtLink :to="`/readings/${book.id}`" class="block flex-1">
          <BookCard :book="book" />
        </NuxtLink>

        <div class="flex items-center justify-between border-t pt-3">
          <span class="truncate font-mono text-[11px] text-muted-foreground/70">
            {{ book.id }}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            @click.stop="editingBook = book"
          >
            <Pencil class="size-3.5" />
            Edit
          </Button>
        </div>
      </Card>
    </div>

    <div
      v-else
      class="flex flex-col items-center justify-center rounded-xl border bg-card py-16 text-muted-foreground"
    >
      <Layers class="mb-3 size-8" />
      <p class="text-sm">No books found.</p>
    </div>

    <Dialog
      :open="Boolean(editingBook)"
      @update:open="(open) => { if (!open) editingBook = null; }"
    >
      <DialogContent class="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle class="text-primary">Edit Book Details</DialogTitle>
          <DialogDescription>
            Update metadata, attach or replace the PDF, or delete this book.
          </DialogDescription>
        </DialogHeader>

        <p v-if="actionError" class="text-sm text-destructive">
          {{ actionError }}
        </p>

        <BookMetadataEditor
          v-if="editingBook"
          :book="editingBook"
          :saving="savingId === editingBook.id"
          :deleting="deletingId === editingBook.id"
          @save="handleSaveDetails"
          @delete="handleDeleteBook"
        />
      </DialogContent>
    </Dialog>
  </div>
</template>
