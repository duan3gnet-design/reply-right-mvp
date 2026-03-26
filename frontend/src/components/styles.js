import { c } from "./constants";

// ── shared typography helpers ─────────────────────────────────────────────────
export const font = {
  sans:    "'Helvetica Neue', sans-serif",
  serif:   "Georgia, serif",
};

// ── page shell ────────────────────────────────────────────────────────────────
export const page = {
  minHeight: "100vh",
  background: c.bg,
  fontFamily: font.serif,
  padding: "24px 20px 60px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
};

export const wrap = {
  width: "100%",
  maxWidth: 860,
};

// ── header ────────────────────────────────────────────────────────────────────
export const header = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: 16,
  flexWrap: "wrap",
  gap: 8,
};

export const logo = {
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  fontSize: 11,
  fontFamily: font.sans,
  fontWeight: 700,
  letterSpacing: 3,
  textTransform: "uppercase",
  color: c.accent,
};

export const logoDot = {
  width: 6,
  height: 6,
  borderRadius: "50%",
  background: c.accent,
  flexShrink: 0,
};

export const tagline = {
  fontSize: 13,
  fontWeight: 400,
  color: c.muted,
  fontFamily: font.sans,
  fontStyle: "italic",
  margin: 0,
};

export const taglineEm = { color: c.accent };

export const userBar = {
  display: "flex",
  alignItems: "center",
  gap: 8,
};

export const avatar = {
  width: 26,
  height: 26,
  borderRadius: "50%",
  objectFit: "cover",
  border: `2px solid ${c.border}`,
};

export const userName = {
  fontSize: 12,
  color: c.muted,
  fontFamily: font.sans,
};

export const btnGhost = {
  padding: "4px 10px",
  borderRadius: 7,
  cursor: "pointer",
  border: `1px solid ${c.border}`,
  background: "transparent",
  fontFamily: font.sans,
  fontSize: 11,
  color: c.muted,
  fontWeight: 600,
};

// ── panels grid ───────────────────────────────────────────────────────────────
export const panels = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
  gap: 16,
  marginBottom: 14,
};

export const panel = {
  background: c.surface,
  border: `1.5px solid ${c.border}`,
  borderRadius: 16,
  overflow: "hidden",
  boxShadow: "0 2px 16px rgba(44,40,37,0.06)",
};

export const panelHead = {
  padding: "10px 16px",
  borderBottom: `1px solid ${c.border}`,
  background: c.surface2,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
};

export const tagBefore = {
  fontSize: 9,
  fontWeight: 700,
  letterSpacing: 1.5,
  textTransform: "uppercase",
  padding: "3px 8px",
  borderRadius: 100,
  background: c.warmLight,
  color: c.warm,
  fontFamily: font.sans,
};

export const tagAfter = {
  fontSize: 9,
  fontWeight: 700,
  letterSpacing: 1.5,
  textTransform: "uppercase",
  padding: "3px 8px",
  borderRadius: 100,
  background: c.accentLight,
  color: c.accent,
  fontFamily: font.sans,
};

export const charCount = {
  fontSize: 10,
  color: c.muted,
  fontFamily: font.sans,
};

export const textarea = {
  width: "100%",
  minHeight: 240,
  background: "transparent",
  border: "none",
  outline: "none",
  resize: "vertical",
  padding: 18,
  fontFamily: font.serif,
  fontSize: 14,
  lineHeight: 1.7,
  color: c.text,
  boxSizing: "border-box",
};

export const outBody = {
  minHeight: 240,
  padding: 18,
  fontFamily: font.serif,
  fontSize: 14,
  lineHeight: 1.7,
  color: c.text,
};

export const outEmpty = {
  height: 240,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  color: "#c0bab2",
  fontFamily: font.sans,
  fontSize: 13,
};

export const emoBar = {
  padding: "7px 16px",
  borderTop: `1px solid ${c.border}`,
  background: c.surface2,
  display: "flex",
  gap: 6,
  alignItems: "center",
  flexWrap: "wrap",
  minHeight: 30,
  fontFamily: font.sans,
  fontSize: 10,
  color: c.muted,
};

export const emoTag = {
  padding: "2px 7px",
  borderRadius: 100,
  background: c.warmLight,
  color: c.warm,
  fontSize: 9,
  fontWeight: 700,
  letterSpacing: 0.5,
};

// ── buttons ───────────────────────────────────────────────────────────────────
export const btnRow = {
  display: "flex",
  gap: 10,
};

export const btnMain = (disabled) => ({
  flex: 1,
  padding: "13px 24px",
  background: disabled ? "#a0c4bc" : c.accent,
  color: "#fff",
  border: "none",
  borderRadius: 14,
  fontFamily: font.sans,
  fontSize: 14,
  fontWeight: 700,
  cursor: disabled ? "not-allowed" : "pointer",
  boxShadow: disabled ? "none" : "0 4px 14px rgba(74,124,111,0.3)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  transition: "background 0.2s, box-shadow 0.2s",
});

export const btnCopy = (copied) => ({
  padding: "13px 18px",
  background: copied ? c.accentLight : c.surface,
  border: `1.5px solid ${copied ? c.accent : c.border}`,
  color: copied ? c.accent : c.muted,
  borderRadius: 14,
  cursor: "pointer",
  fontFamily: font.sans,
  fontSize: 12,
  fontWeight: 600,
  transition: "all 0.15s",
});

// ── feedback ──────────────────────────────────────────────────────────────────
export const errBox = {
  marginTop: 10,
  padding: "10px 14px",
  background: "#fdf0ee",
  border: "1px solid rgba(196,100,74,0.3)",
  borderRadius: 10,
  color: c.warm,
  fontFamily: font.sans,
  fontSize: 12,
};

// ── usage bar ─────────────────────────────────────────────────────────────────
export const usageRow = {
  marginTop: 8,
  display: "flex",
  alignItems: "center",
  gap: 8,
};

export const usageDots = { display: "flex", gap: 4 };

export const usageDot = (filled) => ({
  width: 20,
  height: 4,
  borderRadius: 2,
  background: filled ? c.accent : c.border,
  transition: "background 0.2s",
});

export const usageLabel = {
  fontSize: 11,
  color: c.muted,
  fontFamily: font.sans,
};

export const usageWarn = {
  color: c.warm,
  marginLeft: 6,
};

// ── tips ──────────────────────────────────────────────────────────────────────
export const tips = {
  marginTop: 24,
  padding: 18,
  background: c.surface,
  border: `1px solid ${c.border}`,
  borderRadius: 16,
};

export const tipsTitle = {
  fontSize: 9,
  fontWeight: 700,
  letterSpacing: 2,
  textTransform: "uppercase",
  color: c.muted,
  fontFamily: font.sans,
  marginBottom: 10,
};

export const tipRow = {
  display: "flex",
  gap: 10,
  marginBottom: 6,
  alignItems: "flex-start",
};

export const tipDot = {
  width: 5,
  height: 5,
  borderRadius: "50%",
  background: c.accent,
  flexShrink: 0,
  marginTop: 7,
};

export const tipTxt = {
  fontSize: 12,
  color: c.muted,
  fontFamily: font.sans,
  lineHeight: 1.5,
};

// ── loading screen ────────────────────────────────────────────────────────────
export const loadingPage = {
  minHeight: "100vh",
  background: c.bg,
  fontFamily: font.sans,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  gap: 16,
};

export const loadingMsg = {
  fontSize: 13,
  color: c.muted,
  textAlign: "center",
  maxWidth: 280,
  lineHeight: 1.6,
};

export const btnRefresh = {
  padding: "8px 20px",
  borderRadius: 10,
  border: `1.5px solid c.accent`,
  background: "transparent",
  color: c.accent,
  fontFamily: font.sans,
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
};
