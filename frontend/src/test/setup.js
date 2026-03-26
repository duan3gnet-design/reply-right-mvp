import { expect, vi, afterEach } from "vitest";
import * as matchers from "@testing-library/jest-dom/matchers";
import { cleanup } from "@testing-library/react";
expect.extend(matchers);

afterEach(() => cleanup());

// ── Firebase mock ─────────────────────────────────────────────────────────────
vi.mock("firebase/app",  () => ({ initializeApp: vi.fn() }));
vi.mock("firebase/auth", () => ({
  getAuth:              vi.fn(() => ({})),
  GoogleAuthProvider:   vi.fn(),
  signInWithPopup:      vi.fn(),
  signInWithRedirect:   vi.fn(),
  getRedirectResult:    vi.fn(() => Promise.resolve(null)),
  signOut:              vi.fn(),
  onAuthStateChanged:   vi.fn((_auth, cb) => { cb(null); return vi.fn(); }),
}));

// ── navigator.clipboard mock ──────────────────────────────────────────────────
Object.defineProperty(navigator, "clipboard", {
  value: { writeText: vi.fn(() => Promise.resolve()) },
  writable: true,
});

// ── import.meta.env mock ──────────────────────────────────────────────────────
vi.stubEnv("VITE_API_URL", "http://localhost:8000");