import { createError } from "h3";
import {
  findTodosByDate,
  findTodosInRange,
  updateTodoByUuid,
  upsertEmptyTodoByDate,
  upsertTodoByDate,
  type TodoRow,
} from "../repositories/todo.repository";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function assertValidDate(date: unknown, label = "date"): string {
  if (typeof date !== "string" || !DATE_PATTERN.test(date)) {
    throw createError({
      statusCode: 400,
      statusMessage: `Valid ${label} (YYYY-MM-DD) is required`,
    });
  }
  return date;
}

export async function getOrCreateDailyTodo(dateInput: unknown): Promise<TodoRow[]> {
  const date = assertValidDate(dateInput);
  const existing = await findTodosByDate(date);
  if (existing.length > 0) {
    return existing;
  }

  const created = await upsertEmptyTodoByDate(date);
  return [created];
}

export async function getTodosForRange(startInput: unknown, endInput: unknown): Promise<TodoRow[]> {
  const startDate = assertValidDate(startInput, "startDate");
  const endDate = assertValidDate(endInput, "endDate");
  return findTodosInRange(startDate, endDate);
}

export async function createOrSaveTodo(
  dateInput: unknown,
  titleInput: unknown,
  descriptionInput: unknown,
): Promise<TodoRow> {
  const date = assertValidDate(dateInput);
  const title = typeof titleInput === "string" ? titleInput : "";
  const description = typeof descriptionInput === "string" ? descriptionInput : "";
  return upsertTodoByDate(date, title, description);
}

export async function patchTodo(
  uuid: string | undefined,
  titleInput: unknown,
  descriptionInput: unknown,
): Promise<TodoRow> {
  if (!uuid) {
    throw createError({
      statusCode: 400,
      statusMessage: "Todo UUID is required",
    });
  }

  const title = typeof titleInput === "string" ? titleInput : "";
  const description = typeof descriptionInput === "string" ? descriptionInput : "";

  const updated = await updateTodoByUuid(uuid, title, description);
  if (!updated) {
    throw createError({
      statusCode: 404,
      statusMessage: "Todo not found",
    });
  }

  return updated;
}
