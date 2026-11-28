const bypass = new Set([
  "/login",
  "/api/auth",
]);

export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname.replace(/\/+$/, "") || "/";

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

    return sendRedirect(event, "/login", 302);
  };

  const token = getCookie(event, "session");

  if (!token) {
    return unauthorized();
  }

  const result = await pool.query(
    `
    SELECT id, username
    FROM users
    WHERE token = $1
      AND validated_date > NOW() - INTERVAL '30 days'
    `,
    [token],
  );

  if (result.rowCount === 0) {
    return unauthorized();
  }

  event.context.user = result.rows[0];
});