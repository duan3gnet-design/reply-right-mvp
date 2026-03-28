import { vi, describe, it, expect, afterAll } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import UsageBar     from "../components/UsageBar";
import TipsSection  from "../components/TipsSection";
import AppHeader    from "../components/AppHeader";
import RewritePanel from "../components/RewritePanel";

// ── result collector ──────────────────────────────────────────────────────────

const perfResults = [];

function record(name, elapsedMs, thresholdMs) {
  const passed = elapsedMs < thresholdMs;
  perfResults.push({
    name,
    elapsedMs:   parseFloat(elapsedMs.toFixed(3)),
    thresholdMs,
    passed,
  });
  return passed;
}

afterAll(async () => {
  const { writeFileSync, mkdirSync } = await import("fs");
  const { resolve } = await import("path");

  const outDir  = resolve("test-results");
  const outFile = resolve(outDir, "frontend-benchmark.json");

  mkdirSync(outDir, { recursive: true });

  writeFileSync(outFile, JSON.stringify({
    timestamp: new Date().toISOString(),
    total:     perfResults.length,
    passed:    perfResults.filter(r => r.passed).length,
    failed:    perfResults.filter(r => !r.passed).length,
    results:   perfResults,
  }, null, 2), "utf-8");

  console.log(`\n  Performance results → test-results/frontend-benchmark.json`);
});

// ── helpers ───────────────────────────────────────────────────────────────────

function measureRender(Component, props = {}) {
  const start  = performance.now();
  const result = render(<Component {...props} />);
  const elapsed = performance.now() - start;
  return { elapsed, result };
}

async function measureInteraction(fn) {
  const start = performance.now();
  await fn();
  return performance.now() - start;
}

const T = {
  SIMPLE_RENDER:  100,   // jsdom có overhead, 100ms là realistic
  COMPLEX_RENDER: 200,   // component phức tạp hơn
  INTERACTION:    500,   // user interaction qua userEvent
  RERENDER:       50,    // re-render nhẹ hơn render lần đầu
};

// ── UsageBar ──────────────────────────────────────────────────────────────────

describe("Performance — UsageBar", () => {
  it(`renders under ${T.SIMPLE_RENDER}ms`, () => {
    const { elapsed } = measureRender(UsageBar, { used: 3, limit: 5 });
    record("UsageBar render", elapsed, T.SIMPLE_RENDER);
    expect(elapsed).toBeLessThan(T.SIMPLE_RENDER);
  });

  it(`re-renders under ${T.RERENDER}ms when props change`, () => {
    const { result } = measureRender(UsageBar, { used: 0, limit: 5 });
    const start = performance.now();
    result.rerender(<UsageBar used={3} limit={5} />);
    const elapsed = performance.now() - start;
    record("UsageBar re-render", elapsed, T.RERENDER);
    expect(elapsed).toBeLessThan(T.RERENDER);
  });
});

// ── TipsSection ───────────────────────────────────────────────────────────────

describe("Performance — TipsSection", () => {
  it(`renders under ${T.SIMPLE_RENDER}ms`, () => {
    const { elapsed } = measureRender(TipsSection);
    record("TipsSection render", elapsed, T.SIMPLE_RENDER);
    expect(elapsed).toBeLessThan(T.SIMPLE_RENDER);
  });
});

// ── AppHeader ─────────────────────────────────────────────────────────────────

describe("Performance — AppHeader", () => {
  const mockUser = { displayName: "Jane Doe", email: "jane@example.com", photoURL: null };

  it(`renders under ${T.SIMPLE_RENDER}ms`, () => {
    const { elapsed } = measureRender(AppHeader, {
      user: mockUser, onHistory: vi.fn(), onLogout: vi.fn(),
    });
    record("AppHeader render", elapsed, T.SIMPLE_RENDER);
    expect(elapsed).toBeLessThan(T.SIMPLE_RENDER);
  });

  it(`button click responds under ${T.INTERACTION}ms`, async () => {
    const onHistory = vi.fn();
    render(<AppHeader user={mockUser} onHistory={onHistory} onLogout={vi.fn()} />);
    const elapsed = await measureInteraction(async () => {
      await userEvent.click(screen.getByText("History"));
    });
    record("AppHeader button click", elapsed, T.INTERACTION);
    expect(onHistory).toHaveBeenCalledOnce();
    expect(elapsed).toBeLessThan(T.INTERACTION);
  });
});

// ── RewritePanel ──────────────────────────────────────────────────────────────

describe("Performance — RewritePanel", () => {
  const defaultProps = {
    input: "", output: "", streaming: false,
    emotions: [], tone: "calm", onInput: vi.fn(), onRewrite: vi.fn(),
  };

  it(`renders empty state under ${T.COMPLEX_RENDER}ms`, () => {
    const { elapsed } = measureRender(RewritePanel, defaultProps);
    record("RewritePanel render (empty)", elapsed, T.COMPLEX_RENDER);
    expect(elapsed).toBeLessThan(T.COMPLEX_RENDER);
  });

  it(`renders with output under ${T.COMPLEX_RENDER}ms`, () => {
    const { elapsed } = measureRender(RewritePanel, {
      ...defaultProps,
      output: "I would appreciate more notice before changes to the schedule.",
    });
    record("RewritePanel render (with output)", elapsed, T.COMPLEX_RENDER);
    expect(elapsed).toBeLessThan(T.COMPLEX_RENDER);
  });

  it(`re-renders on streaming chunk under ${T.RERENDER}ms avg`, () => {
    const { result } = measureRender(RewritePanel, { ...defaultProps, streaming: true });
    const chunks = ["Hello", " there", " friend", " how", " are", " you"];
    const times  = [];

    for (const chunk of chunks) {
      const start = performance.now();
      result.rerender(<RewritePanel {...defaultProps} output={chunk} streaming={true} />);
      times.push(performance.now() - start);
    }

    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    const max = Math.max(...times);
    record("RewritePanel streaming re-render avg", avg, T.RERENDER);
    console.log(`\n  Streaming re-render — avg: ${avg.toFixed(2)}ms, max: ${max.toFixed(2)}ms`);
    expect(avg).toBeLessThan(T.RERENDER);
  });

  it(`renders with 5 emotion tags under ${T.COMPLEX_RENDER}ms`, () => {
    const { elapsed } = measureRender(RewritePanel, {
      ...defaultProps,
      emotions: ["absolutist language", "frustration", "strong emotion", "blame", "accusatory tone"],
    });
    record("RewritePanel render (5 emotions)", elapsed, T.COMPLEX_RENDER);
    expect(elapsed).toBeLessThan(T.COMPLEX_RENDER);
  });

  it(`typing input responds under ${T.INTERACTION}ms`, async () => {
    const onInput = vi.fn();
    render(<RewritePanel {...defaultProps} onInput={onInput} />);
    const elapsed = await measureInteraction(async () => {
      await userEvent.type(screen.getByRole("textbox"), "Hello");
    });
    record("RewritePanel typing", elapsed, T.INTERACTION);
    expect(onInput).toHaveBeenCalled();
    expect(elapsed).toBeLessThan(T.INTERACTION);
  });
});

// ── Stress test ───────────────────────────────────────────────────────────────

describe("Performance — stress render", () => {
  it("UsageBar renders 10x với avg < 50ms", () => {
    const times = [];
    for (let i = 0; i < 10; i++) {
      const { elapsed, result } = measureRender(UsageBar, { used: i % 5, limit: 5 });
      times.push(elapsed);
      result.unmount();
    }
    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    record("UsageBar stress x10 avg", avg, 50);
    console.log(`\n  UsageBar x10 — avg: ${avg.toFixed(2)}ms, max: ${Math.max(...times).toFixed(2)}ms`);
    expect(avg).toBeLessThan(50);
  });

  it("RewritePanel renders 10x với avg < 100ms", () => {
    const props = {
      input: "", output: "", streaming: false,
      emotions: [], tone: "calm", onInput: vi.fn(), onRewrite: vi.fn(),
    };
    const times = [];
    for (let i = 0; i < 10; i++) {
      const { elapsed, result } = measureRender(RewritePanel, props);
      times.push(elapsed);
      result.unmount();
    }
    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    record("RewritePanel stress x10 avg", avg, 100);
    console.log(`\n  RewritePanel x10 — avg: ${avg.toFixed(2)}ms, max: ${Math.max(...times).toFixed(2)}ms`);
    expect(avg).toBeLessThan(100);
  });
});