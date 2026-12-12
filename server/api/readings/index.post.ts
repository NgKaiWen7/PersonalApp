import { readMultipartFormData, setResponseStatus } from "h3";
import { createReadingFromMultipart } from "../../services/reading.service";

export default defineEventHandler(async (event) => {
  const parts = await readMultipartFormData(event);
  const created = await createReadingFromMultipart(parts);
  setResponseStatus(event, 201);
  return created;
});
