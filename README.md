# FeedbackIQ

WhatsApp feedback triage tool for small businesses. Customer replies are analyzed for sentiment and routed automatically — negative feedback goes to the business privately, positive feedback is flagged for public use — so bad experiences get handled before they become bad reviews.

## Structure

- `backend/` — Node/Express API, MongoDB, Groq sentiment analysis, WhatsApp webhook
- `frontend/` — React (Vite) dashboard for triaging feedback

## Running locally

**Backend**
```bash
cd backend
npm install
cp .env.example .env   # fill in Mongo URI, JWT secret, Groq key
npm run dev
```

**Frontend**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Backend runs on `http://localhost:5000`, frontend on `http://localhost:5173`.

## Status

- ✅ Auth (register/login/JWT)
- ✅ WhatsApp webhook → Groq sentiment analysis → business routing
- ✅ React dashboard (triage inbox, status updates, feedback requests)
- ⏳ Real WhatsApp sending (pending Meta Business API approval)