import { createError } from "h3";
import {
  deleteNoteRow,
  findNoteById,
  findNotesPaginated,
  insertNoteRow,
  updateNoteRow,
  type NoteRow,
} from "../repositories/notes.repository";

export async function listNotes(query: {
  page?: unknown;
  limit?: unknown;
  search?: unknown;
  bookId?: unknown;
}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const search = String(query.search ?? "").trim();
  const bookId = String(query.bookId ?? "").trim();

  const { items, total } = await findNotesPaginated({
    page,
    limit,
    search,
    bookId,
  });

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getNote(uuid: string | undefined): Promise<NoteRow> {
  if (!uuid) {
    throw createError({
      statusCode: 400,
      statusMessage: "Missing note UUID",
    });
  }

  const note = await findNoteById(uuid);
  if (!note) {
    throw createError({
      statusCode: 404,
      statusMessage: "Note Not Found",
    });
  }

  return note;
}

export async function createNote(body: {
  title?: unknown;
  category?: unknown;
  content?: unknown;
  book_id?: unknown;
}): Promise<NoteRow> {
  const title = typeof body?.title === "string" ? body.title : "";
  const category = typeof body?.category === "string" ? body.category : "";
  const content = typeof body?.content === "string" ? body.content : "";
  const bookId = typeof body?.book_id === "string" ? body.book_id.trim() : "";

  return insertNoteRow({
    title,
    category,
    content,
    bookId: bookId || undefined,
  });
}

export async function updateNote(
  uuid: string | undefined,
  body: { title?: unknown; content?: unknown },
): Promise<NoteRow> {
  if (!uuid) {
    throw createError({
      statusCode: 400,
      statusMessage: "Missing note UUID",
    });
  }

  const title = typeof body?.title === "string" ? body.title : "";
  const content = typeof body?.content === "string" ? body.content : "";

  const updated = await updateNoteRow(uuid, title, content);
  if (!updated) {
    throw createError({
      statusCode: 404,
      statusMessage: "Note not found",
    });
  }

  return updated;
}

export async function removeNote(uuid: string | undefined): Promise<{ success: boolean }> {
  if (!uuid) {
    throw createError({
      statusCode: 400,
      statusMessage: "Missing note UUID",
    });
  }

  const deleted = await deleteNoteRow(uuid);
  if (!deleted) {
    throw createError({
      statusCode: 404,
      statusMessage: "Note not found",
    });
  }

  return { success: true };
}
