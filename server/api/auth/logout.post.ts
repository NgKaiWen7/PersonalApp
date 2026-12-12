import { deleteCookie, getCookie } from "h3";
import { logoutUser } from "../../services/auth.service";

export default defineEventHandler(async (event) => {
  const token = getCookie(event, "session");
  await logoutUser(token);
  deleteCookie(event, "session", { path: "/" });
  return { success: true };
});
