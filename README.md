# 🌿 Reply Right

> Rewrite emotionally charged co-parenting messages into calm, constructive communication.

**🔗 Live Demo: [https://reply-right-olive.vercel.app](https://reply-right-olive.vercel.app)**

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Backend | FastAPI (Python) |
| AI | Cohere `command-r-08-2024` |
| Auth | Firebase (Google Sign-in) |
| Database | PostgreSQL (Supabase) |
| Deploy Frontend | Vercel |
| Deploy Backend | Render |

---

## Project Structure

```
reply-right/
├── frontend/
│   ├── CalmBridge.jsx        # Main app component
│   ├── LoginScreen.jsx       # Google sign-in screen
│   ├── MessageSelector.jsx   # ToneSelector + TopicSelector components
│   ├── HistoryPanel.jsx      # Rewrite history sidebar
│   ├── constants.js          # TONES, TOPICS, color map
│   ├── useAuth.js            # Firebase Google login hook
│   ├── useHistory.js         # History CRUD hook
│   └── .env.example
│
└── backend/
    ├── main.py               # FastAPI endpoints
    ├── firebase_auth.py      # Firebase init + auth dependency
    ├── database.py           # PostgreSQL connection pool
    ├── migration.sql         # DB schema
    ├── requirements.txt
    └── .env.example
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.12
- [Cohere API key](https://dashboard.cohere.com)
- [Firebase project](https://console.firebase.google.com) with Google Sign-in enabled
- [Supabase project](https://supabase.com) for PostgreSQL

---

### Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Copy env file and fill in values
cp .env.example .env
```

`.env` file:
```
COHERE_API_KEY=...
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
DATABASE_URL=postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres
```

```bash
# Run the server
uvicorn main:app --reload
```

Backend runs at `http://localhost:8000`

---

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install firebase

# Copy env file and fill in values
cp .env.example .env
```

`.env` file:
```
VITE_API_URL=http://localhost:8000

VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

```bash
# Run the dev server
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## Firebase Setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → create a project
2. **Authentication** → **Get started** → **Sign-in method** → enable **Google**
3. **Project Settings** → **Your apps** → click **</>** → register a Web app → copy config to frontend `.env`
4. **Project Settings** → **Service Accounts** → **Generate new private key** → paste JSON content into `FIREBASE_SERVICE_ACCOUNT_JSON` env var

---

## Database Setup

1. Go to [supabase.com](https://supabase.com) → create a project
2. **SQL Editor** → paste contents of `migration.sql` → Run
3. **Connect** (top right) → **Session pooler** → copy connection string → paste into `DATABASE_URL`

---

## API Endpoints

### `POST /rewrite` 🔒
Rewrite an emotionally charged message. Requires Firebase Bearer token.

**Headers:**
```
Authorization: Bearer <firebase_id_token>
Content-Type: application/json
```

**Body:**
```json
{
  "message": "You ALWAYS cancel last minute!",
  "tone": "calm",
  "topic": "schedule"
}
```

**Tone options:** `calm` · `businesslike` · `cooperative` · `firm` · `childcentered`

**Topic options:** `schedule` · `school` · `money` · `health` · `holiday` · `rules`

**Response:** `text/plain` stream

---

### `POST /history` 🔒
Save a rewrite to PostgreSQL.

### `GET /history` 🔒
Get last 50 rewrites for the current user.

### `DELETE /history/{id}` 🔒
Delete a history entry (ownership verified).

### `GET /health`
Health check — no auth required.

```json
{ "status": "ok" }
```

---

## Deployment

### Backend → Render

1. Go to [render.com](https://render.com) → **New** → **Web Service** → connect GitHub repo
2. Configure:
   ```
   Root Directory: backend
   Runtime:        Python 3
   Build Command:  pip install -r requirements.txt
   Start Command:  uvicorn main:app --host 0.0.0.0 --port $PORT
   ```
3. Add environment variables:
   ```
   COHERE_API_KEY                = ...
   FIREBASE_SERVICE_ACCOUNT_JSON = <paste entire serviceAccountKey.json content>
   DATABASE_URL                  = <Supabase connection string>
   ```
4. Deploy → copy the service URL

---

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import GitHub repo
2. Configure:
   ```
   Root Directory:   frontend
   Framework Preset: Vite
   ```
3. Add environment variables:
   ```
   VITE_API_URL = https://your-app.onrender.com
   VITE_FIREBASE_API_KEY = ...
   (and the rest of the Firebase config)
   ```
4. Deploy

---

### Post-deploy checklist

- [ ] Add Vercel domain to Firebase → **Authentication** → **Settings** → **Authorized domains**
- [ ] Set up [cron-job.org](https://cron-job.org) to ping `/health` every 5 minutes (prevents Render cold start)

---

## Security Notes

- Never commit `serviceAccountKey.json` to GitHub — add it to `.gitignore`
- On Render, use `FIREBASE_SERVICE_ACCOUNT_JSON` env var instead of the file
- `allow_origins=["*"]` is fine for development — restrict to your Vercel domain in production
- Firebase token clock skew tolerance is set to 10 seconds to handle minor server time differences