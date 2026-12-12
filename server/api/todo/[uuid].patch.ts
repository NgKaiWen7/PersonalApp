import { getRouterParam, readBody } from "h3";
import { patchTodo } from "../../services/todo.service";

export default defineEventHandler(async (event) => {
  const uuid = getRouterParam(event, "uuid");
  const body = await readBody(event);
  return patchTodo(uuid, body?.title, body?.description);
});
