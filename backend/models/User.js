const mongoose = require("mongoose");

// A "schema" is just a blueprint that describes what fields
// a document in this MongoDB collection will have.
const userSchema = new mongoose.Schema(
  {
    businessName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // stored as a bcrypt hash, never plain text
    whatsappBusinessNumber: { type: String }, // the number customers message (human-readable)
    whatsappPhoneNumberId: { type: String }, // Meta's internal ID for that number - used to match incoming webhook messages to this business
  },
  { timestamps: true } // adds createdAt / updatedAt automatically
);

// "User" here becomes the MongoDB collection name "users" (mongoose lowercases + pluralizes it)
module.exports = mongoose.model("User", userSchema);
