import { readBody } from "h3";
import { updateWeeklyAim } from "../../services/aim.service";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const updated = await updateWeeklyAim(body?.id, body?.aims);
  return [updated];
});
