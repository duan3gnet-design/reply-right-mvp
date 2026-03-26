import { useState, useEffect, useMemo } from "react";
import { TONES } from "./constants";
import { ToneSelector, TopicSelector } from "./MessageSelector";
import { useAuth }          from "./useAuth";
import { useHistory }       from "./useHistory";
import { useRewrite, detectEmotions } from "./useRewrite";
import { useServerHealth }  from "./useServerHealth";
import LoginScreen          from "./LoginScreen";
import LoadingScreen        from "./LoadingScreen";
import HistoryPanel         from "./HistoryPanel";
import AppHeader            from "./AppHeader";
import RewritePanel         from "./RewritePanel";
import UsageBar             from "./UsageBar";
import TipsSection          from "./TipsSection";
import * as s               from "./styles";

const REWRITE_LIMIT = 5;

export default function CalmBridge() {
  const { user, token, loading, loginWithGoogle, logout } = useAuth();
  const { history, loading: histLoading, fetchHistory, saveHistory, deleteHistory } = useHistory(token);
  const { ready: serverReady, msg: serverMsg } = useServerHealth();
  const { output, streaming, error, copied, rewrite, copy } = useRewrite({
    token, history, saveHistory, REWRITE_LIMIT,
  });

  const [showHistory, setShowHistory] = useState(false);
  const [tone,        setTone]        = useState("calm");
  const [topic,       setTopic]       = useState("");
  const [input,       setInput]       = useState("");
  const emotions = useMemo(() => input.length > 20 ? detectEmotions(input) : [], [input]);

  useEffect(() => {
    if (!user || !token) return;
    const t = setTimeout(fetchHistory, 0);
    return () => clearTimeout(t);
  }, [user, token, fetchHistory]);

  // ── loading ────────────────────────────────────────────────────────────────
  if (loading || !serverReady) {
    return <LoadingScreen msg={serverMsg} ready={serverReady} />;
  }

  // ── login ──────────────────────────────────────────────────────────────────
  if (!user) return <LoginScreen onLogin={loginWithGoogle} />;

  const atLimit  = history.length >= REWRITE_LIMIT;
  const canWrite = !!(input.trim()) && !streaming && !atLimit;

  // ── main ───────────────────────────────────────────────────────────────────
  return (
    <>
      <title>Reply right</title>
      
      <div style={s.page}>
        <div style={s.wrap}>

          <AppHeader
            user={user}
            onHistory={() => { fetchHistory(); setShowHistory(true); }}
            onLogout={logout}
          />

          {showHistory && (
            <HistoryPanel
              history={history}
              loading={histLoading}
              onDelete={deleteHistory}
              onClose={() => setShowHistory(false)}
            />
          )}

          <ToneSelector value={tone} onChange={setTone} />
          <TopicSelector value={topic} onChange={setTopic} />

          <RewritePanel
            input={input}
            output={output}
            streaming={streaming}
            emotions={emotions}
            tone={tone}
            onInput={setInput}
            onRewrite={() => rewrite({ input, tone, topic })}
          />

          {/* Action row */}
          <div style={s.btnRow}>
            <button
              style={s.btnMain(!canWrite)}
              disabled={!canWrite}
              onClick={() => rewrite({ input, tone, topic })}
            >
              {streaming
                ? <><ButtonSpinner /> Rewriting…</>
                : "✦ Rewrite Message"}
            </button>
            {output && !streaming && (
              <button style={s.btnCopy(copied)} onClick={() => copy(output)}>
                {copied ? "✓ Copied!" : "Copy"}
              </button>
            )}
          </div>

          <UsageBar used={history.length} limit={REWRITE_LIMIT} />

          {error && <div style={s.errBox}>⚠️ {error}</div>}

          <TipsSection />

        </div>
      </div>
    </>
  );
}

function ButtonSpinner() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83">
        <animateTransform attributeName="transform" type="rotate"
          from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
      </path>
    </svg>
  );
}