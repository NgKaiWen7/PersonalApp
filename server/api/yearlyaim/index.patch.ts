import { readBody } from "h3";
import { patchYearlyAim } from "../../services/aim.service";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  return patchYearlyAim(Number(body?.year), body?.content);
});
