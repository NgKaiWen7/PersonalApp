import { readBody } from "h3";
import { createOrSaveWeeklyAim } from "../../services/aim.service";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const saved = await createOrSaveWeeklyAim(
    Number(body?.year),
    Number(body?.weeknum),
    body?.aims,
  );
  return [saved];
});
