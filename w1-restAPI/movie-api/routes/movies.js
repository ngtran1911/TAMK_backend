const express = require("express");
const router = express.Router();

const movieController = require("../controllers/movieController");
const { validateMovieId } = require("../middleware/validateMovieid");
const { validateMovie } = require("../middleware/validateMovie");
const {
  movieCreateSchema,
  movieUpdateSchema,
} = require("../validation/movieValidation");
router.get("/", movieController.getMovies);

router.get("/:id", validateMovieId, movieController.getMovieById);

router.post("/", validateMovie(movieCreateSchema), movieController.addMovie);

router.put(
  "/:id",
  validateMovieId,
  validateMovie(movieCreateSchema),
  movieController.replaceMovie,
);

router.patch(
  "/:id",
  validateMovieId,
  validateMovie(movieUpdateSchema),
  movieController.updateMovie,
);

router.delete("/:id", validateMovieId, movieController.deleteMovie);

module.exports = router;
