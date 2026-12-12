import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createError, type MultiPartData } from "h3";
import { pool2 } from "../utils/db";
import { findImageMetadataById, insertImageRow } from "../repositories/image.repository";

function getImageStorageDir(): string {
  return process.env.IMAGE_STORAGE_DIR || "/mnt/data/images";
}

export interface ImageResult {
  data: Buffer;
  mimeType: string;
}

export async function getImage(imageUuid: string): Promise<ImageResult> {
  const row = await findImageMetadataById(imageUuid);
  if (!row) {
    throw createError({
      statusCode: 404,
      statusMessage: "Image not found",
    });
  }

  const filePath = path.join(getImageStorageDir(), `${imageUuid}.${row.extension}`);
  try {
    const data = await readFile(filePath);
    return { data, mimeType: row.mime_type };
  } catch {
    throw createError({
      statusCode: 404,
      statusMessage: "Image file not found",
    });
  }
}

export async function createImage(noteUuid: string, image: MultiPartData): Promise<string> {
  const storageDir = getImageStorageDir();
  const client = await pool2.connect();
  try {
    await client.query("BEGIN");
    await mkdir(storageDir, { recursive: true });
    const mimeType = image.type || "application/octet-stream";
    const extension = mimeType.split("/")[1] || "bin";
    const imageId = await insertImageRow(client, {
      extension,
      mimeType,
      fileSize: image.data.length,
      noteId: noteUuid,
    });
    const storagePath = path.join(storageDir, `${imageId}.${extension}`);
    await writeFile(storagePath, image.data);
    await client.query("COMMIT");
    return imageId;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
