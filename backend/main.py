import os
from contextlib import asynccontextmanager

import cohere
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from database import Database, get_db
from firebase_auth import get_current_user

load_dotenv()

# ── lifespan ──────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    get_db().connect()
    yield
    get_db().disconnect()

app = FastAPI(title="Reply Right API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── cohere client ─────────────────────────────────────────────────────────────

client = cohere.ClientV2(api_key=os.getenv("COHERE_API_KEY"))

# ── tone / topic maps ─────────────────────────────────────────────────────────

TONE_PROMPTS: dict[str, str] = {
    "calm":          "calm, neutral, and clear — removing all emotional charge while preserving the core message",
    "businesslike":  "brief, factual, and business-like — as if communicating with a professional colleague about logistics",
    "cooperative":   "cooperative and solution-focused — emphasizing collaboration and shared goals around the children",
    "firm":          "firm and assertive but respectful — clearly stating needs and boundaries without aggression",
    "childcentered": "child-centered — always framing the message around what is best for the children, avoiding any adult conflict language",
}

TOPIC_CONTEXT: dict[str, str] = {
    "schedule": "scheduling, pickups, or drop-offs",
    "school":   "school, homework, or extracurricular activities",
    "money":    "child support, shared expenses, or financial matters",
    "health":   "health, medical appointments, or wellbeing of the children",
    "holiday":  "holiday schedules, vacations, or special occasions",
    "rules":    "household rules, routines, or boundaries",
}

# ── request schemas ───────────────────────────────────────────────────────────

class RewriteRequest(BaseModel):
    message: str
    tone:    str = "calm"
    topic:   str = ""

class SaveHistoryRequest(BaseModel):
    original:  str
    rewritten: str
    tone:      str = "calm"
    topic:     str = ""

# ── endpoints ─────────────────────────────────────────────────────────────────

@app.post("/rewrite")
async def rewrite(
    req:  RewriteRequest,
    user: dict = Depends(get_current_user),
):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="message cannot be empty")

    tone_prompt = TONE_PROMPTS.get(req.tone, TONE_PROMPTS["calm"])
    topic_ctx   = f" The topic is about {TOPIC_CONTEXT[req.topic]}." if req.topic in TOPIC_CONTEXT else ""

    system_prompt = "You are an expert co-parenting communication coach. Output ONLY the rewritten message, nothing else."
    user_prompt   = (
        f"Rewrite the following emotionally charged message with a {tone_prompt} tone.{topic_ctx}\n\n"
        f"Rules:\n"
        f"- Preserve the core request or information\n"
        f'- Remove blame, accusations, all-or-nothing language ("always", "never"), passive aggression, and hostility\n'
        f"- Do not add information that wasn't in the original\n"
        f"- Keep it concise and natural — not robotic\n\n"
        f'Original message:\n"{req.message.strip()}"'
    )

    async def token_stream():
        stream = client.chat_stream(
            model="command-r-08-2024",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user",   "content": user_prompt},
            ],
        )
        for event in stream:
            if event.type == "content-delta":
                token = event.delta.message.content.text
                if token:
                    yield token

    return StreamingResponse(token_stream(), media_type="text/plain")


@app.post("/history", status_code=201)
async def save_history(
    req:  SaveHistoryRequest,
    user: dict = Depends(get_current_user),
    db:   Database = Depends(get_db),
):
    row = db.fetchrow(
        """
        INSERT INTO history (uid, original, rewritten, tone, topic)
        VALUES (%s, %s, %s, %s, %s)
        RETURNING id, created_at
        """,
        user["uid"], req.original, req.rewritten, req.tone, req.topic,
    )
    return {"id": str(row["id"]), "createdAt": row["created_at"].isoformat()}


@app.get("/history")
async def get_history(
    user: dict = Depends(get_current_user),
    db:   Database = Depends(get_db),
):
    rows = db.fetch(
        """
        SELECT id, original, rewritten, tone, topic, created_at
        FROM history
        WHERE uid = %s
        ORDER BY created_at DESC
        LIMIT 50
        """,
        user["uid"],
    )
    return [
        {
            "id":        str(r["id"]),
            "original":  r["original"],
            "rewritten": r["rewritten"],
            "tone":      r["tone"],
            "topic":     r["topic"],
            "createdAt": r["created_at"].isoformat(),
        }
        for r in rows
    ]


@app.delete("/history/{item_id}")
async def delete_history(
    item_id: str,
    user:    dict = Depends(get_current_user),
    db:      Database = Depends(get_db),
):
    result = db.execute(
        "DELETE FROM history WHERE id = %s AND uid = %s",
        int(item_id), user["uid"],
    )
    if result == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"status": "deleted"}


@app.get("/health")
async def health():
    return {"status": "ok"}
