import pytest
from datetime import datetime, timezone
from fastapi import HTTPException
from main import app


SAMPLE_ROW = {
    "id":         1,
    "original":   "You always cancel!!",
    "rewritten":  "I would appreciate more notice.",
    "tone":       "calm",
    "topic":      "schedule",
    "created_at": datetime(2025, 3, 1, 10, 0, 0, tzinfo=timezone.utc),
}


def unauth_override():
    """dependency_overrides helper — trả về 401."""
    async def _raise():
        raise HTTPException(status_code=401, detail="Invalid token")
    return _raise


# ── GET /history ──────────────────────────────────────────────────────────────

class TestGetHistory:
    async def test_returns_empty_list_when_no_history(self, client, mock_db, auth_headers):
        mock_db.fetch.return_value = []
        res = await client.get("/history", headers=auth_headers)

        assert res.status_code == 200
        assert res.json() == []

    async def test_returns_history_items(self, client, mock_db, auth_headers):
        mock_db.fetch.return_value = [SAMPLE_ROW]
        res = await client.get("/history", headers=auth_headers)

        assert res.status_code == 200
        data = res.json()
        assert len(data) == 1
        assert data[0]["original"]  == "You always cancel!!"
        assert data[0]["rewritten"] == "I would appreciate more notice."
        assert data[0]["tone"]      == "calm"
        assert data[0]["topic"]     == "schedule"

    async def test_id_is_returned_as_string(self, client, mock_db, auth_headers):
        mock_db.fetch.return_value = [SAMPLE_ROW]
        res = await client.get("/history", headers=auth_headers)

        assert isinstance(res.json()[0]["id"], str)

    async def test_created_at_is_iso_format(self, client, mock_db, auth_headers):
        mock_db.fetch.return_value = [SAMPLE_ROW]
        res = await client.get("/history", headers=auth_headers)

        created_at = res.json()[0]["createdAt"]
        parsed = datetime.fromisoformat(created_at)
        assert parsed.year == 2025

    async def test_queries_by_uid(self, client, mock_db, auth_headers):
        mock_db.fetch.return_value = []
        await client.get("/history", headers=auth_headers)

        call_args = mock_db.fetch.call_args
        assert call_args.args[1] == "user-123"

    async def test_no_auth_returns_401(self, client):
        from firebase_auth import get_current_user
        app.dependency_overrides[get_current_user] = unauth_override()
        try:
            res = await client.get("/history")
            assert res.status_code in (401, 403)
        finally:
            app.dependency_overrides.pop(get_current_user, None)


# ── POST /history ─────────────────────────────────────────────────────────────

class TestSaveHistory:
    @pytest.fixture(autouse=True)
    def setup_fetchrow(self, mock_db):
        mock_db.fetchrow.return_value = {
            "id":         42,
            "created_at": datetime(2025, 3, 1, 10, 0, 0, tzinfo=timezone.utc),
        }

    async def test_saves_and_returns_id(self, client, auth_headers):
        res = await client.post("/history", json={
            "original":  "You always cancel!!",
            "rewritten": "I would appreciate more notice.",
            "tone":      "calm",
            "topic":     "schedule",
        }, headers=auth_headers)

        assert res.status_code == 201
        assert res.json()["id"] == "42"

    async def test_returns_created_at(self, client, auth_headers):
        res = await client.post("/history", json={
            "original":  "You never show up",
            "rewritten": "Please let me know if plans change.",
            "tone":      "firm",
            "topic":     "",
        }, headers=auth_headers)

        assert "createdAt" in res.json()

    async def test_inserts_with_correct_uid(self, client, mock_db, auth_headers):
        await client.post("/history", json={
            "original":  "test",
            "rewritten": "test rewritten",
            "tone":      "calm",
            "topic":     "",
        }, headers=auth_headers)

        call_args = mock_db.fetchrow.call_args
        assert call_args.args[1] == "user-123"

    async def test_missing_fields_returns_422(self, client, auth_headers):
        res = await client.post("/history", json={
            "original": "only original, missing rewritten",
        }, headers=auth_headers)

        assert res.status_code == 422

    async def test_no_auth_returns_401(self, client):
        from firebase_auth import get_current_user
        app.dependency_overrides[get_current_user] = unauth_override()
        try:
            res = await client.post("/history", json={
                "original": "x", "rewritten": "y", "tone": "calm", "topic": "",
            })
            assert res.status_code in (401, 403)
        finally:
            app.dependency_overrides.pop(get_current_user, None)


# ── DELETE /history/{id} ──────────────────────────────────────────────────────

class TestDeleteHistory:
    async def test_deletes_successfully(self, client, mock_db, auth_headers):
        mock_db.execute.return_value = 1
        res = await client.delete("/history/42", headers=auth_headers)

        assert res.status_code == 200
        assert res.json() == {"status": "deleted"}

    async def test_returns_404_when_not_found(self, client, mock_db, auth_headers):
        mock_db.execute.return_value = 0
        res = await client.delete("/history/999", headers=auth_headers)

        assert res.status_code == 404
        assert "not found" in res.json()["detail"].lower()

    async def test_deletes_by_id_and_uid(self, client, mock_db, auth_headers):
        mock_db.execute.return_value = 1
        await client.delete("/history/42", headers=auth_headers)

        call_args = mock_db.execute.call_args
        assert call_args.args[1] == 42
        assert call_args.args[2] == "user-123"

    async def test_no_auth_returns_401(self, client):
        from firebase_auth import get_current_user
        app.dependency_overrides[get_current_user] = unauth_override()
        try:
            res = await client.delete("/history/1")
            assert res.status_code in (401, 403)
        finally:
            app.dependency_overrides.pop(get_current_user, None)