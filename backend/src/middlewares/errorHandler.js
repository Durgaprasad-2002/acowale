const logger = require("../utils/logger");

exports.errorHandler = (err, req, res, next) => {
  logger.error(`${req.method} ${req.originalUrl} failed`, err);
  res.status(500).json({ error: "Internal Server Error" });
};
