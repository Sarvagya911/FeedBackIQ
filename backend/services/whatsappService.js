const axios = require("axios");

// Meta's WhatsApp Cloud API endpoint. The version number (v21.0 here)
// changes over time - check developers.facebook.com for the current one.
const WHATSAPP_API_URL = `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

function isConfigured() {
  return Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
}

async function postToWhatsApp(payload) {
  try {
    const res = await axios.post(WHATSAPP_API_URL, payload, {
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
    });
    // Meta accepting the request (200) only means it was queued - it does
    // NOT guarantee delivery. Logging the response lets us see the
    // message id and any per-recipient warning Meta attaches.
    console.log("[whatsapp:sent]", JSON.stringify(res.data));
  } catch (err) {
    // Meta puts the real reason in err.response.data - axios's own
    // err.message just says "Request failed with status code ___",
    // which isn't useful on its own. Log Meta's actual error body.
    console.error("[whatsapp:error]", err.response?.data || err.message);
    throw err;
  }
}

/**
 * Sends a plain text WhatsApp message to a customer.
 * Only works if the customer has messaged this business within the last
 * 24 hours (WhatsApp calls this an open "session"). Outside that window,
 * Meta accepts the API call but silently fails to deliver it - a business
 * can't cold-message someone with freeform text.
 */
async function sendWhatsAppMessage(toPhoneNumber, text) {
  if (!isConfigured()) {
    console.log(`[whatsapp:dev-mode] Would send to ${toPhoneNumber}: "${text}"`);
    return;
  }

  await postToWhatsApp({
    messaging_product: "whatsapp",
    to: toPhoneNumber,
    type: "text",
    text: { body: text },
  });
}

/**
 * Sends the "hello_world" template - the one pre-approved template every
 * WhatsApp Business app gets by default. Use this for FIRST contact with a
 * customer, since freeform text (sendWhatsAppMessage) can't open a new
 * conversation - only continue one the customer already started.
 * Once the customer replies, a 24-hour session opens and sendWhatsAppMessage
 * will work for anything sent during that window.
 */
async function sendWhatsAppTemplate(toPhoneNumber) {
  if (!isConfigured()) {
    console.log(`[whatsapp:dev-mode] Would send hello_world template to ${toPhoneNumber}`);
    return;
  }

  await postToWhatsApp({
    messaging_product: "whatsapp",
    to: toPhoneNumber,
    type: "template",
    template: {
      name: "hello_world",
      language: { code: "en_US" },
    },
  });
}

module.exports = { sendWhatsAppMessage, sendWhatsAppTemplate };