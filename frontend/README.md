# FeedbackIQ — Frontend Dashboard

React (Vite) dashboard for the FeedbackIQ backend. Business owners log in and see
incoming WhatsApp feedback triaged by sentiment: negative feedback is stamped
`→ PRIVATE` (goes to the business, not the public), positive feedback is stamped
`→ PUBLIC`. Status can be updated (new → in progress → resolved) right from the
card, and you can trigger a "please leave feedback" WhatsApp message from the
inbox too.

## Setup

```bash
npm install
cp .env.example .env   # point at your backend if it's not on localhost:5000
npm run dev
```

Runs on http://localhost:5173 by default. Make sure your backend (`npm run dev`
in the `backend` folder) is running on the URL set in `VITE_API_URL`, and that
its CORS setup allows requests from the frontend's origin.

## Pages

- `/register`, `/login` — create a business account / sign in (JWT stored client-side)
- `/` — the inbox (protected route, redirects to `/login` if not authenticated)

## Notes

- Auth token + user info are kept in `localStorage` so a refresh doesn't log
  you out — cleared on sign out.
- The stat strip and tabs are computed client-side from whatever `GET /api/feedback`
  returns, so no backend changes are needed to use them.
- If you haven't hooked up real WhatsApp sending yet, "Request feedback" will
  still call `POST /api/feedback/request` — it'll only actually deliver once
  `whatsappService.js` is wired to Meta.
