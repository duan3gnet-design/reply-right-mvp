import { useEffect } from "react";
import { c, TONES, TOPICS } from "./constants";

const s = {
  overlay: {
    position: "fixed", inset: 0, background: "rgba(44,40,37,0.3)",
    zIndex: 100, display: "flex", justifyContent: "flex-end",
  },
  panel: {
    width: "100%", maxWidth: 420, height: "100%",
    background: c.surface, display: "flex", flexDirection: "column",
    boxShadow: "-4px 0 24px rgba(44,40,37,0.12)",
    animation: "slideIn 0.22s ease",
  },
  header: {
    padding: "20px 20px 16px", borderBottom: `1px solid ${c.border}`,
    display: "flex", alignItems: "center", justifyContent: "space-between",
    flexShrink: 0,
  },
  title: {
    fontSize: 13, fontWeight: 700, letterSpacing: 1.5,
    textTransform: "uppercase", color: c.muted,
    fontFamily: "'Helvetica Neue', sans-serif",
  },
  btnClose: {
    width: 30, height: 30, borderRadius: "50%",
    border: `1px solid ${c.border}`, background: "transparent",
    cursor: "pointer", display: "flex", alignItems: "center",
    justifyContent: "center", color: c.muted, fontSize: 16,
  },
  list: { flex: 1, overflowY: "auto", padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10 },
  empty: {
    flex: 1, display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    gap: 8, color: c.muted,
    fontFamily: "'Helvetica Neue', sans-serif", fontSize: 13,
  },
  card: {
    background: c.bg, border: `1px solid ${c.border}`,
    borderRadius: 12, padding: "14px 16px",
    display: "flex", flexDirection: "column", gap: 10,
  },
  cardMeta: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    gap: 8,
  },
  metaLeft: { display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" },
  toneTag: {
    fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase",
    padding: "2px 7px", borderRadius: 100,
    background: c.accentLight, color: c.accent,
    fontFamily: "'Helvetica Neue', sans-serif",
  },
  topicTag: {
    fontSize: 9, fontWeight: 600, padding: "2px 7px", borderRadius: 100,
    background: c.surface2, color: c.muted,
    fontFamily: "'Helvetica Neue', sans-serif",
  },
  date: { fontSize: 10, color: c.muted, fontFamily: "'Helvetica Neue', sans-serif", whiteSpace: "nowrap" },
  btnDelete: {
    background: "none", border: "none", cursor: "pointer",
    color: c.muted, fontSize: 14, padding: "0 2px", lineHeight: 1,
    flexShrink: 0,
  },
  label: {
    fontSize: 9, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase",
    color: c.muted, fontFamily: "'Helvetica Neue', sans-serif", marginBottom: 4,
  },
  msgBox: {
    fontSize: 12, lineHeight: 1.6, color: c.text,
    fontFamily: "Georgia, serif", padding: "8px 10px",
    borderRadius: 8, background: c.surface,
    border: `1px solid ${c.border}`,
  },
  divider: { height: 1, background: c.border, margin: "2px 0" },
};

function formatDate(date) {
  if (!date) return "";
  return new Intl.DateTimeFormat("en", {
    month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  }).format(date);
}

function getTopicLabel(topicId) {
  return TOPICS.find(t => t.id === topicId)?.label ?? "";
}

/**
 * Props:
 *   history       {array}    — list of history items
 *   loading       {boolean}
 *   onDelete      {function} — (id) => void
 *   onClose       {function}
 */
export default function HistoryPanel({ history, loading, onDelete, onClose }) {
  // Close on Escape key
  useEffect(() => {
    const handler = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div style={s.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={s.panel}>
        <div style={s.header}>
          <span style={s.title}>Rewrite History</span>
          <button style={s.btnClose} onClick={onClose}>×</button>
        </div>

        {loading ? (
          <div style={s.empty}>
            <span style={{ fontSize: 24, opacity: 0.4 }}>⏳</span>
            <span>Loading...</span>
          </div>
        ) : history.length === 0 ? (
          <div style={s.empty}>
            <span style={{ fontSize: 28, opacity: 0.4 }}>📭</span>
            <span>No rewrites yet</span>
          </div>
        ) : (
          <div style={s.list}>
            {history.map(item => (
              <div key={item.id} style={s.card}>
                {/* Meta row */}
                <div style={s.cardMeta}>
                  <div style={s.metaLeft}>
                    <span style={s.toneTag}>{TONES[item.tone]?.label ?? item.tone}</span>
                    {item.topic && <span style={s.topicTag}>{getTopicLabel(item.topic)}</span>}
                  </div>
                  <span style={s.date}>{formatDate(item.createdAt)}</span>
                  <button style={s.btnDelete} onClick={() => onDelete(item.id)} title="Delete">🗑</button>
                </div>

                {/* Original */}
                <div>
                  <div style={s.label}>Original</div>
                  <div style={{ ...s.msgBox, color: c.muted }}>{item.original}</div>
                </div>

                <div style={s.divider} />

                {/* Rewritten */}
                <div>
                  <div style={{ ...s.label, color: c.accent }}>Rewritten</div>
                  <div style={s.msgBox}>{item.rewritten}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
      `}</style>
    </div>
  );
}
