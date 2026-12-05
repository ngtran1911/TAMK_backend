const pool = require("../config/db");
const MOVIE_COLUMNS = "id, title, director, release_year AS year";
async function findAll(filters) {
  const { director, minYear, sortBy } = filters;

  const conditions = []; // WHERE parts, e.g. "release_year >= $1"
  const values = []; // values for the $1, $2… placeholders

  // director: case-insensitive, partial match ("nolan" matches "Christopher Nolan")
  if (director !== undefined) {
    values.push(`%${director}%`);
    conditions.push(`director ILIKE $${values.length}`);
  }

  // minYear: already checked and converted to a number by the controller
  if (minYear !== undefined) {
    values.push(minYear);
    conditions.push(`release_year >= $${values.length}`);
  }

  // sortBy → database column (allow-list). Default: id
  const sortColumns = {
    id: "id",
    year: "release_year",
    title: "title",
  };
  const orderBy = sortColumns[sortBy] ?? "id";

  const where =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const { rows } = await pool.query(
    `SELECT ${MOVIE_COLUMNS}
     FROM movies
     ${where}
     ORDER BY ${orderBy}`,
    values,
  );

  return rows; // array, maybe empty
}
async function findById(id) {
  const { rows } = await pool.query(
    `SELECT ${MOVIE_COLUMNS}
       FROM movies
       WHERE id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

async function create(movie) {
  const { title, director, year } = movie;
  const { rows } = await pool.query(
    `INSERT INTO movies (title, director, release_year)
       VALUES ($1, $2, $3)
       RETURNING ${MOVIE_COLUMNS}`,
    [title, director, year],
  );
  return rows[0] ?? null;
}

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
module.exports = { findAll, findById, create, replaced, update, remove };
