const Feedback = require("../models/Feedback");
const User = require("../models/User");
const { sendWhatsAppTemplate } = require("../services/whatsappService");

// GET /api/feedback  - list all feedback for the logged-in business
// Supports optional ?sentiment=negative or ?routedTo=private filters
async function getFeedback(req, res) {
  try {
    const filter = { business: req.userId };
    if (req.query.sentiment) filter.sentiment = req.query.sentiment;
    if (req.query.routedTo) filter.routedTo = req.query.routedTo;

    const feedback = await Feedback.find(filter).sort({ createdAt: -1 });
    res.json(feedback);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

// PATCH /api/feedback/:id  - mark an issue as in_progress / resolved
async function updateFeedbackStatus(req, res) {
  try {
    const { status } = req.body;
    const feedback = await Feedback.findOneAndUpdate(
      { _id: req.params.id, business: req.userId },
      { status },
      { new: true }
    );
    if (!feedback) return res.status(404).json({ message: "Feedback not found" });
    res.json(feedback);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

// POST /api/feedback/request
// Business manually triggers a "please leave feedback" WhatsApp message.
// Uses the pre-approved "hello_world" template since this is first contact -
// WhatsApp requires a template for any message that isn't a reply to the
// customer within an existing 24-hour session. Once the customer replies,
// your webhook receives it and this restriction no longer applies to them.
// (in production this would be triggered automatically after an appointment,
// e.g. from a booking system webhook)
async function requestFeedback(req, res) {
  try {
    const { customerPhone } = req.body;
    await sendWhatsAppTemplate(customerPhone);
    res.json({ message: "Feedback request sent" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { getFeedback, updateFeedbackStatus, requestFeedback };