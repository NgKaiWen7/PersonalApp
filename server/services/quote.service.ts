export interface QuoteItem {
  q: string;
  a: string;
}

const FALLBACK_QUOTES: QuoteItem[] = [
  { q: "The secret of getting ahead is getting started.", a: "Mark Twain" },
  { q: "Well begun is half done.", a: "Aristotle" },
  { q: "Simplicity is the ultimate sophistication.", a: "Leonardo da Vinci" },
  { q: "Action is the foundational key to all success.", a: "Pablo Picasso" },
];

export async function fetchDailyQuote(): Promise<QuoteItem> {
  try {
    const result = await $fetch<QuoteItem[]>("https://zenquotes.io/api/random", {
      timeout: 3500,
    });
    if (Array.isArray(result) && result[0]?.q) {
      return { q: result[0].q, a: result[0].a || "Unknown" };
    }
  } catch {
    // Fall back to curated offline quote list when offline or rate-limited
  }

  const dayOfYear = Math.floor(Date.now() / 86_400_000);
  return FALLBACK_QUOTES[dayOfYear % FALLBACK_QUOTES.length]!;
}
