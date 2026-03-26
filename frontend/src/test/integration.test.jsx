import { vi, describe, it, expect, beforeEach } from "vitest";

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as firebaseAuth from "firebase/auth";
import CalmBridge from "../components/CalmBridge.jsx";

// ── helpers ───────────────────────────────────────────────────────────────────

function mockFetch({ healthOk = true, rewriteChunks = ["Rewritten text"] } = {}) {
  vi.stubGlobal("fetch", vi.fn((url) => {
    if (url.includes("/health")) {
      return Promise.resolve({ ok: healthOk });
    }

    if (url.includes("/history") && !url.match(/\/history\//)) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    }

    if (url.includes("/rewrite")) {
      let idx = 0;
      return Promise.resolve({
        ok: true,
        body: {
          getReader: () => ({
            read: vi.fn(() => {
              if (idx < rewriteChunks.length) {
                const encoder = new TextEncoder();
                return Promise.resolve({
                  done: false,
                  value: encoder.encode(rewriteChunks[idx++]),
                });
              }
              return Promise.resolve({ done: true });
            }),
          }),
        },
      });
    }

    return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
  }));
}

function mockAuthUser(user = { displayName: "Jane", email: "jane@test.com", photoURL: null }) {
  vi.mocked(firebaseAuth.onAuthStateChanged).mockImplementation((_auth, cb) => {
    setTimeout(() => cb({
      ...user,
      getIdToken: () => Promise.resolve("mock-token"),
    }), 0);
    return vi.fn();
  });
}

// ── tests ─────────────────────────────────────────────────────────────────────

describe("CalmBridge — integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch();
  });

  describe("Loading & server state", () => {
    it("shows loading spinner while server is not ready", () => {
      vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
      render(<CalmBridge />);
      expect(screen.getByText(/connecting to server/i)).toBeInTheDocument();
    });

    it("shows login screen after server ready and user is logged out", async () => {
      render(<CalmBridge />);
      await waitFor(() =>
        expect(screen.getByText(/sign in to continue/i)).toBeInTheDocument()
      );
    });
  });

  describe("Authenticated app", () => {
    beforeEach(() => mockAuthUser());

    it("renders main UI after login", async () => {
      render(<CalmBridge />);
      await waitFor(() =>
        expect(screen.getByText(/rewrite message/i)).toBeInTheDocument()
      );
    });

    it("shows user name in header", async () => {
      render(<CalmBridge />);
      await waitFor(() =>
        expect(screen.getByText("Jane")).toBeInTheDocument()
      );
    });

    it("Rewrite button is disabled when input is empty", async () => {
      render(<CalmBridge />);
      await waitFor(() => screen.getByText(/rewrite message/i));
      expect(screen.getByRole("button", { name: /rewrite message/i })).toBeDisabled();
    });

    it("Rewrite button enables when user types input", async () => {
      render(<CalmBridge />);
      await waitFor(() => screen.getByRole("textbox"));

      await userEvent.type(screen.getByRole("textbox"), "You always cancel last minute");

      expect(screen.getByRole("button", { name: /rewrite message/i })).not.toBeDisabled();
    });

    it("shows emotion tags when charged message typed", async () => {
      render(<CalmBridge />);
      await waitFor(() => screen.getByRole("textbox"));

      await userEvent.type(
        screen.getByRole("textbox"),
        "You ALWAYS cancel and it's so unfair!!"
      );

      await waitFor(() =>
        expect(screen.getByText("absolutist language")).toBeInTheDocument()
      );
    });

    it("full rewrite flow: type → click → see output", async () => {
      mockFetch({ rewriteChunks: ["I would appreciate more notice before changes."] });

      render(<CalmBridge />);
      await waitFor(() => screen.getByRole("textbox"));

      await userEvent.type(screen.getByRole("textbox"), "You always cancel last minute");
      await userEvent.click(screen.getByRole("button", { name: /rewrite message/i }));

      await waitFor(() =>
        expect(screen.getByText(/I would appreciate more notice/i)).toBeInTheDocument()
      );
    });

    it("shows Copy button after rewrite completes", async () => {
      mockFetch({ rewriteChunks: ["Rewritten output here"] });

      render(<CalmBridge />);
      await waitFor(() => screen.getByRole("textbox"));

      await userEvent.type(screen.getByRole("textbox"), "You never show up on time");
      await userEvent.click(screen.getByRole("button", { name: /rewrite message/i }));

      await waitFor(() =>
        expect(screen.getByRole("button", { name: /copy/i })).toBeInTheDocument()
      );
    });

    it("Copy button shows Copied! feedback then resets", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      mockFetch({ rewriteChunks: ["Rewritten output here"] });

      render(<CalmBridge />);
      await waitFor(() => screen.getByRole("textbox"));

      await userEvent.type(screen.getByRole("textbox"), "You never show up on time");
      await userEvent.click(screen.getByRole("button", { name: /rewrite message/i }));
      await waitFor(() => screen.getByRole("button", { name: /copy/i }));

      await userEvent.click(screen.getByRole("button", { name: /copy/i }));
      expect(screen.getByText(/copied!/i)).toBeInTheDocument();

      vi.advanceTimersByTime(2000);
      await waitFor(() =>
        expect(screen.queryByText(/copied!/i)).not.toBeInTheDocument()
      );

      vi.useRealTimers();
    });

    it("shows error message when rewrite API fails", async () => {
      vi.stubGlobal("fetch", vi.fn((url) => {
        if (url.includes("/health"))  return Promise.resolve({ ok: true });
        if (url.includes("/history")) return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
        return Promise.resolve({
          ok: false,
          json: () => Promise.resolve({ detail: "Service unavailable" }),
        });
      }));

      render(<CalmBridge />);
      await waitFor(() => screen.getByRole("textbox"));

      await userEvent.type(screen.getByRole("textbox"), "You always cancel");
      await userEvent.click(screen.getByRole("button", { name: /rewrite message/i }));

      await waitFor(() =>
        expect(screen.getByText(/service unavailable/i)).toBeInTheDocument()
      );
    });

    it("disables Rewrite button when history is at limit", async () => {
      vi.stubGlobal("fetch", vi.fn((url) => {
        if (url.includes("/health"))  return Promise.resolve({ ok: true });
        if (url.includes("/history")) return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(
            Array.from({ length: 5 }, (_, i) => ({
              id: String(i), original: "x", rewritten: "y",
              tone: "calm", topic: "", createdAt: new Date().toISOString(),
            }))
          ),
        });
        return Promise.resolve({ ok: true });
      }));

      render(<CalmBridge />);
      await waitFor(() => screen.getByRole("textbox"));

      await userEvent.type(screen.getByRole("textbox"), "Some message here");

      await waitFor(() =>
        expect(screen.getByRole("button", { name: /rewrite message/i })).toBeDisabled()
      );

      expect(screen.getByText(/5\/5 rewrites used/i)).toBeInTheDocument();
    });
  });
});