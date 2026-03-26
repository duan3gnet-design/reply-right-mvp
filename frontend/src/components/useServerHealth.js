import { useState, useEffect, useRef } from "react";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export function useServerHealth() {
  const [ready, setReady] = useState(false);
  const [msg,   setMsg]   = useState("Connecting to server...");
  const mountedRef        = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    let attempts = 0;
    const MAX    = 5;
    const timers = [];

    async function check() {
      if (!mountedRef.current) return;

      try {
        const controller = new AbortController();
        const abortTimer = setTimeout(() => controller.abort(), 8000);
        timers.push(abortTimer);

        const res = await fetch(`${API_BASE}/health`, { signal: controller.signal });
        clearTimeout(abortTimer);

        if (!mountedRef.current) return;
        if (res.ok) setReady(true);
        else setMsg("Server is unavailable. Please try again later.");
      } catch {
        if (!mountedRef.current) return;
        attempts += 1;
        if (attempts < MAX) {
          setMsg(`Starting server… (attempt ${attempts}/${MAX})`);
          const t = setTimeout(check, 5000);
          timers.push(t);
        } else {
          setMsg("Server took too long to respond. Click Refresh to try again.");
        }
      }
    }

    check();

    return () => {
      mountedRef.current = false;
      timers.forEach(clearTimeout);
    };
  }, []);

  return { ready, msg };
}