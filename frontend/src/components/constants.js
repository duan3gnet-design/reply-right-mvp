// ── colors ────────────────────────────────────────────────────────────────────

export const c = {
  bg:          "#f7f5f2",
  surface:     "#ffffff",
  surface2:    "#f4f2ee",
  border:      "#e5e0d8",
  accent:      "#4a7c6f",
  accentLight: "#e8f2ef",
  text:        "#2c2825",
  muted:       "#8c8479",
  warm:        "#c4784a",
  warmLight:   "#fdf0e8",
};

// ── tone data ─────────────────────────────────────────────────────────────────

export const TONES = {
  calm:         { icon: "🌊", label: "Calm & Clear",    desc: "Neutral, no emotional charge" },
  businesslike: { icon: "📋", label: "Business-like",   desc: "Factual, brief, professional" },
  cooperative:  { icon: "🤝", label: "Cooperative",     desc: "Collaborative, solution-focused" },
  firm:         { icon: "🎯", label: "Firm & Polite",   desc: "Assertive but respectful" },
  childcentered:{ icon: "🧒", label: "Child-centered",  desc: "Always frames around the kids" },
};

// ── topic data ────────────────────────────────────────────────────────────────

export const TOPICS = [
  { id: "",         label: "General" },
  { id: "schedule", label: "📅 Schedule / pickups" },
  { id: "school",   label: "📚 School & activities" },
  { id: "money",    label: "💰 Child support" },
  { id: "health",   label: "🏥 Health & medical" },
  { id: "holiday",  label: "🎄 Holidays / vacations" },
  { id: "rules",    label: "📖 Rules & boundaries" },
];
