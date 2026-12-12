import { getRouterParam } from "h3";
import { getReading } from "../../services/reading.service";

export default defineEventHandler(async (event) => {
  return getReading(getRouterParam(event, "uuid"));
});
