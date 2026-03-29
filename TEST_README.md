# Testing — Reply Right

## Stack

| Layer | Tool | Mục đích |
|-------|------|----------|
| Frontend unit/integration | Vitest + React Testing Library | Test React components & hooks |
| Frontend performance | Vitest + `performance.now()` | Render time & interaction latency |
| Frontend lint | ESLint + plugins | Code smell & security |
| Backend unit/integration | pytest + httpx + pytest-asyncio | Test FastAPI endpoints |
| Backend performance | pytest-benchmark | API response time |
| Backend lint | ruff | Code smell & import ordering |
| Backend security | bandit | Security vulnerability scan |

---

## Chạy trên local

### Lần đầu setup

**Frontend:**
```bash
cd frontend
npm install --save-dev \
  vitest @vitest/coverage-v8 \
  @testing-library/react @testing-library/user-event @testing-library/jest-dom \
  jsdom @vitejs/plugin-react \
  eslint @eslint/js eslint-plugin-react-hooks eslint-plugin-react-refresh \
  eslint-plugin-security eslint-plugin-no-secrets
```

**Backend:**
```bash
cd backend
pip install pytest pytest-asyncio httpx pytest-mock pytest-cov pytest-benchmark ruff bandit
pip install --upgrade python-multipart
```

---

### Chạy hàng ngày

**Tất cả test (frontend + backend):**
```bash
# Terminal 1 — frontend
cd frontend && npm run test:run

# Terminal 2 — backend
cd backend && pytest
```

**Watch mode khi đang code:**
```bash
cd frontend && npm test                        # tự reload khi save
cd backend && pytest tests/test_rewrite.py -v # chạy 1 file cụ thể
```

---

### Frontend

```bash
# Test
npm test                          # watch mode
npm run test:run                  # chạy 1 lần
npm run test:coverage             # coverage → test-results/htmlcov/index.html
npm run test:log                  # chạy + ghi log ra test-results/test.log

# Chạy từng file
npx vitest run src/test/useRewrite.test.js
npx vitest run src/test/components.test.jsx
npx vitest run src/test/integration.test.jsx
npx vitest run src/test/performance.test.jsx --reporter=verbose

# Chạy theo tên
npx vitest run -t "UsageBar"
npx vitest run -t "does not show warning"

# Lint & security
npm run lint                      # xem issues
npm run lint:fix                  # auto-fix
npm run lint:report               # ghi ra test-results/eslint-report.json
```

### Backend

```bash
# Test
pytest                                        # tất cả + coverage
pytest -v                                     # verbose
pytest --no-cov                               # bỏ coverage cho nhanh
pytest -s                                     # hiện print() output

# Chạy từng file
pytest tests/test_rewrite.py
pytest tests/test_history.py
pytest tests/test_auth.py

# Performance
mkdir -p test-results
pytest tests/test_performance.py -v --no-cov --benchmark-json=test-results/benchmark.json

# Chạy theo tên
pytest -k "test_streams"
pytest -k "test_no_auth"

# Debug test đang fail
pytest tests/test_history.py -v -s --tb=long

# Lint
ruff check .                      # xem issues
ruff check . --fix                # auto-fix
ruff check . --output-format json > test-results/ruff-report.json

# Security
bandit -r main.py database.py firebase_auth.py
bandit -r main.py database.py firebase_auth.py -f json -o test-results/bandit-report.json
```

---

### Xem coverage report

```bash
# macOS
open frontend/test-results/htmlcov/index.html
open backend/test-results/htmlcov/index.html

# Windows
start frontend/test-results/htmlcov/index.html
start backend/test-results/htmlcov/index.html

# Linux
xdg-open frontend/test-results/htmlcov/index.html
xdg-open backend/test-results/htmlcov/index.html
```

---

## Cấu trúc file

```
frontend/
├── eslint.config.js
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
├── ruff.toml
├── .bandit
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
|------|---------|------|
| `test_rewrite.py` | 9 | Unit/Integration |
| `test_history.py` | 14 | Unit/Integration |
| `test_auth.py` | 4 | Unit/Integration |
| `test_performance.py` | 5 | Performance |
| **Total** | **32** | |

---

## Performance thresholds

### Frontend (React render — jsdom environment)

| Metric | Threshold | Ghi chú |
|--------|-----------|---------|
| Simple render (UsageBar, TipsSection) | < 100ms | jsdom chậm hơn browser thật ~5-10x |
| Complex render (RewritePanel) | < 200ms | |
| Re-render on props change | < 50ms | |
| Streaming chunk re-render avg | < 50ms | |
| User interaction (userEvent) | < 500ms | simulate DOM events tuần tự |
| Stress x10 avg — UsageBar | < 50ms | |
| Stress x10 avg — RewritePanel | < 100ms | |

### Backend (API response — mock dependencies)

| Endpoint | Threshold |
|----------|-----------|
| `GET /health` mean | < 100ms |
| `POST /rewrite` mean | < 2000ms |
| `POST /rewrite` max (10 rounds) | < 1000ms |
| `GET /history` mean (50 rows) | < 200ms |

---

## Lint & Security rules

### Frontend — ESLint

| Plugin | Checks |
|--------|--------|
| `eslint-plugin-react-hooks` | Rules of Hooks, exhaustive deps |
| `eslint-plugin-security` | Unsafe regex, object injection, eval, CSRF |
| `eslint-plugin-no-secrets` | Hardcoded API keys / tokens |
| Built-in | no-eval, no-var, eqeqeq, no-unused-vars, prefer-const |

### Backend — ruff

| Rule set | Checks |
|----------|--------|
| `E/W` | pycodestyle style errors |
| `F` | pyflakes — unused imports, undefined names |
| `I` | isort — import ordering |
| `B` | bugbear — common bugs & code smells |
| `SIM` | simplifiable code patterns |
| `S` | security subset (bandit rules) |
| `UP` | modern Python syntax suggestions |

### Backend — bandit

Scan MEDIUM+ severity issues: hardcoded passwords, SQL injection, insecure random, weak crypto, dangerous `exec`/`eval`.

---

## Mocks

### Frontend — `src/test/setup.js`

- **Firebase** — tránh real network call
- **`navigator.clipboard`** — jsdom không hỗ trợ
- **`VITE_API_URL`** — stub về `http://localhost:8000`
- **`fetch`** — mock per-test bằng `vi.stubGlobal`
- **Auth** — override per-test bằng `app.dependency_overrides`

### Backend — `tests/conftest.py`

| Dependency | Mock |
|------------|------|
| `firebase_admin` | `MagicMock()` |
| `psycopg2` | `MagicMock()` |
| `cohere` | `MagicMock()` |

Hai fixture `autouse=True`:
- `patch_auth` — dùng `app.dependency_overrides` inject `{"uid": "user-123"}`
- `patch_db` — patch `main.get_db`, `database.get_db`, `database._db`

Test có mark `@pytest.mark.noautopatch` sẽ bỏ qua cả hai fixture trên.

---

## CI / CD — 6 jobs song song

| Job | Nội dung | Output artifact |
|-----|----------|-----------------|
| `frontend-lint` | ESLint code smell + security | `eslint-report.json` |
| `frontend-unit` | Unit + Integration + Coverage | `htmlcov/`, `results.xml` |
| `frontend-perf` | Render & interaction performance | `frontend-benchmark.json` |
| `backend-lint` | ruff + bandit | `ruff-report.json`, `bandit-report.json` |
| `backend-unit` | Unit + Integration + Coverage | `htmlcov/`, `results.xml` |
| `backend-perf` | API benchmark | `benchmark.json` |

---

## Output files

```
test-results/
├── test.log                  ← frontend plain text log
├── results.json              ← frontend JUnit JSON
├── results.xml               ← frontend/backend JUnit XML
├── eslint-report.json        ← frontend lint & security report
├── pytest.log                ← backend log (PASSED/FAILED + traceback)
├── coverage.xml              ← backend coverage XML
├── ruff-report.json          ← backend lint report
├── bandit-report.json        ← backend security report
├── benchmark.json            ← backend performance benchmark
├── frontend-benchmark.json   ← frontend performance benchmark
└── htmlcov/
    └── index.html            ← HTML coverage report
```

Thêm vào `.gitignore`:

```
test-results/
.coverage
```