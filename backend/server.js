require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const webhookRoutes = require("./routes/webhookRoutes");

const app = express();

app.use(cors()); // allows the React frontend (different port) to call this API
app.use(express.json()); // lets us read JSON bodies from requests as req.body

// Route groups - each prefix hands off to its own router file
app.use("/api/auth", authRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/webhook", webhookRoutes); // this exact path is what you'll register with Meta

app.get("/", (req, res) => res.send("FeedbackIQ API is running"));

const PORT = process.env.PORT || 5000;

// Connect to MongoDB first, THEN start listening for requests.
// (No point accepting requests if the DB isn't ready.)
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
