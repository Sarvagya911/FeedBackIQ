const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  getFeedback,
  updateFeedbackStatus,
  requestFeedback,
} = require("../controllers/feedbackController");

const router = express.Router();

// every route below runs `protect` first - no valid JWT, no access
router.get("/", protect, getFeedback);
router.patch("/:id", protect, updateFeedbackStatus);
router.post("/request", protect, requestFeedback);

module.exports = router;
