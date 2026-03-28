# Testing — Reply Right

## Stack

| Layer | Framework | Runner |
|-------|-----------|--------|
| Frontend (React) | Vitest + React Testing Library | `npm test` |
| Backend (FastAPI) | pytest + httpx + pytest-asyncio | `pytest` |

---

## Chạy trên local

### Lần đầu setup

**Frontend:**
```bash
cd frontend
npm install --save-dev \
  vitest @vitest/coverage-v8 \
  @testing-library/react @testing-library/user-event @testing-library/jest-dom \
  jsdom @vitejs/plugin-react
```

**Backend:**
```bash
cd backend
pip install pytest pytest-asyncio httpx pytest-mock pytest-cov pytest-benchmark
pip install --upgrade python-multipart
```

---

### Chạy hàng ngày

**Chạy tất cả (frontend + backend):**
```bash
# Terminal 1 — frontend
cd frontend && npm run test:run

# Terminal 2 — backend
cd backend && pytest
```

**Watch mode khi đang code:**
```bash
# Frontend — tự reload khi save file
cd frontend && npm test

# Backend — chạy lại test file cụ thể
cd backend && pytest tests/test_rewrite.py -v
```

---

### Frontend

```bash
npm test                          # watch mode
npm run test:run                  # chạy 1 lần
npm run test:coverage             # coverage → test-results/htmlcov/index.html
npm run test:log                  # chạy + ghi log ra test-results/test.log

# Chạy từng file
npx vitest run src/test/useRewrite.test.js
npx vitest run src/test/components.test.jsx
npx vitest run src/test/integration.test.jsx

# Chạy performance test riêng
npx vitest run src/test/performance.test.jsx --reporter=verbose

# Chạy test theo tên
npx vitest run -t "UsageBar"
npx vitest run -t "does not show warning"
```

### Backend

```bash
pytest                                      # chạy tất cả + coverage
pytest -v                                   # verbose
pytest --no-cov                             # bỏ coverage cho nhanh
pytest -s                                   # hiện print() output

# Chạy từng file
pytest tests/test_rewrite.py
pytest tests/test_history.py
pytest tests/test_auth.py

# Chạy performance test riêng — tạo ra test-results/benchmark.json
mkdir -p test-results
pytest tests/test_performance.py -v --no-cov --benchmark-json=test-results/benchmark.json

# Chạy test theo tên
pytest -k "test_streams"
pytest -k "test_no_auth"
pytest -k "performance"

# Chạy 1 test cụ thể
pytest tests/test_rewrite.py::TestRewrite::test_streams_rewritten_text -v

# Debug test đang fail
pytest tests/test_history.py -v -s --tb=long
```

---

### Xem coverage report

```bash
# Mở HTML report sau khi chạy coverage
# Frontend
open frontend/test-results/htmlcov/index.html      # macOS
start frontend/test-results/htmlcov/index.html     # Windows
xdg-open frontend/test-results/htmlcov/index.html  # Linux

# Backend
open backend/test-results/htmlcov/index.html       # macOS
start backend/test-results/htmlcov/index.html      # Windows
xdg-open backend/test-results/htmlcov/index.html   # Linux
```

---

## Cấu trúc file

```
frontend/
├── vitest.config.js
└── src/
    ├── components/              ← source files
    └── test/
        ├── setup.js             ← global mocks (Firebase, clipboard, env)
        ├── useRewrite.test.js   ← unit: hook logic + detectEmotions
        ├── components.test.jsx  ← unit: UsageBar, TipsSection, AppHeader, RewritePanel
        ├── integration.test.jsx ← integration: full user flows qua CalmBridge
        └── performance.test.jsx ← performance: render time + interaction latency

backend/
├── pytest.ini
├── main.py
├── database.py
├── firebase_auth.py
└── tests/
    ├── conftest.py              ← fixtures, mocks toàn cục
    ├── test_rewrite.py          ← POST /rewrite
    ├── test_history.py          ← GET / POST / DELETE /history
    ├── test_auth.py             ← auth middleware
    └── test_performance.py      ← API response time + streaming latency
```

---

## Test coverage

### Frontend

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
| Performance — render & interaction | 12 | Performance |
| **Total** | **54** | |

### Backend

| File | Số test | Loại |
|------|---------|-----------|
| `test_rewrite.py` | 9 | Unit/Integration |
| `test_history.py` | 14 | Unit/Integration |
| `test_auth.py` | 4 | Unit/Integration |
| `test_performance.py` | 10 | Performance |
| **Total** | **37** | |

---

## Performance thresholds

### Frontend (React render)

| Component | Threshold | Ghi chú |
|-----------|-----------|---------|
| Simple render (UsageBar, TipsSection) | < 100ms | jsdom overhead cao hơn browser thật |
| Complex render (RewritePanel) | < 200ms | |
| Re-render on props change | < 50ms | |
| Streaming chunk re-render avg | < 50ms | |
| User interaction response | < 500ms | userEvent simulate có overhead |
| Stress x10 avg — UsageBar | < 50ms | |
| Stress x10 avg — RewritePanel | < 100ms | |

### Backend (API response)

| Endpoint | Threshold |
|----------|-----------|
| `GET /health` single | < 100ms |
| `GET /health` p95 (20 requests) | < 100ms |
| `POST /rewrite` time to first byte | < 500ms |
| `POST /rewrite` full stream | < 2000ms |
| `POST /rewrite` p95 (10 requests) | < 1000ms |
| `GET /history` (50 rows) avg | < 200ms |

---

## Mocks

### Frontend — `src/test/setup.js`

- **Firebase** (`firebase/app`, `firebase/auth`) — tránh real network call
- **`navigator.clipboard`** — jsdom không hỗ trợ clipboard API
- **`VITE_API_URL`** — stub về `http://localhost:8000`
- **`fetch`** — mock per-test bằng `vi.stubGlobal("fetch", vi.fn(...))`
- **Auth** — override per-test bằng `app.dependency_overrides`

### Backend — `tests/conftest.py`

| Dependency | Mock |
|------------|------|
| `firebase_admin` | `MagicMock()` — không verify token thật |
| `psycopg2` | `MagicMock()` — không connect database thật |
| `cohere` | `MagicMock()` — không gọi Cohere API thật |

Hai fixture `autouse=True` chạy tự động cho mọi test:
- `patch_auth` — dùng `app.dependency_overrides` inject `{"uid": "user-123", ...}` vào mọi route
- `patch_db` — patch `main.get_db`, `database.get_db`, và `database._db`

Test có mark `@pytest.mark.noautopatch` (như `TestAuth`) sẽ bỏ qua `patch_auth`.

---

## CI / CD

File `.github/workflows/test.yml` chạy 4 jobs song song:

| Job | Trigger | Nội dung |
|-----|---------|----------|
| `frontend-unit` | push/PR | Unit + Integration + Coverage |
| `frontend-perf` | push/PR | Performance test |
| `backend-unit` | push/PR | Unit + Integration + Coverage |
| `backend-perf` | push/PR | Performance test + benchmark.json |

Artifacts được upload sau mỗi run: coverage HTML, JUnit XML, benchmark JSON.

---

## Output files

```
test-results/
├── test.log              ← frontend plain text log
├── results.json          ← frontend JUnit JSON (CI dashboard)
├── results.xml           ← frontend/backend JUnit XML
├── pytest.log            ← backend log (PASSED/FAILED + traceback)
├── coverage.xml          ← backend coverage XML (SonarQube / CI)
├── benchmark.json        ← backend performance benchmark
└── htmlcov/
    └── index.html        ← HTML coverage report (frontend + backend)
```

Thêm vào `.gitignore`:

```
test-results/
.coverage
```