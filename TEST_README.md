# Testing — Reply Right

## Stack

| Layer | Framework | Runner |
|-------|-----------|--------|
| Frontend (React) | Vitest + React Testing Library | `npm test` |
| Backend (FastAPI) | pytest + httpx + pytest-asyncio | `pytest` |

---

## Frontend

### Setup

```bash
npm install --save-dev \
  vitest @vitest/coverage-v8 \
  @testing-library/react @testing-library/user-event @testing-library/jest-dom \
  jsdom @vitejs/plugin-react
```

Thêm vào `package.json`:

```json
{
  "scripts": {
    "test":          "vitest",
    "test:run":      "vitest run",
    "test:log":      "vitest run 2>&1 | tee test-results/test.log",
    "test:coverage": "vitest run --coverage"
  }
}
```

### Cấu trúc file

```
src/
├── components/         ← source files
└── test/
    ├── setup.js            ← global mocks (Firebase, clipboard, env)
    ├── useRewrite.test.js  ← unit: hook logic + detectEmotions
    ├── components.test.jsx ← unit: UsageBar, TipsSection, AppHeader, RewritePanel
    └── integration.test.jsx← integration: full user flows qua CalmBridge
```

### Chạy test

```bash
npm test                  # watch mode — tự reload khi code thay đổi
npm run test:run          # chạy 1 lần, dùng cho CI
npm run test:coverage     # coverage report → htmlcov/index.html
npm run test:log          # chạy + ghi log ra test-results/test.log
```

### Test coverage

| File | Số test | Loại |
|------|---------|------|
| `useRewrite.js` — `detectEmotions` | 7 | Unit |
| `useRewrite.js` — hook states & streaming | 6 | Unit |
| `UsageBar.jsx` | 4 | Unit |
| `TipsSection.jsx` | 2 | Unit |
| `AppHeader.jsx` | 5 | Unit |
| `RewritePanel.jsx` | 8 | Unit |
| `CalmBridge.jsx` — loading & auth | 2 | Integration |
| `CalmBridge.jsx` — authenticated flows | 8 | Integration |
| **Total** | **42** | |

### Mocks

`src/test/setup.js` tự động mock các dependency sau cho toàn bộ test:

- **Firebase** (`firebase/app`, `firebase/auth`) — tránh real network call
- **`navigator.clipboard`** — jsdom không hỗ trợ clipboard API
- **`VITE_API_URL`** — stub về `http://localhost:8000`

Fetch được mock per-test bằng `vi.stubGlobal("fetch", vi.fn(...))`.

---

## Backend

### Setup

```bash
pip install pytest pytest-asyncio httpx pytest-mock
```

### Cấu trúc file

```
tests/
├── conftest.py       ← fixtures, mocks toàn cục
├── test_rewrite.py   ← POST /rewrite
├── test_history.py   ← GET / POST / DELETE /history
└── test_auth.py      ← auth middleware
```

### Chạy test

```bash
pytest                        # chạy tất cả
pytest -v                     # verbose — hiện tên từng test
pytest tests/test_rewrite.py  # chạy 1 file
pytest -k "test_streams"      # chạy test theo tên
pytest --tb=short             # traceback ngắn gọn hơn
```

Log tự động ghi ra `test-results/pytest.log` sau mỗi lần chạy (cấu hình trong `pytest.ini`).

### Test coverage

| File | Số test | Endpoints |
|------|---------|-----------|
| `test_rewrite.py` | 9 | `POST /rewrite` |
| `test_history.py` | 14 | `GET /history`, `POST /history`, `DELETE /history/{id}` |
| `test_auth.py` | 4 | Auth middleware |
| **Total** | **27** | |

### Mocks trong conftest.py

Toàn bộ external dependency được mock vào `sys.modules` **trước khi** `main.py` được import — đảm bảo không có real network call nào xảy ra:

| Dependency | Mock |
|------------|------|
| `firebase_admin` | `MagicMock()` — không verify token thật |
| `psycopg2` | `MagicMock()` — không connect database thật |
| `cohere` | `MagicMock()` — không gọi Cohere API thật |

Hai fixture `autouse=True` chạy tự động cho mọi test:

- `patch_auth` — mock `get_current_user` trả về `{"uid": "user-123", ...}`
- `patch_db` — mock `get_db` trả về db mock với `fetch/fetchrow/execute`

---

## CI / CD

Thêm vào `.github/workflows/test.yml`:

```yaml
name: Tests

on: [push, pull_request]

jobs:
  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm run test:run

  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.11" }
      - run: pip install -r requirements.txt pytest pytest-asyncio httpx pytest-mock
      - run: pytest -v
```

---

## Output files

```
test-results/
├── test.log          ← frontend plain text log
├── results.json      ← frontend JSON (dùng cho CI dashboard)
├── results.xml       ← frontend JUnit XML
└── pytest.log        ← backend log
```

Thêm vào `.gitignore`:

```
test-results/
htmlcov/
.coverage
```
