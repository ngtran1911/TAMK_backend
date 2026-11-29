const pool = require("../db");
const MOVIE_COLUMNS = "id, title, director, release_year AS year";
function validateMovie(body, isStrict = true) {
  const errors = [];
  const maximumYear = new Date().getFullYear() + 5;

  // title
  if (isStrict && body.title === undefined) {
    errors.push("title is required");
  }
  if (
    body.title !== undefined &&
    (typeof body.title !== "string" || body.title.trim().length === 0)
  ) {
    errors.push("title must be a non-empty string");
  }

  // director
  if (isStrict && body.director === undefined) {
    errors.push("director is required");
  }
  if (
    body.director !== undefined &&
    (typeof body.director !== "string" || body.director.trim().length === 0)
  ) {
    errors.push("director must be a non-empty string");
  }

  // year
  if (isStrict && body.year === undefined) {
    errors.push("year is required");
  }
  if (
    body.year !== undefined &&
    (!Number.isInteger(body.year) ||
      body.year < 1888 ||
      body.year > maximumYear)
  ) {
    errors.push("year must be a valid integer");
  }

  return errors;
}
// Read the id from the URL. Returns a positive integer, or null if invalid.
function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function sendInvalidId(res) {
  return res.status(400).json({
    error: { code: "INVALID_ID", message: "id must be a positive integer" },
  });
}

function sendNotFound(res) {
  return res.status(404).json({
    error: { code: "MOVIE_NOT_FOUND", message: "Movie not found" },
  });
}

function sendValidationError(res, details) {
  return res.status(400).json({
    error: {
      code: "VALIDATION_ERROR",
      message: "Movie data is invalid",
      details,
    },
  });
}

const movieModel = require("../models/movieModel");
async function getMovies(req, res, next) {
  try {
    const { director, minYear, sortBy } = req.query;

    // minYear: must be an integer → otherwise 400
    if (minYear !== undefined && !Number.isInteger(Number(minYear))) {
      return res.status(400).json({
        error: {
          code: "INVALID_QUERY_PARAMETER",
          message: "minYear must be an integer",
        },
      });
    }

    // sortBy: only these API names are allowed → otherwise 400
    if (sortBy !== undefined && !["id", "year", "title"].includes(sortBy)) {
      return res.status(400).json({
        error: {
          code: "INVALID_QUERY_PARAMETER",
          message: "sortBy must be id, year or title",
        },
      });
    }

    const movies = await movieModel.findAll({
      director,
      minYear: minYear === undefined ? undefined : Number(minYear),
      sortBy,
    });

    res.status(200).json(movies);
  } catch (error) {
    next(error);
  }
}

async function getMovieById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (id === null) return sendInvalidId(res);

    const result = await movieModel.findById(id);

    if (result === null) return sendNotFound(res);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

async function addMovie(req, res, next) {
  try {
    const body = req.body ?? {};
    const errors = validateMovie(body, true);
    if (errors.length > 0) return sendValidationError(res, errors);

    const newMovie = await movieModel.create(body);
    res.status(201).json(newMovie);
  } catch (error) {
    next(error);
  }
}

async function replaceMovie(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (id === null) return sendInvalidId(res);

    const body = req.body ?? {};
    const errors = validateMovie(body, true);
    if (errors.length > 0) return sendValidationError(res, errors);

    const movie = await movieModel.replaced(id, body);
    // no row updated → the movie doesn't exist
    if (movie === null) return sendNotFound(res);
    res.status(200).json(movie);
  } catch (error) {
    next(error);
  }
}

async function updateMovie(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (id === null) return sendInvalidId(res);

    const body = req.body ?? {};
    const errors = validateMovie(body, false);
    if (errors.length > 0) return sendValidationError(res, errors);

    // empty body (or only unknown fields) → nothing to update
    if (
      body.title === undefined &&
      body.director === undefined &&
      body.year === undefined
    ) {
      return sendValidationError(res, [
        "at least one of title, director or year is required",
      ]);
    }

    const movie = await movieModel.update(id, body);
    if (movie === null) return sendNotFound(res);
    res.status(200).json(movie);
  } catch (error) {
    next(error);
  }
}

async function deleteMovie(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (id === null) return sendInvalidId(res);
    const deleted = await movieModel.remove(id);
    if (!deleted) return sendNotFound(res);

    res.status(204).send(); // no JSON body with 204
  } catch (error) {
    next(error);
  }
}
module.exports = {
  getMovieById,
  getMovies,
  addMovie,
  replaceMovie,
  updateMovie,
  deleteMovie,
};
