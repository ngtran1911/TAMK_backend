function asyncHandler(handler) {
  return (req, res, next) => {
    const promise = handler(req, res, next);
    promise.catch(next);
  };
}
module.exports = asyncHandler;
