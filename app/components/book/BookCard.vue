<script setup lang="ts">
import { Layers, FileText } from "@lucide/vue";
import type { Book } from "~/shared/types/book";

defineProps<{
  book: Book;
}>();

function formatDate(value: string | null) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center gap-3">
      <div class="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-primary">
        <Layers class="size-4" />
      </div>

      <div class="min-w-0 flex-1">
        <h2 class="line-clamp-2 font-semibold leading-snug text-foreground">
          {{ book.title || "Untitled Book" }}
        </h2>
        <p v-if="formatDate(book.created_at)" class="mt-0.5 text-xs text-muted-foreground">
          Added {{ formatDate(book.created_at) }}
        </p>
      </div>
      <span class="text-xs text-muted-foreground">↗</span>
    </div>

    <div class="flex flex-wrap gap-1.5 text-xs">
      <span
        v-for="category in book.category"
        :key="category"
        class="rounded-full bg-secondary px-2.5 py-0.5 text-secondary-foreground"
      >
        {{ category }}
      </span>
      <span class="rounded-full bg-accent px-2.5 py-0.5 font-medium text-primary">
        {{ book.status }}
      </span>
      <span
        class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5"
        :class="book.source ? 'bg-secondary text-muted-foreground' : 'bg-crimson/15 text-crimson'"
      >
        <FileText class="size-3" />
        {{ book.source ? "PDF" : "No PDF" }}
      </span>
    </div>

    <p v-if="book.description" class="line-clamp-3 whitespace-pre-wrap text-sm text-muted-foreground">
      {{ book.description }}
    </p>

    <p v-if="book.last_read" class="text-xs text-muted-foreground">
      Last read {{ formatDate(book.last_read) }}
    </p>
  </div>
</template>
