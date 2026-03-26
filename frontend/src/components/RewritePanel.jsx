import { c } from "./constants";
import { TONES } from "./constants";
import * as s from "./styles";

function Cursor() {
  return (
    <span
      style={{
        display: "inline-block",
        width: 2,
        height: "1em",
        background: c.accent,
        marginLeft: 2,
        verticalAlign: "text-bottom",
        animation: "blink 1s step-end infinite",
      }}
    />
  );
}

/**
 * Props:
 *   input       {string}
 *   output      {string}
 *   streaming   {boolean}
 *   emotions    {string[]}
 *   tone        {string}
 *   onInput     {function}
 *   onRewrite   {function}  — called on Ctrl+Enter
 */
export default function RewritePanel({
  input,
  output,
  streaming,
  emotions,
  tone,
  onInput,
  onRewrite,
}) {
  return (
    <>
      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        textarea::placeholder { color: #c0bab2; }
        @media (max-width: 580px) {
          .rr-panels { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div className="rr-panels" style={s.panels}>
        {/* ── Before ─────────────────────────────────────────── */}
        <div style={s.panel}>
          <div style={s.panelHead}>
            <span style={s.tagBefore}>Original</span>
            <span style={s.charCount}>{input.length} chars</span>
          </div>

          <textarea
            style={s.textarea}
            placeholder={`Paste or type your message here…\n\nExample: "You ALWAYS cancel last minute and it's not fair to the kids."`}
            value={input}
            onChange={(e) => onInput(e.target.value)}
            onKeyDown={(e) => e.ctrlKey && e.key === "Enter" && onRewrite()}
          />

          <div style={s.emoBar}>
            {emotions.length > 0 ? (
              <>
                <span>Detected:</span>
                {emotions.map((em) => (
                  <span key={em} style={s.emoTag}>{em}</span>
                ))}
              </>
            ) : (
              <span>Emotion analysis appears here</span>
            )}
          </div>
        </div>

        {/* ── After ──────────────────────────────────────────── */}
        <div style={s.panel}>
          <div style={s.panelHead}>
            <span style={s.tagAfter}>Rewritten</span>
            {output && <span style={s.charCount}>{output.length} chars</span>}
          </div>

          <div style={s.outBody}>
            {output ? (
              <span>
                {output}
                {streaming && <Cursor />}
              </span>
            ) : (
              <div style={s.outEmpty}>
                <span style={{ fontSize: 28, opacity: 0.4 }}>✉️</span>
                <span>Rewritten message appears here</span>
              </div>
            )}
          </div>

          {output && !streaming && (
            <div style={{ ...s.emoBar, color: c.accent }}>
              ✓ Rewritten with a{" "}
              <strong style={{ marginLeft: 4 }}>{TONES[tone]?.label}</strong> tone
            </div>
          )}
        </div>
      </div>
    </>
  );
}
