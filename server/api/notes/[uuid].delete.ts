import { getRouterParam } from "h3";
import { removeNote } from "../../services/notes.service";

export default defineEventHandler(async (event) => {
  return removeNote(getRouterParam(event, "uuid"));
});
