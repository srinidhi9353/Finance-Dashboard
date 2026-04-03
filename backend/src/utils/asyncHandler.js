const asyncHandler = (requestHandler) => {
  return (req, res, next) => {
    if (typeof next !== "function") {
      throw new TypeError(
        "asyncHandler: next is not a function — use this only as Express middleware"
      );
    }
    Promise.resolve(requestHandler(req, res, next)).catch((err) => next(err));
  };
};

export { asyncHandler };
