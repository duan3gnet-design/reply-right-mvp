import asyncio
from unittest.mock import MagicMock, patch

import pytest
from httpx import ASGITransport, AsyncClient

from main import app

# ── helpers ───────────────────────────────────────────────────────────────────

def make_stream_event(text: str):
    event = MagicMock()
    event.type = "content-delta"
    event.delta.message.content.text = text
    return event


REWRITE_CHUNKS = [
    "I would ", "appreciate ", "if we could ", "discuss ",
    "the pickup ", "time ", "in advance."
]


# ── fixtures ──────────────────────────────────────────────────────────────────

@pytest.fixture
def anyio_backend():
    return "asyncio"

@pytest.fixture
def cohere_mock():
    from main import client as cohere_client
    with patch.object(
        cohere_client, "chat_stream",
        return_value=[make_stream_event(c) for c in REWRITE_CHUNKS],
    ):
        yield

@pytest.fixture
def mock_db_50():
    """DB mock trả về 50 history rows."""
    import datetime
    db = MagicMock()
    db.fetch.return_value = [
        {
            "id": i, "original": f"msg {i}", "rewritten": f"rewritten {i}",
            "tone": "calm", "topic": "schedule",
            "created_at": datetime.datetime(2025, 1, 1),
        }
        for i in range(50)
    ]
    db.fetchrow.return_value = None
    db.execute.return_value  = 1
    return db


# ── /health ───────────────────────────────────────────────────────────────────

class TestHealthPerformance:
    def test_health_response_time(self, benchmark):
        """benchmark fixture tự chạy nhiều lần và tính mean/stddev/min/max."""
        async def call():
            async with AsyncClient(
                transport=ASGITransport(app=app),
                base_url="http://test",
            ) as client:
                res = await client.get("/health")
                assert res.status_code == 200

        result = benchmark(lambda: asyncio.run(call()))

        # Assert mean dưới 100ms
        assert benchmark.stats["mean"] < 0.1, (
            f"/health mean={benchmark.stats['mean']*1000:.1f}ms — expected < 100ms"
        )


# ── /rewrite ──────────────────────────────────────────────────────────────────

class TestRewritePerformance:
    def test_rewrite_response_time(self, benchmark, cohere_mock):
        async def call():
            async with AsyncClient(
                transport=ASGITransport(app=app),
                base_url="http://test",
            ) as client:
                res = await client.post("/rewrite", json={
                    "message": "You always cancel last minute and it is not fair",
                    "tone":    "calm",
                    "topic":   "schedule",
                }, headers={"Authorization": "Bearer mock-token"})
                assert res.status_code == 200
                assert len(res.text) > 0

        benchmark(lambda: asyncio.run(call()))

        assert benchmark.stats["mean"] < 2.0, (
            f"/rewrite mean={benchmark.stats['mean']*1000:.1f}ms — expected < 2000ms"
        )

    def test_rewrite_p95(self, benchmark, cohere_mock):
        async def call():
            async with AsyncClient(
                transport=ASGITransport(app=app),
                base_url="http://test",
            ) as client:
                return await client.post("/rewrite", json={
                    "message": "You never listen to me about the kids",
                    "tone":    "firm",
                }, headers={"Authorization": "Bearer mock-token"})

        benchmark.pedantic(
            lambda: asyncio.run(call()),
            rounds=10,
            warmup_rounds=2,
        )

        p95 = benchmark.stats["q3"]  # pytest-benchmark dùng q3 ≈ p75, dùng max làm worst case
        assert benchmark.stats["max"] < 1.0, (
            f"/rewrite max={benchmark.stats['max']*1000:.1f}ms — expected < 1000ms"
        )


# ── /history ──────────────────────────────────────────────────────────────────

@pytest.mark.noautopatch
class TestHistoryPerformance:
    def test_get_history_response_time(self, benchmark, mock_db_50):
        from firebase_auth import get_current_user

        mock_user = {"uid": "user-123", "email": "test@example.com"}

        async def _mock_user():
            return mock_user

        app.dependency_overrides[get_current_user] = _mock_user

        with patch("main.get_db",     return_value=mock_db_50), \
             patch("database.get_db", return_value=mock_db_50), \
             patch("database._db",    mock_db_50):

            async def call():
                async with AsyncClient(
                    transport=ASGITransport(app=app),
                    base_url="http://test",
                ) as client:
                    res = await client.get("/history",
                        headers={"Authorization": "Bearer mock-token"})
                    assert res.status_code == 200
                    assert len(res.json()) == 50

            benchmark.pedantic(
                lambda: asyncio.run(call()),
                rounds=10,
                warmup_rounds=2,
            )

        app.dependency_overrides.pop(get_current_user, None)

        assert benchmark.stats["mean"] < 0.2, (
            f"GET /history mean={benchmark.stats['mean']*1000:.1f}ms — expected < 200ms"
        )
