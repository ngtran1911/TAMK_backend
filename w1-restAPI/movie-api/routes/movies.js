const express = require("express");
const router = express.Router();

const movieController = require("../controllers/movieController");
const { validateMovieId } = require("../middleware/validateMovieid");
const { validateMovie } = require("../middleware/validateMovie");
const {
  movieCreateSchema,
  movieUpdateSchema,
} = require("../validation/movieValidation");
const { authentication } = require("../middleware/authenticate");
const { authorize } = require("../middleware/authorize");

router.get("/", movieController.getMovies);

router.get("/:id", validateMovieId, movieController.getMovieById);

router.post(
  "/",
  authentication,
  validateMovie(movieCreateSchema),
  movieController.addMovie,
);

router.put(
  "/:id",
  authentication,
  validateMovieId,
  validateMovie(movieCreateSchema),
  movieController.replaceMovie,
);

router.patch(
  "/:id",
  authentication,
  validateMovieId,
  validateMovie(movieUpdateSchema),
  movieController.updateMovie,
);

router.delete(
  "/:id",
  authentication,
  authorize("admin"),
  validateMovieId,
  movieController.deleteMovie,
);

module.exports = router;
