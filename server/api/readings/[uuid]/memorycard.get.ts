import { getQuery, getRouterParam } from "h3";
import { getReadingMemoryCards } from "../../../services/reading.service";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "uuid");
  const query = getQuery(event);
  return getReadingMemoryCards(id, query);
});
