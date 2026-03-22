import { c, TONES, TOPICS } from "./constants";

// ── shared style helpers ───────────────────────────────────────────────────────

const secLabel = {
  fontSize: 10, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase",
  color: c.muted, fontFamily: "'Helvetica Neue', sans-serif", marginBottom: 10,
};

// ── ToneSelector ──────────────────────────────────────────────────────────────

/**
 * Props:
 *   value    {string}   — currently selected tone key
 *   onChange {function} — (toneKey: string) => void
 */
export function ToneSelector({ value, onChange }) {
  const styles = {
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
      gap: 8,
      marginBottom: 26,
    },
    card: (active) => ({
      background: active ? c.accentLight : c.surface,
      border: `1.5px solid ${active ? c.accent : c.border}`,
      borderRadius: 12, padding: "12px 14px",
      cursor: "pointer", textAlign: "left",
      transition: "border-color 0.15s, background 0.15s",
    }),
    icon: { fontSize: 20, marginBottom: 6 },
    name: (active) => ({
      fontSize: 12, fontWeight: 700,
      fontFamily: "'Helvetica Neue', sans-serif",
      color: active ? c.accent : c.text,
      marginBottom: 3,
    }),
    desc: {
      fontSize: 10, color: c.muted,
      fontFamily: "'Helvetica Neue', sans-serif",
      lineHeight: 1.4,
    },
  };

  return (
    <div>
      <div style={secLabel}>Choose a tone</div>
      <div style={styles.grid}>
        {Object.entries(TONES).map(([key, t]) => {
          const active = value === key;
          return (
            <div key={key} style={styles.card(active)} onClick={() => onChange(key)}>
              <div style={styles.icon}>{t.icon}</div>
              <div style={styles.name(active)}>{t.label}</div>
              <div style={styles.desc}>{t.desc}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── TopicSelector ─────────────────────────────────────────────────────────────

/**
 * Props:
 *   value    {string}   — currently selected topic id
 *   onChange {function} — (topicId: string) => void
 */
export function TopicSelector({ value, onChange }) {
  const styles = {
    row: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 26 },
    chip: (active) => ({
      padding: "6px 14px", borderRadius: 100,
      border: `1px solid ${active ? c.accent : c.border}`,
      background: active ? c.accentLight : c.surface,
      color: active ? c.accent : c.muted,
      fontSize: 11, fontWeight: 600, cursor: "pointer",
      fontFamily: "'Helvetica Neue', sans-serif",
      transition: "border-color 0.15s, background 0.15s, color 0.15s",
    }),
  };

  return (
    <div>
      <div style={secLabel}>Topic (optional)</div>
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
