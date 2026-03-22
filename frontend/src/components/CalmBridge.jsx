import { useState, useEffect } from "react";
import { TONES, c } from "./constants";
import { ToneSelector, TopicSelector } from "./MessageSelector";
import { useAuth } from "./useAuth";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

function detectEmotions(text) {
  const tags = [];
  if (/always|never|every time|constantly/i.test(text)) tags.push("absolutist language");
  if (/sick of|fed up|hate|can't stand/i.test(text))    tags.push("frustration");
  if (/!{2,}|[A-Z]{4,}/.test(text))                     tags.push("strong emotion");
  if (/unfair|not fair|selfish/i.test(text))             tags.push("blame");
  if (/you (always|never|keep|just)/i.test(text))        tags.push("accusatory tone");
  return tags;
}

// ── styles ────────────────────────────────────────────────────────────────────

const s = {
  page:   { minHeight: "100vh", background: c.bg, fontFamily: "Georgia, serif",
            padding: "40px 20px 80px", display: "flex", flexDirection: "column", alignItems: "center" },
  wrap:   { width: "100%", maxWidth: 780 },

  // header
  header: { textAlign: "center", marginBottom: 44 },
  logo:   { display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12,
            fontFamily: "'Helvetica Neue', sans-serif", fontWeight: 600,
            letterSpacing: 3, textTransform: "uppercase", color: c.accent, marginBottom: 16 },
  logoDot:{ width: 7, height: 7, borderRadius: "50%", background: c.accent },
  h1:     { fontSize: "clamp(28px,5vw,44px)", fontWeight: 400, color: c.text,
            lineHeight: 1.2, marginBottom: 10 },
  h1em:   { color: c.accent, fontStyle: "italic" },
  sub:    { color: c.muted, fontSize: 15, lineHeight: 1.6, maxWidth: 520, margin: "0 auto",
            fontFamily: "'Helvetica Neue', sans-serif" },

  // login screen
  loginBox: { display: "flex", flexDirection: "column", alignItems: "center",
              gap: 20, padding: "48px 32px",
              background: c.surface, border: `1.5px solid ${c.border}`,
              borderRadius: 20, boxShadow: "0 2px 24px rgba(44,40,37,0.08)",
              maxWidth: 400, margin: "0 auto" },
  loginTitle: { fontSize: 18, fontWeight: 500, color: c.text,
                fontFamily: "'Helvetica Neue', sans-serif", textAlign: "center" },
  loginDesc:  { fontSize: 13, color: c.muted, textAlign: "center", lineHeight: 1.6,
                fontFamily: "'Helvetica Neue', sans-serif" },
  btnGoogle:  { display: "flex", alignItems: "center", gap: 10,
                padding: "12px 24px", borderRadius: 12, cursor: "pointer",
                border: `1.5px solid ${c.border}`, background: c.surface,
                fontFamily: "'Helvetica Neue', sans-serif", fontSize: 14, fontWeight: 600,
                color: c.text, boxShadow: "0 1px 8px rgba(44,40,37,0.08)",
                transition: "box-shadow 0.2s" },

  // user bar
  userBar: { display: "flex", alignItems: "center", justifyContent: "flex-end",
             gap: 10, marginBottom: 28 },
  avatar:  { width: 30, height: 30, borderRadius: "50%", objectFit: "cover",
             border: `2px solid ${c.border}` },
  userName:{ fontSize: 13, color: c.muted, fontFamily: "'Helvetica Neue', sans-serif" },
  btnLogout:{ padding: "5px 12px", borderRadius: 8, cursor: "pointer",
              border: `1px solid ${c.border}`, background: "transparent",
              fontFamily: "'Helvetica Neue', sans-serif", fontSize: 11,
              color: c.muted, fontWeight: 600 },

  // panels
  panels: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 },
  panel:  { background: c.surface, border: `1.5px solid ${c.border}`,
            borderRadius: 16, overflow: "hidden",
            boxShadow: "0 2px 16px rgba(44,40,37,0.06)" },
  panelHead: { padding: "11px 16px", borderBottom: `1px solid ${c.border}`,
               background: c.surface2, display: "flex", alignItems: "center",
               justifyContent: "space-between" },
  tagBefore: { fontSize: 9, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase",
               padding: "3px 8px", borderRadius: 100, background: c.warmLight, color: c.warm,
               fontFamily: "'Helvetica Neue', sans-serif" },
  tagAfter:  { fontSize: 9, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase",
               padding: "3px 8px", borderRadius: 100, background: c.accentLight, color: c.accent,
               fontFamily: "'Helvetica Neue', sans-serif" },
  charCount: { fontSize: 10, color: c.muted, fontFamily: "'Helvetica Neue', sans-serif" },
  textarea:  { width: "100%", minHeight: 200, background: "transparent", border: "none",
               outline: "none", resize: "vertical", padding: 18,
               fontFamily: "Georgia, serif", fontSize: 14, lineHeight: 1.7, color: c.text },
  outBody:   { minHeight: 200, padding: 18, fontFamily: "Georgia, serif",
               fontSize: 14, lineHeight: 1.7, color: c.text },
  outEmpty:  { height: 200, display: "flex", flexDirection: "column", alignItems: "center",
               justifyContent: "center", gap: 8, color: "#c0bab2",
               fontFamily: "'Helvetica Neue', sans-serif", fontSize: 13 },
  emoBar:    { padding: "8px 16px", borderTop: `1px solid ${c.border}`, background: c.surface2,
               display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", minHeight: 34,
               fontFamily: "'Helvetica Neue', sans-serif", fontSize: 10, color: c.muted },
  emoTag:    { padding: "2px 7px", borderRadius: 100, background: c.warmLight,
               color: c.warm, fontSize: 9, fontWeight: 700, letterSpacing: 0.5 },

  // buttons
  btnRow:  { display: "flex", gap: 10 },
  btnMain: (dis) => ({ flex: 1, padding: "14px 24px",
                       background: dis ? "#a0c4bc" : c.accent,
                       color: "#fff", border: "none", borderRadius: 14,
                       fontFamily: "'Helvetica Neue', sans-serif", fontSize: 14, fontWeight: 700,
                       cursor: dis ? "not-allowed" : "pointer",
                       boxShadow: dis ? "none" : "0 4px 14px rgba(74,124,111,0.3)",
                       display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }),
  btnCopy: (ok) => ({ padding: "14px 18px",
                      background: ok ? c.accentLight : c.surface,
                      border: `1.5px solid ${ok ? c.accent : c.border}`,
                      color: ok ? c.accent : c.muted, borderRadius: 14, cursor: "pointer",
                      fontFamily: "'Helvetica Neue', sans-serif", fontSize: 12, fontWeight: 600 }),

  errBox: { marginTop: 12, padding: "12px 16px", background: "#fdf0ee",
            border: "1px solid rgba(196,100,74,0.3)", borderRadius: 10, color: c.warm,
            fontFamily: "'Helvetica Neue', sans-serif", fontSize: 12 },

  tips: { marginTop: 32, padding: 22, background: c.surface,
          border: `1px solid ${c.border}`, borderRadius: 16 },
  tipsTitle: { fontSize: 9, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase",
               color: c.muted, fontFamily: "'Helvetica Neue', sans-serif", marginBottom: 12 },
  tip:  { display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" },
  tipDot:{ width: 5, height: 5, borderRadius: "50%", background: c.accent,
           flexShrink: 0, marginTop: 7 },
  tipTxt:{ fontSize: 12, color: c.muted, fontFamily: "'Helvetica Neue', sans-serif", lineHeight: 1.5 },
};

const TIPS = [
  "Stick to the topic at hand — avoid bringing up past grievances.",
  "Frame requests around your children's needs, not your own frustration.",
  "Wait 30 minutes before sending a message written in anger.",
  "Keep texts and emails short — long messages can escalate conflict.",
];

// ── component ─────────────────────────────────────────────────────────────────

export default function CalmBridge() {
  const { user, loading, loginWithGoogle, logout, getFreshToken } = useAuth();

  const [tone,      setTone]      = useState("calm");
  const [topic,     setTopic]     = useState("");
  const [input,     setInput]     = useState("");
  const [output,    setOutput]    = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error,     setError]     = useState("");
  const [copied,    setCopied]    = useState(false);
  const [emotions,  setEmotions]  = useState([]);

  useEffect(() => {
    setEmotions(input.length > 20 ? detectEmotions(input) : []);
  }, [input]);

  async function rewrite() {
    if (!input.trim() || streaming) return;
    setStreaming(true);
    setOutput("");
    setError("");
    setCopied(false);

    try {
      const idToken = await getFreshToken();

      const res = await fetch(`${API_BASE}/rewrite`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${idToken}`,  // 🔒 Firebase token
        },
        body: JSON.stringify({ message: input, tone, topic }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail ?? `HTTP ${res.status}`);
      }

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setOutput(full);
      }
    } catch (e) {
      setError(e.message);
    }

    setStreaming(false);
  }

  function copy() {
    if (!output) return;
    navigator.clipboard.writeText(output).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  // ── loading ──────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ ...s.page, justifyContent: "center" }}>
        <Spinner color={c.accent} />
      </div>
    );
  }

  // ── login screen ─────────────────────────────────────────────────────────
  if (!user) {
    return (
      <div style={s.page}>
        <div style={s.wrap}>
          <header style={s.header}>
            <div style={s.logo}><div style={s.logoDot} /> Reply Right</div>
            <h1 style={s.h1}>Turn tension into <span style={s.h1em}>clarity.</span></h1>
            <p style={s.sub}>Rewrite emotionally charged co-parenting messages — keeping the focus where it matters most: your children.</p>
          </header>

          <div style={s.loginBox}>
            <div style={{ fontSize: 36 }}>🌿</div>
            <div style={s.loginTitle}>Sign in to continue</div>
            <div style={s.loginDesc}>
              Your messages are private and never stored.<br />
              Sign in to access CalmBridge.
            </div>
            <button style={s.btnGoogle} onClick={loginWithGoogle}>
              <GoogleIcon />
              Continue with Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── main app ─────────────────────────────────────────────────────────────
  return (
    <div style={s.page}>
      <div style={s.wrap}>

        <header style={s.header}>
          <div style={s.logo}><div style={s.logoDot} /> Reply Right</div>
          <h1 style={s.h1}>Turn tension into <span style={s.h1em}>clarity.</span></h1>
          <p style={s.sub}>Rewrite emotionally charged co-parenting messages — keeping the focus where it matters most: your children.</p>
        </header>

        {/* User bar */}
        <div style={s.userBar}>
          {user.photoURL && <img src={user.photoURL} alt="" style={s.avatar} />}
          <span style={s.userName}>{user.displayName ?? user.email}</span>
          <button style={s.btnLogout} onClick={logout}>Sign out</button>
        </div>

        {/* Tone & Topic */}
        <ToneSelector value={tone} onChange={setTone} />
        <TopicSelector value={topic} onChange={setTopic} />

        {/* Panels */}
        <div style={s.panels}>
          {/* Input */}
          <div style={s.panel}>
            <div style={s.panelHead}>
              <span style={s.tagBefore}>Original</span>
              <span style={s.charCount}>{input.length} chars</span>
            </div>
            <textarea
              style={s.textarea}
              placeholder={`Paste or type your message here...\n\nExample: "You ALWAYS cancel last minute and it's not fair to the kids."`}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.ctrlKey && e.key === "Enter" && rewrite()}
            />
            <div style={s.emoBar}>
              {emotions.length > 0
                ? <><span>Detected:</span>{emotions.map(em => <span key={em} style={s.emoTag}>{em}</span>)}</>
                : <span>Emotion analysis appears here</span>}
            </div>
          </div>

          {/* Output */}
          <div style={s.panel}>
            <div style={s.panelHead}>
              <span style={s.tagAfter}>Rewritten</span>
              {output && <span style={s.charCount}>{output.length} chars</span>}
            </div>
            <div style={s.outBody}>
              {output
                ? <span>{output}{streaming && <span style={{ borderLeft: `2px solid ${c.accent}`, marginLeft: 2 }} />}</span>
                : <div style={s.outEmpty}><span style={{ fontSize: 28, opacity: 0.4 }}>✉️</span><span>Rewritten message appears here</span></div>}
            </div>
            {output && !streaming && (
              <div style={{ ...s.emoBar, color: c.accent }}>
                ✓ Rewritten with a <strong style={{ marginLeft: 4 }}>{TONES[tone].label}</strong> tone
              </div>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div style={s.btnRow}>
          <button
            style={s.btnMain(!input.trim() || streaming)}
            disabled={!input.trim() || streaming}
            onClick={rewrite}
          >
            {streaming ? <><Spinner /> Rewriting...</> : "✦ Rewrite Message"}
          </button>
          {output && !streaming && (
            <button style={s.btnCopy(copied)} onClick={copy}>
              {copied ? "✓ Copied!" : "Copy"}
            </button>
          )}
        </div>

        {error && <div style={s.errBox}>⚠️ {error}</div>}

        {/* Tips */}
        <div style={s.tips}>
          <div style={s.tipsTitle}>Tips for better co-parenting communication</div>
          {TIPS.map((tip, i) => (
            <div key={i} style={s.tip}>
              <div style={s.tipDot} />
              <span style={s.tipTxt}>{tip}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        textarea::placeholder { color: #c0bab2; }
        @media (max-width: 600px) {
          .panels { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

// ── small components ──────────────────────────────────────────────────────────

function Spinner({ color = "white" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83">
        <animateTransform attributeName="transform" type="rotate"
          from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
      </path>
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
  );
}
