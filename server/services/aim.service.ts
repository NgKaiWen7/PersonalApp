import { createError } from "h3";
import type { WeeklyAim, YearlyAim } from "../utils/types";
import {
  findWeeklyAimByYearAndWeek,
  findWeeklyAimsByYear,
  findYearlyAim,
  insertWeeklyAimRow,
  updateWeeklyAimRow,
  updateYearlyAimRow,
  upsertYearlyAim,
} from "../repositories/aim.repository";

export async function getYearlyAim(year: number): Promise<YearlyAim> {
  if (!Number.isInteger(year)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Valid year is required",
    });
  }

  const aim = await findYearlyAim(year);
  return aim ?? { year, content: "" };
}

export async function saveYearlyAim(year: number, content: unknown): Promise<YearlyAim> {
  if (!Number.isInteger(year) || typeof content !== "string") {
    throw createError({
      statusCode: 400,
      statusMessage: "year and content are required",
    });
  }

  return upsertYearlyAim(year, content);
}

export async function patchYearlyAim(year: number, content: unknown): Promise<YearlyAim> {
  if (!Number.isInteger(year) || typeof content !== "string") {
    throw createError({
      statusCode: 400,
      statusMessage: "year and content are required",
    });
  }

  const updated = await updateYearlyAimRow(year, content);
  if (!updated) {
    return upsertYearlyAim(year, content);
  }
  return updated;
}

export async function getWeeklyAims(year: number): Promise<WeeklyAim[]> {
  if (!Number.isInteger(year)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Valid year is required",
    });
  }

  return findWeeklyAimsByYear(year);
}

export async function createOrSaveWeeklyAim(
  year: number,
  weeknum: number,
  aims: unknown,
): Promise<WeeklyAim> {
  if (!Number.isInteger(year) || !Number.isInteger(weeknum) || typeof aims !== "string") {
    throw createError({
      statusCode: 400,
      statusMessage: "year, weeknum, and aims are required",
    });
  }

  const existing = await findWeeklyAimByYearAndWeek(year, weeknum);
  if (existing?.id != null) {
    const updated = await updateWeeklyAimRow(existing.id, aims);
    if (updated) return updated;
  }

  return insertWeeklyAimRow(year, weeknum, aims);
}

export async function updateWeeklyAim(id: unknown, aims: unknown): Promise<WeeklyAim> {
  const validId =
    typeof id === "string"
      ? id.trim()
      : typeof id === "number" && Number.isInteger(id)
        ? id
        : null;

  if (validId == null || validId === "" || typeof aims !== "string") {
    throw createError({
      statusCode: 400,
      statusMessage: "id and aims are required",
    });
  }

  const updated = await updateWeeklyAimRow(validId, aims);
  if (!updated) {
    throw createError({
      statusCode: 404,
      statusMessage: "Weekly aim not found",
    });
  }

  return updated;
}
