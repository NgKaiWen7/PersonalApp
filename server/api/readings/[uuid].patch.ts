import { getHeader, getRouterParam, readBody, readMultipartFormData } from "h3";
import { updateReading, updateReadingFromMultipart } from "../../services/reading.service";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "uuid");
  const contentType = getHeader(event, "content-type") || "";

  if (contentType.includes("multipart/form-data")) {
    const parts = await readMultipartFormData(event);
    return updateReadingFromMultipart(id, parts ?? []);
  }

  const body = await readBody(event);
  return updateReading(id, body ?? {});
});
