<script setup lang="ts">
import { useMemoryCards } from "~/composables/useMemoryCards";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationFirst,
  PaginationLast,
  PaginationNext,
  PaginationPrevious,
  PaginationItem,
} from "@/components/ui/pagination";
import { Input } from "@/components/ui/input";

const route = useRoute();
const bookId = computed(() => String(route.params.id));

const page = ref(1);
const limit = 10;
const search = ref("");

const { memoryCards, total, totalPages, pending, error } = useMemoryCards({
  page,
  limit,
  search,
  bookId,
});

watch(search, () => {
  page.value = 1;
});
</script>

<template>
  <div class="flex flex-col gap-4">
    <Input v-model="search" placeholder="Search memory cards…" />

    <p v-if="pending" class="text-sm text-muted-foreground">Loading memory cards…</p>
    <p v-else-if="error" class="text-sm text-destructive">Failed to load memory cards.</p>
    <p v-else-if="memoryCards.length === 0" class="py-8 text-center text-sm text-muted-foreground">
      No memory cards found for this book.
    </p>

    <div v-else class="space-y-3">
      <MemorycardsMemoryCard
        v-for="memoryCard in memoryCards"
        :key="memoryCard.uuid"
        :title="null"
        :content="memoryCard.content"
        :image-path="`/api/memorycards/${memoryCard.uuid}/raptor_image`"
      />
    </div>

    <Pagination
      v-if="totalPages > 1"
      v-model:page="page"
      :total="total"
      :items-per-page="limit"
      :sibling-count="1"
      show-edges
    >
      <PaginationContent v-slot="{ items }" class="gap-1">
        <PaginationFirst />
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
        <PaginationLast />
      </PaginationContent>
    </Pagination>
  </div>
</template>
