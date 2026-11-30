// error handler for invalid jsonand global errror handler
function errorHandler(err, req, res, next) {
  console.error(err);
  res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected server error occurred",
    },
  });
}
module.exports = { errorHandler };
