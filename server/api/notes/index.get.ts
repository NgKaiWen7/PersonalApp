import { getQuery } from "h3";
import { listNotes } from "../../services/notes.service";

export default defineEventHandler(async (event) => {
  return listNotes(getQuery(event));
});
