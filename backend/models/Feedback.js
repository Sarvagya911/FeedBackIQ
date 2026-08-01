const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    // which business this feedback belongs to
    business: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    customerPhone: { type: String, required: true },
    rawMessage: { type: String, required: true }, // exactly what the customer typed

    // ---- filled in by Groq after analysis ----
    sentiment: { type: String, enum: ["positive", "neutral", "negative"], default: null },
    summary: { type: String, default: null },
    category: { type: String, default: null }, // e.g. "pricing", "staff behavior", "wait time"

    // routing decision based on sentiment
    routedTo: { type: String, enum: ["public", "private", "pending"], default: "pending" },

    status: { type: String, enum: ["new", "in_progress", "resolved"], default: "new" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);
