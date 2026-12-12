import { createError, readMultipartFormData } from "h3";
import { createImage } from "../../services/image.service";

export default defineEventHandler(async (event): Promise<string> => {
  const form = await readMultipartFormData(event);
  if (!form) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid multipart form data",
    });
  }

  const image = form.find((item) => item.name === "image");
  const noteId = form.find((item) => item.name === "note_id");

  if (!image?.data) {
    throw createError({
      statusCode: 400,
      statusMessage: "Missing image",
    });
  }

  if (!noteId?.data) {
    throw createError({
      statusCode: 400,
      statusMessage: "Missing note ID",
    });
  }

  if (!image.type?.startsWith("image/")) {
    throw createError({
      statusCode: 400,
      statusMessage: "File must be an image",
    });
  }

  return createImage(noteId.data.toString(), image);
});
