const express = require("express");
const router = express.Router();
const feedbackController = require("../controllers/feedbackController");
const { validateFeedback } = require("../middlewares/validation");
const { addClient } = require("../services/sseManager");

router.post("/", validateFeedback, feedbackController.submitFeedback);
router.get("/", feedbackController.getFeedbacks);
router.get("/analytics", feedbackController.getAnalytics);

router.get("/stream", (req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "Access-Control-Allow-Origin": "*",
  });
  res.write("data: connected\n\n");
  addClient(res);
});

module.exports = router;
