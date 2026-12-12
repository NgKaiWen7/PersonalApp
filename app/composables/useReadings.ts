import type { Book, BookStatus } from "~/shared/types/book";

export interface UploadBookPayload {
  title: string;
  category: string[];
  status: BookStatus;
  last_read: string | null;
  description: string;
  file?: File | null;
}

export interface UpdateBookPayload {
  id: string;
  title: string;
  category: string[];
  status: BookStatus;
  last_read: string | null;
  description: string;
  file?: File | null;
}

export function useReadings() {
  const search = ref("");
  const statusFilter = ref<string>("ALL");

  const {
    data: books,
    pending,
    error,
    refresh,
  } = useFetch<Book[]>("/api/readings", {
    key: "readings-list",
    default: () => [],
  });

  const uploading = ref(false);
  const savingId = ref<string | null>(null);
  const deletingId = ref<string | null>(null);
  const actionError = ref("");

  const filteredBooks = computed(() => {
    const query = search.value.trim().toLowerCase();

    return books.value.filter((book) => {
      if (statusFilter.value !== "ALL" && book.status !== statusFilter.value) {
        return false;
      }
      if (!query) return true;

      return [
        book.title,
        book.id,
        (book.category ?? []).join(" "),
        book.status,
        book.description,
      ].some((value) => (value ?? "").toLowerCase().includes(query));
    });
  });

  async function uploadBook(payload: UploadBookPayload): Promise<Book> {
    uploading.value = true;
    actionError.value = "";
    try {
      const formData = new FormData();
      formData.append("title", payload.title.trim());
      formData.append("status", payload.status);
      if (payload.category.length > 0) {
        formData.append("category", JSON.stringify(payload.category));
      }
      if (payload.last_read) {
        formData.append("last_read", payload.last_read);
      }
      formData.append("description", payload.description ?? "");
      if (payload.file) {
        formData.append("filename", payload.file.name);
        formData.append("file", payload.file);
      }

      const created = await $fetch<Book>("/api/readings", {
        method: "POST",
        body: formData,
      });

      books.value = [created, ...books.value];
      return created;
    } catch (err: any) {
      actionError.value =
        err?.data?.statusMessage || "Failed to upload book.";
      throw err;
    } finally {
      uploading.value = false;
    }
  }

  async function updateBook(payload: UpdateBookPayload): Promise<Book> {
    savingId.value = payload.id;
    actionError.value = "";

    try {
      let updated: Book;
      if (payload.file) {
        const formData = new FormData();
        formData.append("title", payload.title.trim());
        formData.append("status", payload.status);
        formData.append("category", JSON.stringify(payload.category));
        formData.append("last_read", payload.last_read ?? "");
        formData.append("description", payload.description ?? "");
        formData.append("filename", payload.file.name);
        formData.append("file", payload.file);

        updated = await $fetch<Book>(`/api/readings/${payload.id}`, {
          method: "PATCH",
          body: formData,
        });
      } else {
        updated = await $fetch<Book>(`/api/readings/${payload.id}`, {
          method: "PATCH",
          body: {
            title: payload.title.trim(),
            category: payload.category,
            status: payload.status,
            last_read: payload.last_read || null,
            description: payload.description ?? "",
          },
        });
      }

      books.value = books.value.map((book) =>
        book.id === updated.id ? updated : book,
      );
      return updated;
    } catch (err: any) {
      actionError.value =
        err?.data?.statusMessage || "Failed to update book details.";
      throw err;
    } finally {
      savingId.value = null;
    }
  }

  async function deleteBook(id: string): Promise<void> {
    deletingId.value = id;
    actionError.value = "";
    try {
      await $fetch(`/api/readings/${id}`, {
        method: "DELETE",
      });
      books.value = books.value.filter((book) => book.id !== id);
    } catch (err: any) {
      actionError.value =
        err?.data?.statusMessage || "Failed to delete book.";
      throw err;
    } finally {
      deletingId.value = null;
    }
  }

  return {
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
    refresh,
  };
}
