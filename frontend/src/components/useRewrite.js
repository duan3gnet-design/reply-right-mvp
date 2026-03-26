import { useCallback, useReducer } from "react";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export function detectEmotions(text) {
  const tags = [];
  if (/always|never|every time|constantly/i.test(text)) tags.push("absolutist language");
  if (/sick of|fed up|hate|can't stand/i.test(text))    tags.push("frustration");
  if (/!{2,}|[A-Z]{4,}/.test(text))                     tags.push("strong emotion");
  if (/unfair|not fair|selfish/i.test(text))             tags.push("blame");
  if (/you (always|never|keep|just)/i.test(text))        tags.push("accusatory tone");
  return tags;
}

const initialState = { output: "", streaming: false, error: "", copied: false };

function reducer(state, action) {
  switch (action.type) {
    case "START":   return { ...initialState, streaming: true };
    case "CHUNK":   return { ...state, output: action.payload };
    case "DONE":    return { ...state, streaming: false };
    case "ERROR":   return { ...state, streaming: false, error: action.payload };
    case "COPIED":  return { ...state, copied: true };
    case "UNCOPY":  return { ...state, copied: false };
    case "RESET":   return initialState;
    default:        return state;
  }
}

export function useRewrite({ token, history, saveHistory, REWRITE_LIMIT }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const rewrite = useCallback(async ({ input, tone, topic }) => {
    if (!input.trim() || state.streaming) return;
    if (history.length >= REWRITE_LIMIT) {
      dispatch({ type: "ERROR", payload: `You've reached the ${REWRITE_LIMIT}-rewrite limit. Delete some history to continue.` });
      return;
    }

    dispatch({ type: "START" });

    try {
      const res = await fetch(`${API_BASE}/rewrite`, {
        method: "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": `Bearer ${token}`,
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
        dispatch({ type: "CHUNK", payload: full });
      }

      dispatch({ type: "DONE" });
      await saveHistory({ original: input, rewritten: full, tone, topic });
    } catch (e) {
      dispatch({ type: "ERROR", payload: e.message });
    }
  }, [token, history, saveHistory, REWRITE_LIMIT, state.streaming]);

  const copy = useCallback(async (text) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    dispatch({ type: "COPIED" });
    setTimeout(() => dispatch({ type: "UNCOPY" }), 2000);
  }, []);

  const reset = useCallback(() => dispatch({ type: "RESET" }), []);

  return {
    output:    state.output,
    streaming: state.streaming,
    error:     state.error,
    copied:    state.copied,
    rewrite,
    copy,
    reset,
  };
}