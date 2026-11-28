export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const bookId = String(body.book_id ?? "").trim();
    const bookColumn = bookId ? ", study_source_id" : "";
    const bookValue = bookId ? ", $4" : "";
    const values = bookId
        ? [
              body.title ?? "",
              body.category ?? "",
              body.content ?? "",
              bookId,
          ]
        : [
              body.title ?? "",
              body.category ?? "",
              body.content ?? "",
          ];
          try {

              const result = await pool2.query(
                  `
                  INSERT INTO notes (
                      title,
                      category,
                      content${bookColumn}
                  )
                  VALUES ($1, $2, $3${bookValue})
                  RETURNING
                      id,
                      title,
                      category,
                      content,
                      last_edited_date
                  `,
                  values,
              );
              return result.rows[0];
          }catch (err){
             console.error('Unknown error:', err);
          }

});
