import { getRouterParam, setHeader } from "h3";
import { getCardImageBuffer } from "../../../services/memorycard.service";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "uuid");
  const image = await getCardImageBuffer(id);
  setHeader(event, "Content-Type", "image/png");
  setHeader(event, "Cache-Control", "private, no-cache");
  return image;
});
