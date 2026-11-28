<script setup lang="ts">
import { Layers, Search } from "@lucide/vue";
import { Input } from "@/components/ui/input";
import type { Book } from "#shared/types/book";

definePageMeta({ middleware: "auth" });

const { data: books, pending, error } = await useFetch<Book[]>("/api/readings", {
    default: () => [],
});
const search = ref("");

const filteredBooks = computed(() => {
    const query = search.value.trim().toLowerCase();
    if (!query) return books.value;

    return books.value.filter((book) =>
        [
            book.title,
            book.id,
            book.category.join(" "),
            book.status,
            book.description,
        ].some((value) => value.toLowerCase().includes(query)),
    );
});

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
    <div class="mx-auto w-full max-w-7xl space-y-6 text-white">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h1 class="text-2xl font-semibold">Books</h1>
                <p class="mt-1 text-sm text-neutral-400">{{ books.length }} books</p>
            </div>
            <Search class="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
            <Input v-model="search" placeholder="Search books..."
                class="border-white/10 bg-white/[0.04] pl-9 text-white placeholder:text-neutral-500" />
        </div>
    </div>

    <p v-if="pending" class="text-sm text-neutral-400">Loading books...</p>
    <p v-else-if="error" class="text-sm text-red-400">
        Failed to load books: {{ error.message }}
    </p>

    <div v-else-if="filteredBooks.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <NuxtLink v-for="book in filteredBooks" :key="book.id" :to="`/readings/${book.id}`"
            class="block rounded-xl border border-white/[0.08] bg-white/[0.025] p-5 transition-all hover:border-[#C5A24A]/40 hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A24A]">
            <BookBookCard :book="book"></BookBookCard>
            <BookMetadataEditor :book="book"></BookMetadataEditor>
        </NuxtLink>
    </div>

    <div v-else
        class="flex flex-col items-center justify-center rounded-xl border border-white/[0.08] py-16 text-neutral-500">
        <Layers class="mb-3 size-8" />
        <p class="text-sm">No books found.</p>
    </div>
</template>
