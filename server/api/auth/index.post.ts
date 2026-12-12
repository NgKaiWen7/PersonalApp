import { readBody, setCookie } from "h3";
import { authenticateUser, SESSION_MAX_AGE_SECONDS } from "../../services/auth.service";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const token = await authenticateUser(body?.username, body?.password);

  setCookie(event, "session", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return { success: true };
});
