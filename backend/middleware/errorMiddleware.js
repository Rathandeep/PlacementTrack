
const DB_ERROR_NAMES = new Set([
  "MongoError",
  "MongoServerError",
  "MongoNetworkError",
  "MongoDatabaseError",
  "MongooseError"
]);

const errorMiddleware = (err, req, res, next) => {
  // Log full detail on the server; clients receive safe messages only.
  console.error(err.stack || err.message);

  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid application ID"
    });
  }

  if (DB_ERROR_NAMES.has(err.name) || typeof err.code === "number") {
    return res.status(500).json({
      success: false,
      message: "Database error"
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
};

export default errorMiddleware;
