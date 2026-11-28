const pool = require("../db");
const MOVIE_COLUMNS = "id, title, director, release_year AS year";

async function replaced(id, movie) {
  const { title, director, year } = movie;
  const { rows } = await pool.query(
    `UPDATE movies
       SET title = $1, director = $2, release_year = $3
       WHERE id = $4
       RETURNING ${MOVIE_COLUMNS}`,
    [title, director, year, id],
  );
  return rows[0] ?? null;
}
async function update(id, updates) {
  // allow-list: API field name → database column name.
  // Only these server-defined names can become part of the SQL text.
  const allowedFields = {
    title: "title",
    director: "director",
    year: "release_year",
  };

  const setClauses = []; // e.g. "release_year = $1"
  const values = [];

  for (const [field, column] of Object.entries(allowedFields)) {
    if (updates[field] !== undefined) {
      values.push(updates[field]);
      setClauses.push(`${column} = $${values.length}`);
    }
  }
  values.push(id);
  const { rows } = await pool.query(
    `UPDATE movies
       SET ${setClauses.join(", ")}
       WHERE id = $${values.length}
       RETURNING ${MOVIE_COLUMNS}`,
    values,
  );
  return rows[0] ?? null;
}

async function remove(id) {
  const { rows } = await pool.query(
    `DELETE FROM movies
       WHERE id = $1
       RETURNING id`,
    [id],
  );
  // Returns true if a row was deleted, false if the id didn't exist.
  return rows.length > 0;
}
module.exports = { replaced, update, remove };
