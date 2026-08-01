# FeedbackIQ - Backend

AI-powered feedback collection over WhatsApp. Customers reply to a WhatsApp
message after their appointment; an LLM (Groq/Llama 3.3) classifies the
sentiment, summarizes it, and routes it either to public reviews (positive)
or a private dashboard for the business to resolve (negative/neutral).

## How a message flows through the system

1. Business sends (or manually triggers, for now) a WhatsApp message asking
   for feedback -> `services/whatsappService.js`
2. Customer replies on WhatsApp -> Meta forwards it to our server via a
   webhook -> `controllers/webhookController.js` (`receiveMessage`)
3. We send the raw text to Groq and ask for structured JSON back
   (sentiment / summary / category) -> `services/groqService.js`
4. Based on sentiment, we decide `routedTo: "public"` or `"private"` and
   save the result in MongoDB -> `models/Feedback.js`
5. Business logs into the dashboard (JWT-protected) and sees the feedback,
   filterable by sentiment/routing -> `controllers/feedbackController.js`

## Setup

```bash
cp .env.example .env
# fill in MONGO_URI, JWT_SECRET, GROQ_API_KEY, WHATSAPP_* values
npm install
npm run dev
```

## Getting the missing pieces

- **MONGO_URI**: free cluster at cloud.mongodb.com (MongoDB Atlas)
- **GROQ_API_KEY**: console.groq.com -> API Keys
- **WHATSAPP_TOKEN / WHATSAPP_PHONE_NUMBER_ID**: developers.facebook.com ->
  your app -> WhatsApp -> API Setup (sandbox/test mode is free)
- **WHATSAPP_VERIFY_TOKEN**: any string you make up yourself - you'll enter
  this same value in Meta's webhook config screen

## Registering the webhook with Meta

Once deployed somewhere with a public URL (e.g. Render, Railway, or ngrok
for local testing):

1. In your Meta app dashboard -> WhatsApp -> Configuration
2. Callback URL: `https://your-domain.com/webhook`
3. Verify token: same value as `WHATSAPP_VERIFY_TOKEN` in your `.env`
4. Subscribe to the `messages` field

## API Endpoints

| Method | Path                    | Auth | Purpose                          |
|--------|--------------------------|------|-----------------------------------|
| POST   | /api/auth/register       | No   | Create a business account         |
| POST   | /api/auth/login          | No   | Log in, get a JWT                 |
| GET    | /api/feedback            | Yes  | List feedback (filter by ?sentiment=, ?routedTo=) |
| PATCH  | /api/feedback/:id        | Yes  | Update status (new/in_progress/resolved) |
| POST   | /api/feedback/request    | Yes  | Manually send a feedback request  |
| GET/POST | /webhook                | No*  | Called by Meta, not the frontend  |

*Protected by Meta's own verify-token handshake instead of JWT.
