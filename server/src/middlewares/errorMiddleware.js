const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;

  let message = err.message || "INTERNAL SERVER ERROR";

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = err.message;
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID";
  }

  
  if (err.code === 11000) {
    statusCode = 409;
    message = "Resource already exists";
  }

  if (statusCode >= 500) {
    message = "Internal server error";
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

export default errorMiddleware;
