require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
  quiet: true,
});
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const prisma = require("./config/database");
const feedbackRoutes = require("./routes/feedbackRoutes");
const { errorHandler } = require("./middlewares/errorHandler");
const { requestLogger } = require("./middlewares/requestLogger");
const logger = require("./utils/logger");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(requestLogger);

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { error: "Too many submissions, please try again later." },
});

app.use("/api/feedback", (req, res, next) => {
  if (req.method === "POST") {
    return submitLimiter(req, res, next);
  }
  next();
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date() });
});

app.use("/api/feedback", feedbackRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5001;

prisma
  .$connect()
  .then(() => {
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    logger.error("Unable to connect to the database", err);
    process.exit(1);
  });
