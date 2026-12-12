import { getCookie } from "h3";
import { verifySession } from "../../services/auth.service";

export default defineEventHandler(async (event) => {
  const token = getCookie(event, "session");
  return verifySession(token);
});
