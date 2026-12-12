import { pool2 } from "../utils/db";
import type { Card } from "../utils/types";

export interface MemoryCardDeckRow {
  id: string;
  source_id: string | null;
  title: string | null;
  system_prompt?: string | null;
  created_at: string | null;
}

export async function findAllCardDecks(): Promise<MemoryCardDeckRow[]> {
  const result = await pool2.query<MemoryCardDeckRow>(
    `
      SELECT id, source_id, title, created_at
      FROM card_decks
      ORDER BY created_at DESC NULLS LAST, title ASC
    `,
  );
  return result.rows;
}

export async function findCardsByDeckPaginated(params: {
  deckId: string;
  pattern: string;
  limit: number;
  offset: number;
}): Promise<{ items: Card[]; total: number }> {
  const { deckId, pattern, limit, offset } = params;

  const [result, countResult] = await Promise.all([
    pool2.query<Card>(
      `
        SELECT
          cards.id AS uuid,
          cards.title,
          cards.content,
          cards.image_path
        FROM cards
        WHERE cards.deck_id = $1
          AND cards.image_path IS NOT NULL
          AND (
            cards.title ILIKE $2
            OR cards.content ILIKE $2
          )
        ORDER BY cards.created_at ASC
        LIMIT $3 OFFSET $4
      `,
      [deckId, pattern, limit, offset],
    ),
    pool2.query<{ total: string }>(
      `
        SELECT COUNT(*) AS total
        FROM cards
        WHERE cards.deck_id = $1
          AND cards.image_path IS NOT NULL
          AND (
            cards.title ILIKE $2
            OR cards.content ILIKE $2
          )
      `,
      [deckId, pattern],
    ),
  ]);

  return {
    items: result.rows,
    total: Number(countResult.rows[0]?.total ?? 0),
  };
}

export async function findCardImagePathById(id: string): Promise<string | null> {
  const result = await pool2.query<{ image_path: string }>(
    `
      SELECT image_path
      FROM cards
      WHERE id = $1
        AND image_path IS NOT NULL
      LIMIT 1
    `,
    [id],
  );
  return result.rows[0]?.image_path ?? null;
}

export async function findChunkRaptorImagePathById(id: string): Promise<string | null> {
  const result = await pool2.query<{ card_path: string }>(
    `
      SELECT card_path
      FROM chunks
      WHERE id = $1
        AND card_path IS NOT NULL
      LIMIT 1
    `,
    [id],
  );
  return result.rows[0]?.card_path ?? null;
}
