import { ApiError } from "../utils/ApiError.js";

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode;
  let message = err.message;
  let errors = err.errors;

  if (!(err instanceof ApiError)) {
    statusCode = Number(err.statusCode) || 500;
    message = err.message || "Internal Server Error";
    errors = [];
  }

  const payload = {
    success: false,
    statusCode,
    message,
    errors: errors || [],
    data: null,
    ...(process.env.NODE_ENV === "development" && err.stack ? { stack: err.stack } : {}),
  };

  res.status(statusCode).json(payload);
};

export { errorHandler };
