import { getRouterParam, setResponseStatus } from "h3";
import { removeReading } from "../../services/reading.service";

export default defineEventHandler(async (event) => {
  const result = await removeReading(getRouterParam(event, "uuid"));
  setResponseStatus(event, 200);
  return result;
});
