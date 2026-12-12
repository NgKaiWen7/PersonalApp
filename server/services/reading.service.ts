import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { createError, type MultiPartData } from "h3";
import { pool2 } from "../utils/db";
import type { BookListItem, SummaryCardsResponse } from "../utils/types";
import {
  countOtherReadingsUsingSource,
  deleteReadingRow,
  findAllReadings,
  findReadingById,
  findReadingMemoryCardsPaginated,
  findReadingSourceById,
  insertReadingRow,
  updateReadingRow,
} from "../repositories/reading.repository";

export function getBookStorageDir(): string {
  return process.env.BOOK_STORAGE_DIR || "/mnt/data/Books";
}

export function resolveBookFilePath(source: string): string {
  const storageDir = path.resolve(getBookStorageDir());
  if (path.isAbsolute(source)) {
    return path.resolve(source);
  }
  const resolved = path.resolve(storageDir, source);
  const relative = path.relative(storageDir, resolved);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid book file path",
    });
  }
  return resolved;
}

function parseCategories(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => String(item).trim())
      .filter(Boolean);
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        // Fallback to comma-separated string
      }
    }
    return trimmed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

async function saveUploadedBookFile(
  file: MultiPartData,
  originalFilename?: string,
): Promise<string> {
  const rawExt = path.extname(originalFilename || file.filename || "").toLowerCase();
  const extension = rawExt || ".pdf";

  if (extension !== ".pdf" && file.type && file.type !== "application/pdf") {
    throw createError({
      statusCode: 400,
      statusMessage: "Only PDF files are supported",
    });
  }

  const storageDir = path.resolve(getBookStorageDir());
  await fs.mkdir(storageDir, { recursive: true });

  const filename = createHash("md5").update(file.data).digest("hex") + ".pdf";
  const filePath = path.join(storageDir, filename);
  await fs.writeFile(filePath, file.data);

  return filename;
}

export async function listReadings(): Promise<BookListItem[]> {
  return findAllReadings();
}

export async function getReading(uuid: string | undefined) {
  if (!uuid) {
    throw createError({
      statusCode: 400,
      statusMessage: "Book ID is required",
    });
  }

  const book = await findReadingById(uuid);
  if (!book) {
    throw createError({
      statusCode: 404,
      statusMessage: "Book not found",
    });
  }

  return {
    ...book,
    fileUrl: `/api/readings/${uuid}/file`,
  };
}

export async function createReadingFromMultipart(parts: MultiPartData[] | undefined): Promise<BookListItem> {
  if (!parts) {
    throw createError({
      statusCode: 400,
      statusMessage: "Multipart form data is required",
    });
  }

  const getFields = (name: string) =>
    parts
      .filter((part) => part.name === name && !part.filename)
      .map((part) => part.data.toString());

  const getField = (name: string) => getFields(name)[0];

  const title = getField("title")?.trim();
  if (!title) {
    throw createError({
      statusCode: 400,
      statusMessage: "Title is required",
    });
  }

  const categoryValues = getFields("category");
  const categories =
    categoryValues.length > 1
      ? categoryValues.flatMap((val) => parseCategories(val))
      : parseCategories(categoryValues[0]);

  const status = getField("status")?.trim() || "Want to Read";
  const lastRead = getField("last_read")?.trim() || null;
  const description = getField("description") ?? "";
  const originalFilename = getField("filename");

  const file = parts.find((part) => part.name === "file" && part.filename && part.data.length > 0);
  let source: string | null = null;

  if (file) {
    source = await saveUploadedBookFile(file, originalFilename);
  }

  return insertReadingRow({
    title,
    categories,
    status,
    lastRead,
    description,
    source,
  });
}

export async function updateReading(
  uuid: string | undefined,
  body: {
    title?: unknown;
    category?: unknown;
    status?: unknown;
    last_read?: unknown;
    description?: unknown;
  },
): Promise<BookListItem> {
  if (!uuid) {
    throw createError({
      statusCode: 400,
      statusMessage: "Book UUID is required",
    });
  }

  const existing = await findReadingById(uuid);
  if (!existing) {
    throw createError({
      statusCode: 404,
      statusMessage: "Book not found",
    });
  }

  const title =
    typeof body.title === "string" ? body.title.trim() : existing.title;
  if (!title) {
    throw createError({
      statusCode: 400,
      statusMessage: "Title is required",
    });
  }

  const categories =
    body.category !== undefined ? parseCategories(body.category) : existing.category;
  const status =
    typeof body.status === "string" && body.status.trim()
      ? body.status.trim()
      : existing.status;
  const lastRead =
    body.last_read === undefined
      ? existing.last_read
      : body.last_read
        ? String(body.last_read)
        : null;
  const description =
    typeof body.description === "string" ? body.description : existing.description;

  const updated = await updateReadingRow(uuid, {
    title,
    categories,
    status,
    lastRead,
    description,
  });

  if (!updated) {
    throw createError({
      statusCode: 404,
      statusMessage: "Book not found",
    });
  }

  return updated;
}

export async function updateReadingFromMultipart(
  uuid: string | undefined,
  parts: MultiPartData[],
): Promise<BookListItem> {
  if (!uuid) {
    throw createError({
      statusCode: 400,
      statusMessage: "Book UUID is required",
    });
  }

  const existing = await findReadingById(uuid);
  if (!existing) {
    throw createError({
      statusCode: 404,
      statusMessage: "Book not found",
    });
  }

  const getFields = (name: string) =>
    parts
      .filter((part) => part.name === name && !part.filename)
      .map((part) => part.data.toString());
  const getField = (name: string) => getFields(name)[0];

  const rawTitle = getField("title");
  const title = rawTitle !== undefined ? rawTitle.trim() : existing.title;
  if (!title) {
    throw createError({
      statusCode: 400,
      statusMessage: "Title is required",
    });
  }

  const categoryFields = getFields("category");
  const categories =
    categoryFields.length > 0
      ? categoryFields.flatMap((val) => parseCategories(val))
      : existing.category;
  const status = getField("status")?.trim() || existing.status;
  const lastReadField = getField("last_read");
  const lastRead =
    lastReadField !== undefined ? lastReadField.trim() || null : existing.last_read;
  const descriptionField = getField("description");
  const description =
    descriptionField !== undefined ? descriptionField : existing.description;
  const originalFilename = getField("filename");

  const file = parts.find((part) => part.name === "file" && part.filename && part.data.length > 0);
  let source: string | null | undefined = undefined;
  if (file) {
    source = await saveUploadedBookFile(file, originalFilename);
  }

  const updated = await updateReadingRow(uuid, {
    title,
    categories,
    status,
    lastRead,
    description,
    source,
  });

  if (!updated) {
    throw createError({
      statusCode: 404,
      statusMessage: "Book not found",
    });
  }

  return updated;
}

export async function removeReading(uuid: string | undefined): Promise<{ success: boolean }> {
  if (!uuid) {
    throw createError({
      statusCode: 400,
      statusMessage: "Book ID is required",
    });
  }

  const client = await pool2.connect();
  try {
    await client.query("BEGIN");

    const sourceBefore = await findReadingSourceById(uuid);
    const otherUsers =
      sourceBefore != null
        ? await countOtherReadingsUsingSource(client, sourceBefore, uuid)
        : 0;

    const { deleted, source } = await deleteReadingRow(client, uuid);
    if (!deleted) {
      throw createError({
        statusCode: 404,
        statusMessage: "Book not found",
      });
    }

    if (source && otherUsers === 0) {
      const filePath = resolveBookFilePath(source);
      try {
        await fs.unlink(filePath);
      } catch (error: any) {
        if (error?.code !== "ENOENT") {
          throw error;
        }
      }
    }

    await client.query("COMMIT");
    return { success: true };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function getReadingFileStat(uuid: string | undefined): Promise<{
  filePath: string;
  size: number;
  mtimeMs: number;
}> {
  if (!uuid) {
    throw createError({
      statusCode: 400,
      statusMessage: "Missing book ID",
    });
  }

  const source = await findReadingSourceById(uuid);
  if (!source) {
    throw createError({
      statusCode: 404,
      statusMessage: "Book file not found",
    });
  }

  const filePath = resolveBookFilePath(source);
  try {
    const stat = await fs.stat(filePath);
    return {
      filePath,
      size: stat.size,
      mtimeMs: stat.mtimeMs,
    };
  } catch {
    throw createError({
      statusCode: 404,
      statusMessage: "PDF not found",
    });
  }
}

export async function getReadingMemoryCards(
  bookId: string | undefined,
  query: { search?: unknown; page?: unknown; limit?: unknown },
): Promise<SummaryCardsResponse> {
  if (!bookId) {
    throw createError({
      statusCode: 400,
      statusMessage: "Missing book ID",
    });
  }

  const search = String(query.search ?? "").trim();
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const offset = (page - 1) * limit;
  const pattern = `%${search}%`;

  const { items, total } = await findReadingMemoryCardsPaginated({
    bookId,
    pattern,
    limit,
    offset,
  });

  return {
    data: items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
}
