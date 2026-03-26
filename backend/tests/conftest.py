import pytest
import os
import sys
from pathlib import Path
from unittest.mock import MagicMock, patch
from httpx import AsyncClient, ASGITransport

# ── thêm backend root vào sys.path ────────────────────────────────────────────
# tests/ nằm trong backend/, cần đi lên 1 cấp để import main, database, firebase_auth
sys.path.insert(0, str(Path(__file__).parent.parent))

# ── env vars trước khi import app ─────────────────────────────────────────────
os.environ.setdefault("COHERE_API_KEY",                "test-cohere-key")
os.environ.setdefault("DATABASE_URL",                  "postgresql://test")
os.environ.setdefault("FIREBASE_SERVICE_ACCOUNT_JSON", '{"type":"service_account","project_id":"test","private_key_id":"x","private_key":"-----BEGIN RSA PRIVATE KEY-----\\nMIIEowIBAAKCAQEA0Z3VS5JJcds3xHn/ygWep4PAtHIBSKGqK3TFbFlWVUBEBFLc\\n-----END RSA PRIVATE KEY-----\\n","client_email":"test@test.iam.gserviceaccount.com","client_id":"123","auth_uri":"https://accounts.google.com/o/oauth2/auth","token_uri":"https://oauth2.googleapis.com/token"}')

# ── mock firebase_admin trước khi main.py import ─────────────────────────────
firebase_admin_mock      = MagicMock()
firebase_auth_mock       = MagicMock()
sys.modules["firebase_admin"]             = firebase_admin_mock
sys.modules["firebase_admin.auth"]        = firebase_auth_mock
sys.modules["firebase_admin.credentials"] = MagicMock()

# ── mock psycopg2 ─────────────────────────────────────────────────────────────
psycopg2_mock         = MagicMock()
psycopg2_extras_mock  = MagicMock()
psycopg2_extras_mock.RealDictCursor = MagicMock()
sys.modules["psycopg2"]        = psycopg2_mock
sys.modules["psycopg2.extras"] = psycopg2_extras_mock

# ── mock cohere ───────────────────────────────────────────────────────────────
cohere_mock = MagicMock()
sys.modules["cohere"] = cohere_mock

# ── now safe to import app ────────────────────────────────────────────────────
from main import app
from database import _db

# ── fixtures ──────────────────────────────────────────────────────────────────

MOCK_USER = {"uid": "user-123", "email": "test@example.com"}

@pytest.fixture
def mock_user():
    return MOCK_USER

@pytest.fixture
def mock_db():
    """Fresh MagicMock db for each test."""
    db = MagicMock()
    db.fetch.return_value    = []
    db.fetchrow.return_value = None
    db.execute.return_value  = 1
    return db

@pytest.fixture
def auth_headers():
    return {"Authorization": "Bearer mock-token"}

@pytest.fixture(autouse=True)
def patch_auth(request, mock_user):
    """Override get_current_user via dependency_overrides — bỏ qua nếu test có mark noautopatch."""
    if request.node.get_closest_marker("noautopatch"):
        yield
        return

    from firebase_auth import get_current_user

    async def _mock_user():
        return mock_user

    app.dependency_overrides[get_current_user] = _mock_user
    yield
    app.dependency_overrides.pop(get_current_user, None)

@pytest.fixture(autouse=True)
def patch_db(mock_db):
    """Auto-patch get_db everywhere — main.py và database.py."""
    with patch("main.get_db",     return_value=mock_db), \
         patch("database.get_db", return_value=mock_db), \
         patch("database._db",    mock_db):
        yield mock_db

@pytest.fixture
async def client():
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
    ) as ac:
        yield ac


# ── detailed log writer ───────────────────────────────────────────────────────

import logging
from pathlib import Path

class DetailedLogPlugin:
    """Ghi kết quả từng test (PASSED / FAILED / ERROR + traceback) vào file."""

    def __init__(self):
        Path("test-results").mkdir(exist_ok=True)
        self.logger = logging.getLogger("pytest.results")
        handler = logging.FileHandler("test-results/pytest.log", mode="w", encoding="utf-8")
        handler.setFormatter(logging.Formatter(
            "%(asctime)s [%(levelname)s] %(message)s",
            datefmt="%Y-%m-%d %H:%M:%S",
        ))
        self.logger.addHandler(handler)
        self.logger.setLevel(logging.DEBUG)
        self._passed = self._failed = self._error = 0

    def pytest_runtest_logreport(self, report):
        if report.when != "call" and not (report.when == "setup" and report.failed):
            return

        name = report.nodeid

        if report.passed:
            self._passed += 1
            self.logger.info("PASSED  %s", name)

        elif report.failed:
            self._failed += 1
            self.logger.error("FAILED  %s", name)
            if report.longreprtext:
                for line in report.longreprtext.splitlines():
                    self.logger.error("        %s", line)

        elif report.skipped:
            reason = report.longrepr[-1] if report.longrepr else ""
            self.logger.warning("SKIPPED %s — %s", name, reason)

    def pytest_sessionfinish(self, session, exitstatus):
        total = self._passed + self._failed + self._error
        self.logger.info("─" * 60)
        self.logger.info(
            "SUMMARY  total=%d  passed=%d  failed=%d  error=%d  exit=%d",
            total, self._passed, self._failed, self._error, exitstatus,
        )


def pytest_configure(config):
    config.pluginmanager.register(DetailedLogPlugin(), "detailed_log")