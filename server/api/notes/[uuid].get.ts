import { getRouterParam } from "h3";
import { getNote } from "../../services/notes.service";

export default defineEventHandler(async (event) => {
  return getNote(getRouterParam(event, "uuid"));
});
