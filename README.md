# 🌿 Reply Right

> Rewrite emotionally charged co-parenting messages into calm, constructive communication.

## 🔗 Demo
[Live Demo](https://reply-right-olive.vercel.app/)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Backend | FastAPI (Python) |
| AI | Cohere `command-r-08-2024` |
| Auth | Firebase (Google Sign-in) |
| Deploy Frontend | Vercel |
| Deploy Backend | Render |

---

## Project Structure

```
reply-right/
├── frontend/
│   ├── CalmBridge.jsx        # Main app component
│   ├── MessageSelector.jsx   # ToneSelector + TopicSelector components
│   ├── constants.js          # TONES, TOPICS, color map
│   ├── useAuth.js            # Firebase Google login hook
│   └── .env.example
│
└── backend/
    ├── main.py               # FastAPI endpoints
    ├── firebase_auth.py      # Firebase init + auth dependency
    ├── requirements.txt
    └── .env.example
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.10+
- [Cohere API key](https://dashboard.cohere.com)
- [Firebase project](https://console.firebase.google.com) with Google Sign-in enabled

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
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
```

> Download `serviceAccountKey.json` from Firebase Console → Project Settings → Service Accounts → Generate new private key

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

> Get Firebase config from Firebase Console → Project Settings → Your apps → Web app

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
4. **Project Settings** → **Service Accounts** → **Generate new private key** → save as `serviceAccountKey.json` in `backend/`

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
   ```
4. Deploy → copy the service URL (e.g. `https://calmbridge-api.onrender.com`)

---

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import GitHub repo
2. Configure:
   ```
   Root Directory:   frontend
   Framework Preset: Vite
   ```
3. Add environment variables (same as `.env` but with production values):
   ```
   VITE_API_URL = https://calmbridge-api.onrender.com
   VITE_FIREBASE_API_KEY = ...
   (and the rest of the Firebase config)
   ```
4. Deploy → copy the Vercel URL (e.g. `https://calmbridge.vercel.app`)

---

### Post-deploy: Add Vercel domain to Firebase

Firebase Console → **Authentication** → **Settings** → **Authorized domains** → **Add domain** → paste your Vercel URL

---

## Security Notes

- `serviceAccountKey.json` is in `.gitignore` — never commit it to GitHub
- On Render, use `FIREBASE_SERVICE_ACCOUNT_JSON` env var instead of the file
- `allow_origins=["*"]` is fine for development — restrict to your Vercel domain in production