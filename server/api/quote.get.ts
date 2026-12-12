import { fetchDailyQuote } from "../services/quote.service";

export default defineEventHandler(async () => {
  return fetchDailyQuote();
});
