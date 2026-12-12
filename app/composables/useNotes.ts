import type { MaybeRefOrGetter } from "vue";
import type { Note, NotesResponse } from "~/shared/types/notes";

export interface NotesQuery {
  page: number;
  limit: number;
  search?: string | null;
  bookId?: string;
}

export interface NoteDetail {
  id: string;
  title: string;
  category?: string;
  content: string;
  study_source_id?: string | null;
  last_edited_date?: string;
}

export function useNotes(query: MaybeRefOrGetter<NotesQuery>) {
  const {
    data,
    pending,
    error,
    refresh,
  } = useFetch<NotesResponse>("/api/notes", {
    query: computed(() => toValue(query)),
  });

  const creating = ref(false);
  const deletingId = ref<string | null>(null);
  const actionError = ref("");

  const notes = computed<Note[]>(() => data.value?.items ?? []);
  const total = computed(() => data.value?.total ?? 0);
  const totalPages = computed(() => data.value?.totalPages ?? 0);

  async function deleteNote(id: string) {
    deletingId.value = id;
    actionError.value = "";
    try {
      await $fetch(`/api/notes/${id}`, {
        method: "DELETE",
      });
      await refresh();
    } catch (err: any) {
      actionError.value = err?.data?.statusMessage || "Unable to delete note.";
      throw err;
    } finally {
      deletingId.value = null;
    }
  }

  async function createNote(bookId?: string) {
    creating.value = true;
    actionError.value = "";
    try {
      const note = await $fetch<{ id: string }>("/api/notes", {
        method: "POST",
        body: {
          title: "New Draft",
          category: "",
          content: "",
          ...(bookId ? { book_id: bookId } : {}),
        },
      });
      await refresh();
      return note;
    } catch (err: any) {
      actionError.value = err?.data?.statusMessage || "Unable to create note.";
      throw err;
    } finally {
      creating.value = false;
    }
  }

  return {
    notes,
    total,
    totalPages,
    pending,
    error,
    creating,
    deletingId,
    actionError,
    createNote,
    deleteNote,
    refresh,
  };
}

export function useNoteDetail(noteId: MaybeRefOrGetter<string>) {
  const id = computed(() => toValue(noteId));

  const {
    data: note,
    pending,
    error,
    refresh,
  } = useFetch<NoteDetail>(() => `/api/notes/${id.value}`, {
    key: () => `note-${id.value}`,
    watch: [id],
  });

  const title = ref("");
  const content = ref("");
  const saving = ref(false);
  const saved = ref(false);
  const deleting = ref(false);
  const uploadingImage = ref(false);
  const saveError = ref("");
  let savedResetTimer: ReturnType<typeof setTimeout> | undefined;

  watch(
    note,
    (next) => {
      if (next) {
        title.value = next.title ?? "";
        content.value = next.content ?? "";
      }
    },
    { immediate: true },
  );

  async function saveNote() {
    if (!id.value) return;
    saving.value = true;
    saveError.value = "";
    try {
      const updated = await $fetch<NoteDetail>(`/api/notes/${id.value}`, {
        method: "PATCH",
        body: {
          title: title.value,
          content: content.value,
        },
      });
      note.value = updated;
      saved.value = true;
      clearTimeout(savedResetTimer);
      savedResetTimer = setTimeout(() => {
        saved.value = false;
      }, 1200);
      return updated;
    } catch (err: any) {
      saveError.value = err?.data?.statusMessage || "Unable to save note.";
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function deleteNote() {
    if (!id.value) return;
    deleting.value = true;
    saveError.value = "";
    try {
      await $fetch(`/api/notes/${id.value}`, {
        method: "DELETE",
      });
    } catch (err: any) {
      saveError.value = err?.data?.statusMessage || "Unable to delete note.";
      throw err;
    } finally {
      deleting.value = false;
    }
  }

  async function uploadNoteImage(file: File): Promise<string> {
    uploadingImage.value = true;
    saveError.value = "";
    try {
      const formData = new FormData();
      formData.append("note_id", id.value);
      formData.append("image", file);
      const imageUuid = await $fetch<string>("/api/image", {
        method: "POST",
        body: formData,
      });
      return imageUuid;
    } catch (err: any) {
      saveError.value = err?.data?.statusMessage || "Unable to upload image.";
      throw err;
    } finally {
      uploadingImage.value = false;
    }
  }

  return {
    note,
    title,
    content,
    pending,
    error,
    saving,
    saved,
    deleting,
    uploadingImage,
    saveError,
    saveNote,
    deleteNote,
    uploadNoteImage,
    refresh,
  };
}
