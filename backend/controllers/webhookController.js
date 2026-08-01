const Feedback = require("../models/Feedback");
const User = require("../models/User");
const { analyzeFeedback } = require("../services/groqService");

/**
 * Meta calls this with a GET request ONCE, when you first connect your
 * webhook URL in the developer dashboard, to prove you own the endpoint.
 * We just have to echo back their "challenge" value if the verify token matches.
 */
function verifyWebhook(req, res) {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
}

/**
 * Meta calls this with a POST request every time a customer sends a
 * WhatsApp message to your business number. This is where the real
 * pipeline runs: receive -> analyze with Groq -> route -> save.
 */
async function receiveMessage(req, res) {
  try {
    // Meta's payload is deeply nested - this pulls out the actual message.
    const entry = req.body.entry?.[0];
    const change = entry?.changes?.[0];
    const message = change?.value?.messages?.[0];

    if (!message) {
      // could be a "status update" (delivered/read) rather than a real message
      return res.sendStatus(200);
    }

    const fromPhone = message.from;
    const text = message.text?.body;
    if (!text) return res.sendStatus(200);

    // Meta tells us which of OUR WhatsApp numbers this message was sent to,
// via metadata.phone_number_id. We match that against the business that
// registered with that same ID, so feedback lands on the right dashboard.
const phoneNumberId = change?.value?.metadata?.phone_number_id;

let business = null;

// Only try to match by phone_number_id if Meta actually sent one.
// (Skipping this when phoneNumberId is undefined avoids a Mongoose gotcha:
// querying with an undefined value silently strips that field from the
// filter, turning it into an unfiltered findOne() that grabs the wrong doc.)
if (phoneNumberId) {
  business = await User.findOne({ whatsappPhoneNumberId: phoneNumberId });
}

// Fallback for local testing before you have a real WhatsApp phone_number_id
// wired up: if no business matches, just use the most recently created one.
if (!business) {
  business = await User.findOne().sort({ createdAt: -1 });
  console.warn(
    "No business matched phone_number_id:", phoneNumberId,
    "- falling back to most recent business. Set whatsappPhoneNumberId on the User once real WhatsApp IDs are available."
  );
}

    const analysis = await analyzeFeedback(text);

    const routedTo = analysis.sentiment === "positive" ? "public" : "private";

    const feedback = await Feedback.create({
      business: business?._id,
      customerPhone: fromPhone,
      rawMessage: text,
      sentiment: analysis.sentiment,
      summary: analysis.summary,
      category: analysis.category,
      routedTo,
    });

    console.log("New feedback processed:", feedback._id);
    res.sendStatus(200); // Meta just needs a 200 to know we received it
  } catch (err) {
    console.error("Webhook error:", err.message);
    res.sendStatus(500);
  }
}

module.exports = { verifyWebhook, receiveMessage };
