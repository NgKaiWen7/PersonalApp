import { nextTick, shallowRef, type MaybeRefOrGetter } from "vue";
import { useWindowSize } from "@vueuse/core";
import type { Book } from "~/shared/types/book";

export type ReaderPanel = "none" | "notes" | "memorycard";

const READER_HORIZONTAL_PADDING = 32;
const READER_COLUMN_GAP = 24;
const MIN_PANEL_WIDTH = 400;

export function usePdfReader(bookIdInput: MaybeRefOrGetter<string>) {
  const route = useRoute();
  const router = useRouter();
  const bookId = computed(() => toValue(bookIdInput));

  const {
    data: book,
    pending: bookPending,
    error: bookError,
    refresh: refreshBook,
  } = useFetch<Book & { fileUrl?: string }>(() => `/api/readings/${bookId.value}`, {
    key: () => `reading-${bookId.value}`,
    watch: [bookId],
  });

  const pdfUrl = computed(() => `/api/readings/${bookId.value}/file`);

  // PDF.js uses private class fields; shallowRef prevents Vue proxy errors.
  const pdfDocument = shallowRef<any>(null);
  const pdfBytes = shallowRef<Uint8Array | null>(null);

  const pageCount = ref(0);
  const pdfCurrentPage = ref(getInitialPdfPage());
  const scale = ref(1.5);
  const MIN_SCALE = 0.75;
  const MAX_SCALE = 3;

  const loading = ref(true);
  const rendering = ref(false);
  const loadError = ref<string | null>(null);
  const largestPdfPageWidth = ref(0);
  const pageRefs = ref<HTMLElement[]>([]);

  const { width: viewportWidth } = useWindowSize();
  const currentPanel = ref<ReaderPanel>("none");

  const panelTitles: Record<Exclude<ReaderPanel, "none">, string> = {
    notes: "Notes",
    memorycard: "Memory Cards",
  };

  const isWideScreen = computed(() => {
    const contentWidth = largestPdfPageWidth.value || 700;
    return (
      viewportWidth.value -
        contentWidth -
        READER_HORIZONTAL_PADDING -
        READER_COLUMN_GAP >=
      MIN_PANEL_WIDTH
    );
  });

  watch(
    [isWideScreen, largestPdfPageWidth],
    ([wide, width]) => {
      if (width <= 0) return;
      if (wide && currentPanel.value === "none") {
        currentPanel.value = "notes";
      }
    },
    { immediate: true },
  );

  const currentTitle = computed(() =>
    currentPanel.value === "none" ? "" : panelTitles[currentPanel.value],
  );

  function getInitialPdfPage(): number {
    const value = Array.isArray(route.query.page)
      ? route.query.page[0]
      : route.query.page;
    const page = Number(value);
    return Number.isInteger(page) && page > 0 ? page : 1;
  }

  function setPageRef(element: HTMLElement | null, index: number) {
    if (element) {
      pageRefs.value[index] = element;
    }
  }

  async function touchLastRead() {
    if (!book.value) return;
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const nextStatus =
      book.value.status === "Want to Read" ? "Reading" : book.value.status;

    if (book.value.last_read === today && book.value.status === nextStatus) {
      return;
    }

    try {
      const updated = await $fetch<Book>(`/api/readings/${bookId.value}`, {
        method: "PATCH",
        body: {
          title: book.value.title,
          category: book.value.category,
          status: nextStatus,
          last_read: today,
          description: book.value.description,
        },
      });
      book.value = { ...book.value, ...updated };
    } catch {
      // Non-critical background metadata update
    }
  }

  let activeRenderToken = 0;

  async function renderAllPages() {
    if (!pdfDocument.value) return;
    const token = ++activeRenderToken;
    rendering.value = true;
    largestPdfPageWidth.value = 0;

    try {
      await nextTick();

      for (let pageNumber = 1; pageNumber <= pageCount.value; pageNumber++) {
        if (token !== activeRenderToken) return;

        const page = await pdfDocument.value.getPage(pageNumber);
        const viewport = page.getViewport({ scale: scale.value });
        largestPdfPageWidth.value = Math.max(
          largestPdfPageWidth.value,
          viewport.width,
        );

        const pageElement = pageRefs.value[pageNumber - 1];
        if (!pageElement) continue;

        const canvas = pageElement.querySelector("canvas");
        if (!(canvas instanceof HTMLCanvasElement)) continue;

        const context = canvas.getContext("2d");
        if (!context) continue;

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        pageElement.style.width = `min(100%, ${viewport.width}px)`;

        await page.render({
          canvasContext: context,
          viewport,
        }).promise;

        canvas.style.width = "100%";
        canvas.style.height = "auto";
        canvas.style.display = "block";
      }
    } finally {
      if (token === activeRenderToken) {
        rendering.value = false;
      }
    }
  }

  async function loadPdf() {
    loading.value = true;
    loadError.value = null;

    try {
      if (book.value && !book.value.source) {
        loadError.value =
          "No PDF file has been uploaded for this book yet. You can attach one from the Readings page.";
        loading.value = false;
        return;
      }

      const pdfjsLib = await import("pdfjs-dist");
      const pdfWorker = await import("pdfjs-dist/build/pdf.worker.mjs?url");
      pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker.default;

      const response = await fetch(pdfUrl.value);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("No PDF file found on disk for this book.");
        }
        throw new Error(`PDF request failed with status ${response.status}`);
      }

      const data = new Uint8Array(await response.arrayBuffer());
      if (data.byteLength === 0) {
        throw new Error("The uploaded PDF file is empty.");
      }

      pdfBytes.value = data;
      pdfDocument.value = await pdfjsLib.getDocument({ data }).promise;
      pageCount.value = pdfDocument.value.numPages;

      loading.value = false;
      await renderAllPages();
      goToPage(pdfCurrentPage.value, false);
      void touchLastRead();
    } catch (err: any) {
      console.error("Unable to load PDF", err);
      loadError.value =
        err?.message || "Unable to load this PDF. Please try again.";
    } finally {
      loading.value = false;
    }
  }

  function goToPage(targetPage?: number, smooth = true) {
    if (pageCount.value <= 0) return;
    const requested = targetPage ?? pdfCurrentPage.value;
    const clamped = Math.min(
      Math.max(Number(requested) || 1, 1),
      pageCount.value,
    );
    pdfCurrentPage.value = clamped;
    router.replace({
      query: { ...route.query, page: String(clamped) },
    });
    const pageElement = pageRefs.value[clamped - 1];
    pageElement?.scrollIntoView({
      behavior: smooth ? "smooth" : "auto",
      block: "start",
    });
  }

  function nextPage() {
    if (pdfCurrentPage.value < pageCount.value) {
      goToPage(pdfCurrentPage.value + 1);
    }
  }

  function prevPage() {
    if (pdfCurrentPage.value > 1) {
      goToPage(pdfCurrentPage.value - 1);
    }
  }

  async function zoomIn() {
    const next = Math.min(MAX_SCALE, Number((scale.value + 0.25).toFixed(2)));
    if (next === scale.value) return;
    scale.value = next;
    await renderAllPages();
  }

  async function zoomOut() {
    const next = Math.max(MIN_SCALE, Number((scale.value - 0.25).toFixed(2)));
    if (next === scale.value) return;
    scale.value = next;
    await renderAllPages();
  }

  function togglePanel(panel: Exclude<ReaderPanel, "none">) {
    currentPanel.value = currentPanel.value === panel ? "none" : panel;
  }

  return {
    bookId,
    book,
    bookPending,
    bookError,
    refreshBook,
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
  };
}
