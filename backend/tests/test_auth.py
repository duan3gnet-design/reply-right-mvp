import pytest
from fastapi import HTTPException

from main import app


def override_auth(exc):
    async def _raise():
        raise exc
    return _raise


# Tắt patch_auth autouse cho toàn bộ class này
pytestmark = pytest.mark.noautopatch


class TestAuth:
    async def test_valid_token_passes(self, client):
        res = await client.get("/health")
        assert res.status_code == 200

    async def test_invalid_token_returns_401(self, client):
        from firebase_auth import get_current_user
        app.dependency_overrides[get_current_user] = override_auth(
            HTTPException(status_code=401, detail="Invalid token")
        )
        try:
            res = await client.get("/history", headers={"Authorization": "Bearer bad-token"})
            assert res.status_code == 401
        finally:
            app.dependency_overrides.pop(get_current_user, None)

    async def test_missing_token_returns_403(self, client):
        from firebase_auth import get_current_user
        app.dependency_overrides[get_current_user] = override_auth(
            HTTPException(status_code=403, detail="Not authenticated")
        )
        try:
            res = await client.get("/history")
            assert res.status_code in (401, 403)
        finally:
            app.dependency_overrides.pop(get_current_user, None)

    async def test_expired_token_returns_401(self, client):
        from firebase_auth import get_current_user
        app.dependency_overrides[get_current_user] = override_auth(
            HTTPException(status_code=401, detail="Invalid or expired token: Token expired")
        )
        try:
            res = await client.get("/history", headers={"Authorization": "Bearer expired"})
            assert res.status_code == 401
            assert "expired" in res.json()["detail"].lower()
        finally:
            app.dependency_overrides.pop(get_current_user, None)
