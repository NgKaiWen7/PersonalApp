export default defineEventHandler(async (event) => {
  const uuid = getRouterParam(event, "uuid");
  if (!uuid) {
    throw createError({
      statusCode: 400,
      statusMessage: "Missing note UUID",
    });
  }
  const body = await readBody(event);
  const result = await pool2.query(
    `
        UPDATE notes
        SET
            title = $1,
            content = $2
        WHERE id = $3
        RETURNING id, title, category, content
        `,
    [body.title, body.content, uuid],
  );

  if (result.rows.length === 0) {
    throw createError({
      statusCode: 404,
      statusMessage: "Note not found",
    });
  }
  return result.rows[0];
});
