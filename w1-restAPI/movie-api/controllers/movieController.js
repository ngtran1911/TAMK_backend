const movieModel = require("../models/movieModel");

function sendNotFound(res) {
  return res.status(404).json({
    error: { code: "MOVIE_NOT_FOUND", message: "Movie not found" },
  });
}
async function getMovies(req, res) {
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
}

async function getMovieById(req, res) {
  const id = res.locals.movieId;

  const movie = await movieModel.findById(id);

  if (movie === null) return sendNotFound(res);
  res.status(200).json(movie);
}

// req.body was already validated and cleaned by the Joi middleware
async function addMovie(req, res) {
  const newMovie = await movieModel.create(req.body);
  res.location(`/movies/${newMovie.id}`); // where the new movie can be found
  res.status(201).json(newMovie);
}

async function replaceMovie(req, res) {
  const id = res.locals.movieId;

  const movie = await movieModel.replaced(id, req.body);
  // no row updated → the movie doesn't exist
  if (movie === null) return sendNotFound(res);
  res.status(200).json(movie);
}

async function updateMovie(req, res) {
  const id = res.locals.movieId;

  const movie = await movieModel.update(id, req.body);
  if (movie === null) return sendNotFound(res);
  res.status(200).json(movie);
}

async function deleteMovie(req, res) {
  const id = res.locals.movieId;

  const deleted = await movieModel.remove(id);
  if (!deleted) return sendNotFound(res);

  res.status(204).send(); // no JSON body with 204
}

module.exports = {
  getMovieById,
  getMovies,
  addMovie,
  replaceMovie,
  updateMovie,
  deleteMovie,
};
