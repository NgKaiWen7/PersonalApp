import { readBody } from "h3";
import { saveYearlyAim } from "../../services/aim.service";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  return saveYearlyAim(Number(body?.year), body?.content);
});
