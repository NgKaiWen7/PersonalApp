import { getQuery } from "h3";
import { getOrCreateDailyTodo, getTodosForRange } from "../../services/todo.service";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  if (query.startDate && query.endDate) {
    return getTodosForRange(query.startDate, query.endDate);
  }
  return getOrCreateDailyTodo(query.date);
});
