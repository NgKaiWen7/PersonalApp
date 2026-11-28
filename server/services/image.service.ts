import { mkdir, writeFile, readFile } from "node:fs/promises";
import type { MultiPartData } from "h3";
const STORAGE_DIR = `/mnt/data/images`;

interface ImageResult {
    data: Buffer;
    mimeType: string;
}
export async function getImage(noteUuid: string): Promise<ImageResult> {
    const result = await pool2.query<{ extension: string, mime_type: string }>(
        `
            SELECT extension, mime_type FROM images 
            WHERE id = $1
            `, [noteUuid]
    );
    if (!result.rows.length) {
        throw createError({
            statusCode: 404,
            statusMessage: "Image not found",
        });
    }
    const extension = result.rows[0].extension;
    const mimeType = result.rows[0].mime_type;
    const data = await readFile(`${STORAGE_DIR}/${noteUuid}.${extension}`)
    return { data, mimeType }
}

export async function createImage(noteUuid: string, image: MultiPartData): string {
    const client = await pool2.connect();
    try {
        await client.query('BEGIN');
        await mkdir(STORAGE_DIR, { recursive: true });
        const extension = image.type.split("/")[1] || "bin";
        const result = await client.query<{ id: string }>(
            `
            INSERT INTO images (
                extension,
                mime_type,
                file_size,
                notes_id
            )
            VALUES ($1, $2, $3, $4)
            RETURNING id
            `,
            [extension, image.type, image.data.length, noteUuid],
        );
        const imageId = result.rows[0].id;
        const filename = `${imageId}.${extension}`;
        const storagePath = `${STORAGE_DIR}/${filename}`;
        await writeFile(storagePath, image.data);
        await client.query('COMMIT');
        return imageId
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}