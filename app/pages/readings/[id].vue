<script setup lang="ts">
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  FileText,
  Layers3,
  ZoomIn,
  ZoomOut,
} from "@lucide/vue";
import Notes from "~/components/reading/Notes.vue";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "~/components/ui/sheet";

definePageMeta({ middleware: "auth" });

const route = useRoute();
const bookId = computed(() => String(route.params.id));

const {
  book,
  pageCount,
  pdfCurrentPage,
  scale,
  MIN_SCALE,
  MAX_SCALE,
  loading,
  rendering,
  loadError,
  isWideScreen,
  currentPanel,
  currentTitle,
  setPageRef,
  loadPdf,
  goToPage,
  nextPage,
  prevPage,
  zoomIn,
  zoomOut,
  togglePanel,
} = usePdfReader(bookId);

onMounted(() => {
  void loadPdf();
});
</script>

<template>
  <div class="min-h-full">
    <!-- Toolbar -->
    <div class="sticky top-14 z-30 mb-4 flex flex-wrap items-center justify-between gap-3 border-b bg-background/95 py-2.5 backdrop-blur">
      <div class="flex min-w-0 items-center gap-3">
        <NuxtLink to="/readings" aria-label="Back to books">
          <Button variant="outline" size="icon-sm">
            <ArrowLeft class="size-4" />
          </Button>
        </NuxtLink>
        <div class="min-w-0">
          <h1 class="truncate text-sm font-semibold sm:text-base">
            {{ book?.title || "Reader" }}
          </h1>
          <p v-if="book?.status" class="text-xs text-muted-foreground">
            {{ book.status }}
            <span v-if="rendering" class="ml-1 text-primary">· Rendering…</span>
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <template v-if="!loading && !loadError && pageCount > 0">
          <!-- Page navigation -->
          <div class="flex items-center gap-1 rounded-lg border bg-card px-1.5 py-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              :disabled="pdfCurrentPage <= 1"
              @click="prevPage"
            >
              <ChevronLeft />
            </Button>
            <Input
              v-model.number="pdfCurrentPage"
              type="number"
              min="1"
              :max="pageCount"
              class="h-7 w-14 border-0 bg-transparent px-1 text-center text-xs shadow-none"
              @keydown.enter="goToPage()"
            />
            <span class="text-xs text-muted-foreground">/ {{ pageCount }}</span>
            <Button type="button" variant="ghost" size="xs" class="text-primary" @click="goToPage()">
              Go
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              :disabled="pdfCurrentPage >= pageCount"
              @click="nextPage"
            >
              <ChevronRight />
            </Button>
          </div>

          <!-- Zoom -->
          <div class="flex items-center gap-1 rounded-lg border bg-card px-1.5 py-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              :disabled="scale <= MIN_SCALE || rendering"
              @click="zoomOut"
            >
              <ZoomOut />
            </Button>
            <span class="min-w-11 text-center text-xs text-muted-foreground">
              {{ Math.round((scale / 1.5) * 100) }}%
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              :disabled="scale >= MAX_SCALE || rendering"
              @click="zoomIn"
            >
              <ZoomIn />
            </Button>
          </div>
        </template>

        <Button
          type="button"
          :variant="currentPanel === 'notes' ? 'default' : 'outline'"
          size="sm"
          @click="togglePanel('notes')"
        >
          <FileText class="size-4" />
          Notes
        </Button>

        <Button
          type="button"
          :variant="currentPanel === 'memorycard' ? 'default' : 'outline'"
          size="sm"
          @click="togglePanel('memorycard')"
        >
          <Layers3 class="size-4" />
          Cards
        </Button>
      </div>
    </div>

    <div v-if="loading" class="rounded-xl border bg-card py-20 text-center text-sm text-muted-foreground">
      Loading PDF…
    </div>

    <div
      v-else-if="loadError"
      role="alert"
      class="flex flex-col items-center gap-4 rounded-xl border border-destructive/40 bg-destructive/10 p-10 text-center"
    >
      <p class="text-sm text-destructive">{{ loadError }}</p>
      <div class="flex gap-2">
        <Button variant="outline" @click="loadPdf">Retry</Button>
        <NuxtLink to="/readings">
          <Button>Back to Books</Button>
        </NuxtLink>
      </div>
    </div>

    <div
      v-else
      :class="{
        'grid h-[calc(100dvh-9rem)] min-h-0 grid-cols-[minmax(0,1fr)_minmax(380px,460px)] gap-6 overflow-hidden':
          isWideScreen && currentPanel !== 'none',
      }"
    >
      <section class="flex h-full min-h-0 flex-col items-center gap-4 overflow-y-auto overscroll-contain pb-10">
        <div
          v-for="pageNumber in pageCount"
          :key="pageNumber"
          :ref="(element) => setPageRef(element as HTMLElement, pageNumber - 1)"
          class="rounded bg-white shadow-md"
        >
          <canvas />
        </div>
      </section>

      <aside
        v-if="isWideScreen && currentPanel !== 'none'"
        class="min-h-0 min-w-0 overflow-y-auto border-l pl-6"
      >
        <Notes v-if="currentPanel === 'notes'" :book-id="bookId" />
        <ReadingMemoryCardList v-else-if="currentPanel === 'memorycard'" />
      </aside>
    </div>

    <Sheet
      :open="currentPanel !== 'none' && !isWideScreen"
      @update:open="(open) => { if (!open) currentPanel = 'none'; }"
    >
      <SheetContent
        id="reader-panel"
        side="bottom"
        class="!left-1/2 !right-auto !h-[80dvh] !w-[94vw] !-translate-x-1/2 overflow-y-auto rounded-t-xl"
        :aria-describedby="undefined"
      >
        <SheetHeader class="mb-4">
          <SheetTitle class="text-primary">{{ currentTitle }}</SheetTitle>
        </SheetHeader>

        <Notes v-if="currentPanel === 'notes'" :book-id="bookId" />
        <ReadingMemoryCardList v-else-if="currentPanel === 'memorycard'" />
      </SheetContent>
    </Sheet>
  </div>
</template>
