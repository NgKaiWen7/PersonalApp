<script setup lang="ts">
import { BookOpen, CalendarDays, FileText, Layers3, RefreshCw, Target } from "@lucide/vue";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

definePageMeta({ middleware: "auth" });

const {
  currentYear,
  currentWeek,
  quote,
  quotePending,
  refreshQuote,
  yearlyAim,
  yearlyPending,
  currentWeeklyAim,
  weeklyPending,
  todayTodo,
  todoPending,
} = useHome();
</script>

<template>
  <div class="mx-auto flex max-w-6xl flex-col gap-8 py-4">
    <!-- Daily Quote -->
    <Card class="p-8 text-center sm:p-10">
      <div class="flex items-center justify-center gap-2">
        <span class="text-xs font-semibold uppercase tracking-widest text-primary">
          Daily Quote
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          :disabled="quotePending"
          aria-label="Refresh quote"
          class="text-muted-foreground hover:text-primary"
          @click="() => refreshQuote()"
        >
          <RefreshCw class="size-3.5" :class="{ 'animate-spin': quotePending }" />
        </Button>
      </div>

      <blockquote class="mx-auto max-w-2xl text-xl font-semibold leading-relaxed sm:text-2xl">
        “{{ quote.q }}”
      </blockquote>

      <p class="text-sm text-muted-foreground">— {{ quote.a }}</p>
    </Card>

    <!-- Current Focus -->
    <section class="space-y-3">
      <h2 class="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Current Focus
      </h2>

      <div class="grid gap-4 md:grid-cols-3">
        <NuxtLink
          to="/aims"
          class="group flex flex-col justify-between rounded-xl border bg-card p-5 transition-colors hover:border-primary/60"
        >
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="rounded bg-accent px-2.5 py-1 text-xs font-semibold text-primary">
                {{ currentYear }} Aim
              </span>
              <Target class="size-4 text-muted-foreground group-hover:text-primary" />
            </div>
            <p v-if="yearlyPending" class="text-sm text-muted-foreground">Loading…</p>
            <p
              v-else
              class="line-clamp-3 whitespace-pre-wrap text-sm leading-relaxed"
              :class="!yearlyAim.content && 'italic text-muted-foreground'"
            >
              {{ yearlyAim.content || "No yearly aim set yet." }}
            </p>
          </div>
          <span class="mt-4 text-xs text-muted-foreground group-hover:text-primary">
            Plan year →
          </span>
        </NuxtLink>

        <NuxtLink
          to="/aims"
          class="group flex flex-col justify-between rounded-xl border bg-card p-5 transition-colors hover:border-primary/60"
        >
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="rounded bg-crimson/15 px-2.5 py-1 text-xs font-semibold text-crimson">
                Week {{ currentWeek }}
              </span>
              <Target class="size-4 text-muted-foreground group-hover:text-primary" />
            </div>
            <p v-if="weeklyPending" class="text-sm text-muted-foreground">Loading…</p>
            <p
              v-else
              class="line-clamp-3 whitespace-pre-wrap text-sm leading-relaxed"
              :class="!currentWeeklyAim.aims && 'italic text-muted-foreground'"
            >
              {{ currentWeeklyAim.aims || "No aim set for this week." }}
            </p>
          </div>
          <span class="mt-4 text-xs text-muted-foreground group-hover:text-primary">
            Review week →
          </span>
        </NuxtLink>

        <NuxtLink
          to="/todo"
          class="group flex flex-col justify-between rounded-xl border bg-card p-5 transition-colors hover:border-primary/60"
        >
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="rounded bg-accent px-2.5 py-1 text-xs font-semibold text-primary">
                Today
              </span>
              <CalendarDays class="size-4 text-muted-foreground group-hover:text-primary" />
            </div>
            <p v-if="todoPending" class="text-sm text-muted-foreground">Loading…</p>
            <div v-else-if="todayTodo && (todayTodo.title || todayTodo.description)" class="space-y-1">
              <p v-if="todayTodo.title" class="truncate text-sm font-semibold">
                {{ todayTodo.title }}
              </p>
              <p v-if="todayTodo.description" class="line-clamp-2 whitespace-pre-wrap text-xs text-muted-foreground">
                {{ todayTodo.description }}
              </p>
            </div>
            <p v-else class="text-sm italic text-muted-foreground">
              Nothing planned for today yet.
            </p>
          </div>
          <span class="mt-4 text-xs text-muted-foreground group-hover:text-primary">
            Open daily plan →
          </span>
        </NuxtLink>
      </div>
    </section>

    <!-- Quick Links -->
    <section class="grid gap-3 sm:grid-cols-3">
      <NuxtLink
        to="/readings"
        class="flex items-center gap-3 rounded-xl border bg-card p-4 text-sm font-medium transition-colors hover:border-primary/60"
      >
        <BookOpen class="size-4 text-primary" />
        <span>Readings Library</span>
      </NuxtLink>
      <NuxtLink
        to="/notes"
        class="flex items-center gap-3 rounded-xl border bg-card p-4 text-sm font-medium transition-colors hover:border-primary/60"
      >
        <FileText class="size-4 text-primary" />
        <span>Notes</span>
      </NuxtLink>
      <NuxtLink
        to="/memorycard"
        class="flex items-center gap-3 rounded-xl border bg-card p-4 text-sm font-medium transition-colors hover:border-primary/60"
      >
        <Layers3 class="size-4 text-primary" />
        <span>Memory Cards</span>
      </NuxtLink>
    </section>
  </div>
</template>
