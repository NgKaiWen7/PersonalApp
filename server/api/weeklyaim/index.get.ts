import { getQuery } from "h3";
import { getWeeklyAims } from "../../services/aim.service";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  return getWeeklyAims(Number(query.year));
});
