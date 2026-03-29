import { c } from "./constants";

const s = {
  page: {
    minHeight: "100vh", background: c.bg, fontFamily: "Georgia, serif",
    padding: "40px 20px 80px", display: "flex", flexDirection: "column", alignItems: "center",
  },
  wrap:   { width: "100%", maxWidth: 780 },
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
  box:    { display: "flex", flexDirection: "column", alignItems: "center",
            gap: 20, padding: "48px 32px",
            background: c.surface, border: `1.5px solid ${c.border}`,
            borderRadius: 20, boxShadow: "0 2px 24px rgba(44,40,37,0.08)",
            maxWidth: 400, margin: "0 auto" },
  title:  { fontSize: 18, fontWeight: 500, color: c.text,
            fontFamily: "'Helvetica Neue', sans-serif", textAlign: "center" },
  desc:   { fontSize: 13, color: c.muted, textAlign: "center", lineHeight: 1.6,
            fontFamily: "'Helvetica Neue', sans-serif" },
  btn:    { display: "flex", alignItems: "center", gap: 10,
            padding: "12px 24px", borderRadius: 12, cursor: "pointer",
            border: `1.5px solid ${c.border}`, background: c.surface,
            fontFamily: "'Helvetica Neue', sans-serif", fontSize: 14, fontWeight: 600,
            color: c.text, boxShadow: "0 1px 8px rgba(44,40,37,0.08)", transition: "box-shadow 0.2s" },
};

/**
 * Props:
 *   onLogin {function} — called when user clicks "Continue with Google"
 */
export default function LoginScreen({ onLogin }) {
  return (
    <>
      <title>Login</title>
      <div style={s.page}>
        <div style={s.wrap}>
          <header style={s.header}>
            <div style={s.logo}>
              <div style={s.logoDot} /> Reply Right
            </div>
            <h1 style={s.h1}>
              Turn tension into <span style={s.h1em}>clarity.</span>
            </h1>
            <p style={s.sub}>
              Rewrite emotionally charged co-parenting messages — keeping the
              focus where it matters most: your children.
            </p>
          </header>

          <div style={s.box}>
            <div style={{ fontSize: 36 }}>🌿</div>
            <div style={s.title}>Sign in to continue</div>
            <div style={s.desc}>
              Your messages are private and never stored.
              <br />
              Sign in to access Reply Right.
            </div>
            <button style={s.btn} onClick={onLogin}>
              <GoogleIcon />
              Continue with Google
            </button>
          </div>
        </div>
      </div>
    </>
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