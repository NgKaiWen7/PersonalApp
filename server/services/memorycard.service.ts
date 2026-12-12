import { readFile } from "node:fs/promises";
import { createError } from "h3";
import type { CardsResponse } from "../utils/types";
import {
  findAllCardDecks,
  findCardImagePathById,
  findCardsByDeckPaginated,
  findChunkRaptorImagePathById,
  type MemoryCardDeckRow,
} from "../repositories/memorycard.repository";

export async function listMemoryCardDecks(): Promise<MemoryCardDeckRow[]> {
  return findAllCardDecks();
}

export async function getDeckMemoryCards(
  deckId: string | undefined,
  query: { search?: unknown; page?: unknown; limit?: unknown },
): Promise<CardsResponse> {
  if (!deckId) {
    throw createError({
      statusCode: 400,
      statusMessage: "Missing memory card deck ID",
    });
  }

  const search = String(query.search ?? "").trim();
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const offset = (page - 1) * limit;
  const pattern = `%${search}%`;

  const { items, total } = await findCardsByDeckPaginated({
    deckId,
    pattern,
    limit,
    offset,
  });

  return {
    data: items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getCardImageBuffer(cardUuid: string | undefined): Promise<Buffer> {
  if (!cardUuid) {
    throw createError({
      statusCode: 400,
      statusMessage: "Missing card UUID",
    });
  }

  const imagePath = await findCardImagePathById(cardUuid);
  if (!imagePath) {
    throw createError({
      statusCode: 404,
      statusMessage: "Image not found",
    });
  }

  try {
    return await readFile(imagePath);
  } catch {
    throw createError({
      statusCode: 404,
      statusMessage: "Image file not found",
    });
  }
}

export async function getRaptorImageBuffer(chunkUuid: string | undefined): Promise<Buffer> {
  if (!chunkUuid) {
    throw createError({
      statusCode: 400,
      statusMessage: "Missing card UUID",
    });
  }

  const imagePath = await findChunkRaptorImagePathById(chunkUuid);
  if (!imagePath) {
    throw createError({
      statusCode: 404,
      statusMessage: "Image not found",
    });
  }

  try {
    return await readFile(imagePath);
  } catch {
    throw createError({
      statusCode: 404,
      statusMessage: "Image file not found",
    });
  }
}
