import { createError, getCookie, getHeader, getRequestURL, sendRedirect } from "h3";
import { findValidUserByToken } from "../repositories/auth.repository";

const bypass = new Set([
  "/login",
  "/api/auth",
  "/api/auth/logout",
]);

export default defineEventHandler(async (event) => {
  const url = getRequestURL(event);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  if (bypass.has(path)) {
    return;
  }

  const isApi = path === "/api" || path.startsWith("/api/");
  const isPage = getHeader(event, "accept")?.includes("text/html");

  // Skip non-API, non-page requests such as JS and CSS assets.
  if (!isApi && !isPage) {
    return;
  }

  const unauthorized = () => {
    if (isApi) {
      throw createError({
        statusCode: 401,
        statusMessage: "Unauthorized",
      });
    }

    const fullPath = `${url.pathname}${url.search}`;
    const loginUrl =
      fullPath && fullPath !== "/"
        ? `/login?redirect=${encodeURIComponent(fullPath)}`
        : "/login";

    return sendRedirect(event, loginUrl, 302);
  };

  const token = getCookie(event, "session");
  if (!token) {
    return unauthorized();
  }

  const user = await findValidUserByToken(token);
  if (!user) {
    return unauthorized();
  }

  event.context.user = user;
});
