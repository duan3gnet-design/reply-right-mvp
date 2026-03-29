import { c } from "./constants";
import { font } from "./styles";

/**
 * Props:
 *   msg     {string}   — status message
 *   ready   {boolean}  — if true, show auth spinner only
 */
export default function LoadingScreen({ msg, ready }) {
  return (
    <>
      <title>Loading</title>
      <div
        style={{
          minHeight: "100vh",
          background: c.bg,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 20,
          fontFamily: font.sans,
          padding: 24,
        }}
      >
        {/* Branded mark */}
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: c.accentLight,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 4,
          }}
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <circle cx="11" cy="11" r="4" fill={c.accent} />
            <circle
              cx="11"
              cy="11"
              r="9"
              stroke={c.accent}
              strokeWidth="1.5"
              strokeOpacity="0.35"
            />
          </svg>
        </div>

        <Spinner color={c.accent} />

        {!ready && (
          <>
            <p
              style={{
                fontSize: 13,
                color: c.muted,
                textAlign: "center",
                maxWidth: 260,
                lineHeight: 1.7,
                margin: 0,
              }}
            >
              {msg}
            </p>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: "8px 20px",
                borderRadius: 10,
                border: `1.5px solid ${c.accent}`,
                background: "transparent",
                color: c.accent,
                fontFamily: font.sans,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Refresh
            </button>
          </>
        )}
      </div>
    </>
  );
}

function Spinner({ color = "white" }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83">
        <animateTransform attributeName="transform" type="rotate"
          from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
      </path>
    </svg>
  );
}
