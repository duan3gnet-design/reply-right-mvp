import { c, TONES, TOPICS } from "./constants";

const secLabel = {
  fontSize: 10, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase",
  color: c.muted, fontFamily: "'Helvetica Neue', sans-serif", marginBottom: 8,
};

// ── ToneSelector ──────────────────────────────────────────────────────────────

export function ToneSelector({ value, onChange }) {
  const styles = {
    wrap: { marginBottom: 12 },
    row: {
      display: "flex", gap: 6, flexWrap: "wrap",
    },
    chip: (active) => ({
      display: "flex", alignItems: "center", gap: 5,
      padding: "5px 12px", borderRadius: 100,
      border: `1px solid ${active ? c.accent : c.border}`,
      background: active ? c.accentLight : c.surface,
      color: active ? c.accent : c.muted,
      fontSize: 12, fontWeight: active ? 600 : 400,
      cursor: "pointer", fontFamily: "'Helvetica Neue', sans-serif",
      transition: "all 0.15s",
    }),
    icon: { fontSize: 13 },
  };

  return (
    <div style={styles.wrap}>
      <div style={secLabel}>Tone</div>
      <div style={styles.row}>
        {Object.entries(TONES).map(([key, t]) => (
          <button key={key} style={styles.chip(value === key)} onClick={() => onChange(key)}>
            <span style={styles.icon}>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── TopicSelector ─────────────────────────────────────────────────────────────

export function TopicSelector({ value, onChange }) {
  const styles = {
    wrap: { marginBottom: 16 },
    row: { display: "flex", gap: 6, flexWrap: "wrap" },
    chip: (active) => ({
      padding: "4px 11px", borderRadius: 100,
      border: `1px solid ${active ? c.accent : c.border}`,
      background: active ? c.accentLight : c.surface,
      color: active ? c.accent : c.muted,
      fontSize: 11, fontWeight: 500, cursor: "pointer",
      fontFamily: "'Helvetica Neue', sans-serif",
      transition: "all 0.15s",
    }),
  };

  return (
    <div style={styles.wrap}>
      <div style={secLabel}>Topic</div>
      <div style={styles.row}>
        {TOPICS.map((t) => (
          <button key={t.id} style={styles.chip(value === t.id)} onClick={() => onChange(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}