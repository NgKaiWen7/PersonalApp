import { createError, getRouterParam, setResponseHeaders } from "h3";
import { getImage } from "../../services/image.service";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "uuid");
  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: "Missing image UUID",
    });
  }

  const { data, mimeType } = await getImage(id);

  setResponseHeaders(event, {
    "Content-Type": mimeType,
    "Content-Length": String(data.length),
    "Cache-Control": "private, no-cache",
  });

  return data;
});
