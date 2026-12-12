import { getQuery, getRouterParam } from "h3";
import { getDeckMemoryCards } from "../../services/memorycard.service";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "uuid");
  const query = getQuery(event);
  return getDeckMemoryCards(id, query);
});
