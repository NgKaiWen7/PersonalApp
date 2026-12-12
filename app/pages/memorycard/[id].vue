<script setup lang="ts">
import { ArrowLeft, Layers } from "@lucide/vue";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

definePageMeta({ middleware: "auth" });

const route = useRoute();
const id = computed(() => String(route.params.id));

const { page, limit, search, cards, pagination, pending, error } =
  useMemoryCardDeckDetail(id);
</script>

<template>
  <div class="mx-auto max-w-7xl space-y-6">
    <div class="flex items-center gap-3">
      <NuxtLink to="/memorycard" aria-label="Back to card decks">
        <Button variant="outline" size="icon-sm">
          <ArrowLeft class="size-4" />
        </Button>
      </NuxtLink>
      <Input v-model="search" type="text" placeholder="Search cards…" class="max-w-md" />
    </div>

    <p v-if="pending" class="text-sm text-muted-foreground">Loading cards…</p>
    <p v-else-if="error" class="text-sm text-destructive">
      Failed to load cards: {{ error.message }}
    </p>

    <div
      v-else-if="cards.length"
      class="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4"
    >
      <MemorycardsMemoryCard
        v-for="card in cards"
        :key="card.uuid"
        :title="card.title"
        :content="card.content"
        :image-path="`/api/memorycards/${card.uuid}/image`"
      />
    </div>

    <div
      v-else
      class="flex flex-col items-center justify-center rounded-xl border bg-card py-16 text-muted-foreground"
    >
      <Layers class="mb-3 size-8" />
      <p class="text-sm">No memory cards found.</p>
    </div>

    <div
      v-if="!pending && pagination.totalPages > 1"
      class="flex flex-col items-center gap-3 border-t pt-6"
    >
      <Pagination
        v-model:page="page"
        :total="pagination.total"
        :items-per-page="limit"
        :sibling-count="1"
        show-edges
      >
        <PaginationContent v-slot="{ items }">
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

      <p class="text-xs text-muted-foreground">
        Showing {{ (page - 1) * limit + 1 }}–{{ Math.min(page * limit, pagination.total) }}
        of {{ pagination.total }} cards
      </p>
    </div>
  </div>
</template>
