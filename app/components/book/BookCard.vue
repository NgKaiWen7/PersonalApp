<script setup lang="ts">
import { Book } from "#shared/types/book";
definePageMeta({ middleware: "auth" });

const props = defineProps<{
    book: Book;
}>();
function formatDate(value: string | null) {
    if (!value) return null;

    return new Date(value).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}
</script>
<template>
    <div class="mb-4 flex items-center gap-3">
        <div class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#C5A24A]/10">
            <Layers class="size-5 text-[#C5A24A]" />
        </div>

        <div class="min-w-0 flex-1">
            <h2 class="truncate font-medium text-neutral-100">{{ book.title }}</h2>
            <p v-if="formatDate(book.created_at)" class="text-xs text-neutral-500">
                {{ formatDate(book.created_at) }}
            </p>
        </div>
        <span class="text-xs text-neutral-500">↗</span>
    </div>

    <div class="mb-3 flex flex-wrap gap-2 text-xs text-neutral-400">
        <span v-for="category in book.category" :key="category" class="rounded-full bg-white/[0.06] px-2 py-1">
            {{ category }}
        </span>
        <span class="rounded-full bg-[#C5A24A]/10 px-2 py-1 text-[#D8B65A]">
            {{ book.status }}
        </span>
    </div>

    <p v-if="book.description" class="break-words whitespace-pre-wrap text-sm leading-relaxed text-neutral-300">
        {{ book.description }}
    </p>
    <p v-if="book.last_read" class="mt-3 text-xs text-neutral-500">
        Last read {{ formatDate(book.last_read) }}
    </p>
    <p v-if="book.source" class="mt-3 text-xs text-neutral-500">Source attached</p>
    <p class="mt-4 break-all text-[11px] text-neutral-600">{{ book.id }}</p>
</template>