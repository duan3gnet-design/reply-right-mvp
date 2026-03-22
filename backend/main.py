from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from dotenv import load_dotenv
import cohere
import os

from firebase_auth import get_current_user

app = FastAPI(title="CalmBridge API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── cohere client ─────────────────────────────────────────────────────────────

load_dotenv()
client = cohere.ClientV2(api_key=os.getenv("COHERE_API_KEY"))

# ── tone / topic maps ────────────────────────────────────────────────────────

TONE_PROMPTS: dict[str, str] = {
    "calm": "calm, neutral, and clear — removing all emotional charge while preserving the core message",
    "businesslike": "brief, factual, and business-like — as if communicating with a professional colleague about logistics",
    "cooperative": "cooperative and solution-focused — emphasizing collaboration and shared goals around the children",
    "firm": "firm and assertive but respectful — clearly stating needs and boundaries without aggression",
    "childcentered": "child-centered — always framing the message around what is best for the children, avoiding any adult conflict language",
}

TOPIC_CONTEXT: dict[str, str] = {
    "schedule": "scheduling, pickups, or drop-offs",
    "school": "school, homework, or extracurricular activities",
    "money": "child support, shared expenses, or financial matters",
    "health": "health, medical appointments, or wellbeing of the children",
    "holiday": "holiday schedules, vacations, or special occasions",
    "rules": "household rules, routines, or boundaries",
}


# ── request schema ───────────────────────────────────────────────────────────

class RewriteRequest(BaseModel):
    message: str
    tone: str = "calm"
    topic: str = ""


# ── endpoints ─────────────────────────────────────────────────────────────────

@app.post("/rewrite")
async def rewrite(
    req: RewriteRequest,
    user: dict = Depends(get_current_user),  # 🔒 requires valid Firebase token
):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="message cannot be empty")

    tone_prompt = TONE_PROMPTS.get(req.tone, TONE_PROMPTS["calm"])
    topic_ctx = f" The topic is about {TOPIC_CONTEXT[req.topic]}." if req.topic in TOPIC_CONTEXT else ""

    system_prompt = "You are an expert co-parenting communication coach. Output ONLY the rewritten message, nothing else."

    user_prompt = (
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


@app.get("/health")
async def health():
    return {"status": "ok"}