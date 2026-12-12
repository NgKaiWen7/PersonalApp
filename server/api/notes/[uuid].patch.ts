import { getRouterParam, readBody } from "h3";
import { updateNote } from "../../services/notes.service";

export default defineEventHandler(async (event) => {
  const uuid = getRouterParam(event, "uuid");
  const body = await readBody(event);
  return updateNote(uuid, body ?? {});
});
