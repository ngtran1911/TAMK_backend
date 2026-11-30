function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function sendInvalidId(res) {
  return res.status(400).json({
    error: { code: "INVALID_ID", message: "id must be a positive integer" },
  });
}
function validateMovieId(req, res, next) {
  const id = parseId(req.params.id);
  if (id === null) return sendInvalidId(res);

  res.locals.movieId = id;
  next();
}

module.exports = { validateMovieId };
