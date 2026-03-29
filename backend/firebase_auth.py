import json
import os

import firebase_admin
from dotenv import load_dotenv
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth, credentials

load_dotenv()

# ── firebase init ─────────────────────────────────────────────────────────────
# Set FIREBASE_SERVICE_ACCOUNT_JSON in .env by pasting the entire serviceAccountKey.json content

service_account_info = json.loads(os.environ["FIREBASE_SERVICE_ACCOUNT_JSON"])
cred = credentials.Certificate(service_account_info)
firebase_admin.initialize_app(cred)

# ── auth dependency ───────────────────────────────────────────────────────────

bearer_scheme = HTTPBearer()

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> dict:
    """Verify Firebase ID token sent as Bearer token from the frontend."""
    try:
        decoded = auth.verify_id_token(credentials.credentials, clock_skew_seconds=10)
        return decoded
    except Exception as e:
        print(f"[AUTH ERROR] {type(e).__name__}: {e}")
        raise HTTPException(status_code=401, detail=f"Invalid or expired token: {str(e)}")
