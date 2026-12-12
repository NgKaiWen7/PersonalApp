import { listMemoryCardDecks } from "../../services/memorycard.service";

export default defineEventHandler(async () => {
  return listMemoryCardDecks();
});
