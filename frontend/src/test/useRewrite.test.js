import { vi, describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { detectEmotions, useRewrite } from "../components/useRewrite";

// ── detectEmotions ────────────────────────────────────────────────────────────
describe("detectEmotions", () => {
  it("detects absolutist language", () => {
    expect(detectEmotions("You always do this")).toContain("absolutist language");
    expect(detectEmotions("You never listen"))  .toContain("absolutist language");
    expect(detectEmotions("every time we talk")).toContain("absolutist language");
  });

  it("detects frustration", () => {
    expect(detectEmotions("I'm sick of this"))    .toContain("frustration");
    expect(detectEmotions("I hate how this works")).toContain("frustration");
  });

  it("detects strong emotion from caps / multiple exclamations", () => {
    expect(detectEmotions("THIS IS RIDICULOUS")).toContain("strong emotion");
    expect(detectEmotions("Stop it!!"))         .toContain("strong emotion");
  });

  it("detects blame", () => {
    expect(detectEmotions("That is so unfair"))  .toContain("blame");
    expect(detectEmotions("You are so selfish")) .toContain("blame");
  });

  it("detects accusatory tone", () => {
    expect(detectEmotions("you always cancel")).toContain("accusatory tone");
    expect(detectEmotions("you never show up")).toContain("accusatory tone");
  });

  it("returns multiple tags for charged messages", () => {
    const tags = detectEmotions("You ALWAYS cancel!! That's so unfair and selfish");
    expect(tags.length).toBeGreaterThan(1);
  });

  it("returns empty array for neutral messages", () => {
    expect(detectEmotions("Can we reschedule pickup to 4pm?")).toHaveLength(0);
  });
});

// ── useRewrite hook ───────────────────────────────────────────────────────────
describe("useRewrite", () => {
  const mockSaveHistory = vi.fn(() => Promise.resolve());
  const defaultProps = {
    token: "test-token",
    history: [],
    saveHistory: mockSaveHistory,
    REWRITE_LIMIT: 5,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn());
  });

  it("starts with empty output and no streaming", () => {
    const { result } = renderHook(() => useRewrite(defaultProps));
    expect(result.current.output)   .toBe("");
    expect(result.current.streaming).toBe(false);
    expect(result.current.error)    .toBe("");
    expect(result.current.copied)   .toBe(false);
  });

  it("sets error when at rewrite limit", async () => {
    const { result } = renderHook(() => useRewrite({
      ...defaultProps,
      history: Array(5).fill({ id: "x" }),
    }));

    await act(async () => {
      await result.current.rewrite({ input: "test", tone: "calm", topic: "" });
    });

    expect(result.current.error).toMatch(/limit/i);
    expect(vi.mocked(fetch)).not.toHaveBeenCalled();
  });

  it("does nothing when input is empty", async () => {
    const { result } = renderHook(() => useRewrite(defaultProps));

    await act(async () => {
      await result.current.rewrite({ input: "   ", tone: "calm", topic: "" });
    });

    expect(vi.mocked(fetch)).not.toHaveBeenCalled();
  });

  it("streams response and calls saveHistory on success", async () => {
    const chunks = ["Hello", " there", " friend"];
    let chunkIdx = 0;

    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({
      ok: true,
      body: {
        getReader: () => ({
          read: vi.fn(() => {
            if (chunkIdx < chunks.length) {
              const encoder = new TextEncoder();
              return Promise.resolve({
                done: false,
                value: encoder.encode(chunks[chunkIdx++]),
              });
            }
            return Promise.resolve({ done: true });
          }),
        }),
      },
    })));

    const { result } = renderHook(() => useRewrite(defaultProps));

    await act(async () => {
      await result.current.rewrite({ input: "You always cancel", tone: "calm", topic: "" });
    });

    expect(result.current.output)   .toBe("Hello there friend");
    expect(result.current.streaming).toBe(false);
    expect(mockSaveHistory).toHaveBeenCalledWith({
      original:  "You always cancel",
      rewritten: "Hello there friend",
      tone:      "calm",
      topic:     "",
    });
  });

  it("sets error on fetch failure", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({
      ok: false,
      json: () => Promise.resolve({ detail: "Unauthorized" }),
    })));

    const { result } = renderHook(() => useRewrite(defaultProps));

    await act(async () => {
      await result.current.rewrite({ input: "test message", tone: "calm", topic: "" });
    });

    expect(result.current.error)    .toBe("Unauthorized");
    expect(result.current.streaming).toBe(false);
  });

  it("copy writes to clipboard and resets after 2s", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useRewrite(defaultProps));

    await act(async () => {
      await result.current.copy("some rewritten text");
    });

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("some rewritten text");
    expect(result.current.copied).toBe(true);

    act(() => vi.advanceTimersByTime(2000));
    expect(result.current.copied).toBe(false);

    vi.useRealTimers();
  });
});