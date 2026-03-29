from unittest.mock import MagicMock, patch

import pytest
from fastapi import HTTPException

from main import app


def unauth_override():
    async def _raise():
        raise HTTPException(status_code=401, detail="Invalid token")
    return _raise


# ── /health ───────────────────────────────────────────────────────────────────

class TestHealth:
    async def test_returns_ok(self, client):
        res = await client.get("/health")
        assert res.status_code == 200
        assert res.json() == {"status": "ok"}


# ── /rewrite ──────────────────────────────────────────────────────────────────

def make_stream_event(text: str):
    event = MagicMock()
    event.type = "content-delta"
    event.delta.message.content.text = text
    return event

def make_cohere_stream(chunks: list[str]):
    return [make_stream_event(c) for c in chunks]


class TestRewrite:
    @pytest.fixture(autouse=True)
    def patch_cohere(self):
        from main import client as cohere_client
        with patch.object(
            cohere_client, "chat_stream",
            return_value=make_cohere_stream(["I would", " appreciate", " more notice."]),
        ) as mock:
            self.cohere_mock = mock
            yield mock

    async def test_streams_rewritten_text(self, client, auth_headers):
        res = await client.post("/rewrite", json={
            "message": "You ALWAYS cancel last minute!!",
            "tone":    "calm",
            "topic":   "",
        }, headers=auth_headers)

        assert res.status_code == 200
        assert res.text == "I would appreciate more notice."

    async def test_default_tone_is_calm(self, client, auth_headers):
        await client.post("/rewrite", json={
            "message": "You never listen to me",
        }, headers=auth_headers)

        call_args = self.cohere_mock.call_args
        prompt    = call_args.kwargs["messages"][1]["content"]
        assert "calm" in prompt.lower()

    async def test_tone_prompt_is_applied(self, client, auth_headers):
        await client.post("/rewrite", json={
            "message": "You never pick them up on time",
            "tone":    "firm",
        }, headers=auth_headers)

        prompt = self.cohere_mock.call_args.kwargs["messages"][1]["content"]
        assert "firm" in prompt.lower()

    async def test_topic_context_is_injected(self, client, auth_headers):
        await client.post("/rewrite", json={
            "message": "You always miss their appointments",
            "tone":    "calm",
            "topic":   "health",
        }, headers=auth_headers)

        prompt = self.cohere_mock.call_args.kwargs["messages"][1]["content"]
        assert "health" in prompt.lower()

    async def test_unknown_topic_is_ignored(self, client, auth_headers):
        res = await client.post("/rewrite", json={
            "message": "Test message here",
            "tone":    "calm",
            "topic":   "nonexistent",
        }, headers=auth_headers)

        assert res.status_code == 200

    async def test_empty_message_returns_400(self, client, auth_headers):
        res = await client.post("/rewrite", json={
            "message": "   ",
            "tone":    "calm",
        }, headers=auth_headers)

        assert res.status_code == 400
        assert "empty" in res.json()["detail"].lower()

    async def test_missing_message_returns_422(self, client, auth_headers):
        res = await client.post("/rewrite", json={
            "tone": "calm",
        }, headers=auth_headers)

        assert res.status_code == 422

    async def test_no_auth_returns_401(self, client):
        from firebase_auth import get_current_user
        app.dependency_overrides[get_current_user] = unauth_override()
        try:
            res = await client.post("/rewrite", json={"message": "test"})
            assert res.status_code in (401, 403)
        finally:
            app.dependency_overrides.pop(get_current_user, None)

    async def test_skips_empty_tokens_in_stream(self, client, auth_headers):
        """Empty string tokens from Cohere should not be yielded."""
        with patch.object(
            __import__("main").client, "chat_stream",
            return_value=[
                make_stream_event("Hello"),
                make_stream_event(""),   # empty — should be skipped
                make_stream_event(" world"),
            ]
        ):
            res = await client.post("/rewrite", json={
                "message": "You never help",
                "tone":    "calm",
            }, headers=auth_headers)

        assert res.text == "Hello world"
