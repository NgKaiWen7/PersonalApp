import { getQuery } from "h3";
import { getYearlyAim } from "../../services/aim.service";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  return getYearlyAim(Number(query.year));
});
