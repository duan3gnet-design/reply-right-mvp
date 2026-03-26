import { vi, describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import UsageBar    from "../components/UsageBar";
import TipsSection from "../components/TipsSection";
import AppHeader   from "../components/AppHeader";
import RewritePanel from "../components/RewritePanel";


// ── UsageBar ──────────────────────────────────────────────────────────────────
describe("UsageBar", () => {
  it("shows correct usage count", () => {
    render(<UsageBar used={3} limit={5} />);
    expect(screen.getByText(/3\/5 rewrites used/i)).toBeInTheDocument();
  });

  it("shows warning when at limit", () => {
    render(<UsageBar used={5} limit={5} />);
    expect(screen.getByText(/delete some history/i)).toBeInTheDocument();
  });

  it("does not show warning when under limit", () => {
    render(<UsageBar used={2} limit={5} />);
    expect(screen.queryByText(/delete some history/i)).not.toBeInTheDocument();
  });

  it("renders correct number of dots", () => {
    const { container } = render(<UsageBar used={2} limit={5} />);
    // Each dot is a div inside the dots container
    const dotsWrap = container.firstChild.firstChild;
    expect(dotsWrap.children).toHaveLength(5);
  });
});

// ── TipsSection ───────────────────────────────────────────────────────────────
describe("TipsSection", () => {
  it("renders all 4 tips", () => {
    render(<TipsSection />);
    expect(screen.getByText(/stick to the topic/i))        .toBeInTheDocument();
    expect(screen.getByText(/frame requests/i))            .toBeInTheDocument();
    expect(screen.getByText(/wait 30 minutes/i))           .toBeInTheDocument();
    expect(screen.getByText(/keep texts and emails short/i)).toBeInTheDocument();
  });

  it("renders section title", () => {
    render(<TipsSection />);
    expect(screen.getByText(/tips for better co-parenting/i)).toBeInTheDocument();
  });
});

// ── AppHeader ─────────────────────────────────────────────────────────────────
describe("AppHeader", () => {
  const mockUser = {
    displayName: "Jane Doe",
    email: "jane@example.com",
    photoURL: null,
  };

  it("shows user display name", () => {
    render(<AppHeader user={mockUser} onHistory={vi.fn()} onLogout={vi.fn()} />);
    expect(screen.getByText("Jane Doe")).toBeInTheDocument();
  });

  it("falls back to email when no displayName", () => {
    render(<AppHeader
      user={{ ...mockUser, displayName: null }}
      onHistory={vi.fn()}
      onLogout={vi.fn()}
    />);
    expect(screen.getByText("jane@example.com")).toBeInTheDocument();
  });

  it("calls onHistory when History button clicked", async () => {
    const onHistory = vi.fn();
    render(<AppHeader user={mockUser} onHistory={onHistory} onLogout={vi.fn()} />);
    await userEvent.click(screen.getByText("History"));
    expect(onHistory).toHaveBeenCalledOnce();
  });

  it("calls onLogout when Sign out clicked", async () => {
    const onLogout = vi.fn();
    render(<AppHeader user={mockUser} onHistory={vi.fn()} onLogout={onLogout} />);
    await userEvent.click(screen.getByText("Sign out"));
    expect(onLogout).toHaveBeenCalledOnce();
  });

  it("renders logo text", () => {
    render(<AppHeader user={mockUser} onHistory={vi.fn()} onLogout={vi.fn()} />);
    expect(screen.getByText(/reply right/i)).toBeInTheDocument();
  });
});

// ── RewritePanel ──────────────────────────────────────────────────────────────
describe("RewritePanel", () => {
  const defaultProps = {
    input: "",
    output: "",
    streaming: false,
    emotions: [],
    tone: "calm",
    onInput: vi.fn(),
    onRewrite: vi.fn(),
  };

  it("renders both panel headers", () => {
    render(<RewritePanel {...defaultProps} />);
    expect(screen.getByText("Original"))  .toBeInTheDocument();
    expect(screen.getByText("Rewritten")) .toBeInTheDocument();
  });

  it("shows empty state when no output", () => {
    render(<RewritePanel {...defaultProps} />);
    expect(screen.getByText(/rewritten message appears here/i)).toBeInTheDocument();
  });

  it("shows output text when provided", () => {
    render(<RewritePanel {...defaultProps} output="I would like to discuss the pickup time." />);
    expect(screen.getByText(/I would like to discuss/i)).toBeInTheDocument();
  });

  it("shows emotion tags when detected", () => {
    render(<RewritePanel {...defaultProps} emotions={["frustration", "blame"]} />);
    expect(screen.getByText("frustration")).toBeInTheDocument();
    expect(screen.getByText("blame"))      .toBeInTheDocument();
  });

  it("shows emotion placeholder when no emotions", () => {
    render(<RewritePanel {...defaultProps} />);
    expect(screen.getByText(/emotion analysis appears here/i)).toBeInTheDocument();
  });

  it("calls onInput when typing in textarea", async () => {
    const onInput = vi.fn();
    render(<RewritePanel {...defaultProps} onInput={onInput} />);
    await userEvent.type(screen.getByRole("textbox"), "hello");
    expect(onInput).toHaveBeenCalled();
  });

  it("calls onRewrite on Ctrl+Enter", async () => {
    const onRewrite = vi.fn();
    render(<RewritePanel {...defaultProps} onRewrite={onRewrite} />);
    const textarea = screen.getByRole("textbox");
    await userEvent.type(textarea, "{Control>}{Enter}{/Control}");
    expect(onRewrite).toHaveBeenCalled();
  });

  it("shows tone label after streaming completes", () => {
    render(<RewritePanel
      {...defaultProps}
      output="Rewritten text here"
      streaming={false}
      tone="calm"
    />);
    expect(screen.getByText(/calm & clear/i)).toBeInTheDocument();
  });

  it("shows char count for input", () => {
    render(<RewritePanel {...defaultProps} input="Hello world" />);
    expect(screen.getByText("11 chars")).toBeInTheDocument();
  });
});