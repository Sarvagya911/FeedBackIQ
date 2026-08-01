const axios = require("axios");

// Groq exposes an API that is compatible with OpenAI's format,
// so we just point axios at Groq's endpoint instead.
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

/**
 * Sends a customer's feedback message to Groq and asks it to return
 * structured JSON: sentiment, a short summary, and a category.
 *
 * We ask the model to ONLY return JSON (no extra words) so we can
 * parse it directly and store it in MongoDB.
 */
async function analyzeFeedback(message) {
  const prompt = `You are analyzing customer feedback for a business.
Given the customer's message below, respond with ONLY a JSON object
(no markdown, no explanation) in this exact shape:

{
  "sentiment": "positive" | "neutral" | "negative",
  "summary": "one short sentence summarizing the feedback",
  "category": "a short 1-3 word category, e.g. pricing, staff behavior, wait time, quality, other"
}

Customer message: "${message}"`;

  const response = await axios.post(
    GROQ_URL,
    {
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2, // low temperature = more consistent/predictable output
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  const rawText = response.data.choices[0].message.content.trim();

  // Strip ```json fences if the model adds them anyway, then parse
  const cleaned = rawText.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("Failed to parse Groq response as JSON:", rawText);
    // Fallback so one bad AI response doesn't crash the whole request
    return { sentiment: "neutral", summary: message.slice(0, 100), category: "uncategorized" };
  }
}

module.exports = { analyzeFeedback };
