const bypass: string[] = ["/login", "/api/auth/"];

export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname
  console.log('Path: ', path, 'Bypass: ', bypass, bypass.includes(path))
  if (bypass.includes(path)) {
    return
  }
  const token = getCookie(event, "session")
  console.log("Middle ware triggered")
  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
    })
  }

  const result = await pool.query(
    `
        SELECT id, username
        FROM users
        WHERE token = $1
          AND validated_date > NOW() - INTERVAL '30 days'
        `,
    [token],
  )

  if (result.rowCount === 0) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
    })
  }
})
