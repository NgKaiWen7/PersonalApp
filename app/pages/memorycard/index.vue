<script setup lang="ts">
import { Layers, Search } from "@lucide/vue";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

definePageMeta({ middleware: "auth" });

const { cardDecks, filteredDecks, search, pending, error } = useMemoryCardDecks();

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
  <div class="mx-auto w-full max-w-7xl space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-primary">Card Decks</h1>
        <p class="mt-0.5 text-sm text-muted-foreground">
          {{ cardDecks.length }} learning collections
        </p>
      </div>

      <div class="relative w-full sm:max-w-xs">
        <Search class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input v-model="search" placeholder="Search card decks…" class="pl-9" />
      </div>
    </div>

    <p v-if="pending" class="text-sm text-muted-foreground">Loading card decks…</p>
    <p v-else-if="error" class="text-sm text-destructive">
      Failed to load card decks: {{ error.message }}
    </p>

    <div v-else-if="filteredDecks.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <NuxtLink
        v-for="deck in filteredDecks"
        :key="deck.id"
        :to="`/memorycard/${deck.id}`"
        class="block"
      >
        <Card class="h-full gap-3 p-5 transition-colors hover:border-primary/50">
          <div class="flex items-center gap-3">
            <div class="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-primary">
              <Layers class="size-4" />
            </div>

            <div class="min-w-0 flex-1">
              <h2 class="truncate font-medium">
                {{ deck.title || "Untitled deck" }}
              </h2>
              <p v-if="formatDate(deck.created_at)" class="text-xs text-muted-foreground">
                {{ formatDate(deck.created_at) }}
              </p>
            </div>
            <span class="text-xs text-muted-foreground">↗</span>
          </div>

          <p v-if="deck.source_id" class="text-xs text-muted-foreground">
            Source: {{ deck.source_id }}
          </p>
          <p v-if="deck.system_prompt" class="whitespace-pre-wrap text-sm text-muted-foreground">
            {{ deck.system_prompt }}
          </p>
          <p class="mt-auto truncate font-mono text-[11px] text-muted-foreground/70">
            {{ deck.id }}
          </p>
        </Card>
      </NuxtLink>
    </div>

    <div
      v-else
      class="flex flex-col items-center justify-center rounded-xl border bg-card py-16 text-muted-foreground"
    >
      <Layers class="mb-3 size-8" />
      <p class="text-sm">No card decks found.</p>
    </div>
  </div>
</template>
