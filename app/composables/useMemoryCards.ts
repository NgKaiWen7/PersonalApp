import type { MaybeRefOrGetter } from "vue";
import type { Card as DeckCard, CardsResponse as DeckCardsResponse } from "~/shared/types/card";
import type { Card as SummaryCard, CardsResponse as SummaryCardsResponse } from "~/shared/types/summarycard";

export interface CardDeck {
  id: string;
  source_id: string | null;
  title: string | null;
  system_prompt?: string | null;
  created_at: string | null;
}

export interface BookMemoryCardQuery {
  page: Ref<number>;
  limit: number;
  search: Ref<string>;
  bookId: MaybeRefOrGetter<string>;
}

export function useMemoryCards(query: BookMemoryCardQuery) {
  const bookId = computed(() => toValue(query.bookId));

  const {
    data,
    pending,
    error,
    refresh,
  } = useFetch<SummaryCardsResponse>(
    () => `/api/readings/${bookId.value}/memorycard`,
    {
      query: {
        page: query.page,
        limit: query.limit,
        search: query.search,
      },
      watch: [bookId, query.page, query.search],
    },
  );

  const memoryCards = computed<SummaryCard[]>(() => data.value?.data ?? []);
  const total = computed<number>(() => data.value?.pagination.total ?? 0);
  const totalPages = computed<number>(() => data.value?.pagination.totalPages ?? 0);

  return {
    memoryCards,
    total,
    totalPages,
    pending,
    error,
    refresh,
  };
}

export function useMemoryCardDecks() {
  const search = ref("");

  const {
    data: cardDecks,
    pending,
    error,
    refresh,
  } = useFetch<CardDeck[]>("/api/memorycards", {
    default: () => [],
  });

  const filteredDecks = computed(() => {
    const query = search.value.trim().toLowerCase();
    if (!query) return cardDecks.value;

    return cardDecks.value.filter((deck) =>
      [deck.title, deck.id, deck.source_id, deck.system_prompt].some((value) =>
        value?.toLowerCase().includes(query),
      ),
    );
  });

  return {
    cardDecks,
    filteredDecks,
    search,
    pending,
    error,
    refresh,
  };
}

export function useMemoryCardDeckDetail(deckId: MaybeRefOrGetter<string>) {
  const id = computed(() => toValue(deckId));
  const page = ref(1);
  const limit = ref(20);
  const search = ref("");

  watch(search, () => {
    page.value = 1;
  });

  const {
    data: cardsResponse,
    pending,
    error,
    refresh,
  } = useFetch<DeckCardsResponse>(() => `/api/memorycards/${id.value}`, {
    query: {
      page,
      limit,
      search,
    },
    default: () => ({
      data: [],
      pagination: {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    }),
    watch: [id, page, limit, search],
  });

  const cards = computed<DeckCard[]>(() => cardsResponse.value?.data ?? []);
  const pagination = computed(
    () =>
      cardsResponse.value?.pagination ?? {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      },
  );

  return {
    id,
    page,
    limit,
    search,
    cards,
    pagination,
    pending,
    error,
    refresh,
  };
}
