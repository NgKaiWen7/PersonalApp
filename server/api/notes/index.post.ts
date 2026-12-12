import { readBody } from "h3";
import { createNote } from "../../services/notes.service";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  return createNote(body ?? {});
});
