import { getRouterParam, setHeader } from "h3";
import { getRaptorImageBuffer } from "../../../services/memorycard.service";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "uuid");
  const image = await getRaptorImageBuffer(id);
  setHeader(event, "Content-Type", "image/png");
  setHeader(event, "Cache-Control", "public, max-age=86400");
  return image;
});
