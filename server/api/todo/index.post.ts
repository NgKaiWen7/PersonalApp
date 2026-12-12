import { readBody } from "h3";
import { createOrSaveTodo } from "../../services/todo.service";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  return createOrSaveTodo(body?.date, body?.title, body?.description);
});
