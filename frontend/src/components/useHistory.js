import { useState, useCallback } from "react";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export function useHistory(token) {
  const [history,  setHistory]  = useState([]);
  const [loading,  setLoading]  = useState(false);

  const fetchHistory = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/history`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setHistory(data.map(item => ({
        ...item,
        createdAt: new Date(item.createdAt),
      })));
    } catch { /* ignore */ }
    setLoading(false);
  }, [token]);

  const saveHistory = useCallback(async ({ original, rewritten, tone, topic }) => {
    if (!token) return;
    try {
      await fetch(`${API_BASE}/history`, {
        method:  "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ original, rewritten, tone, topic }),
      });
      setHistory(prev => [{
        id: Date.now().toString(),
        original, rewritten, tone, topic,
        createdAt: new Date(),
      }, ...prev]);
    } catch { /* ignore */ }
  }, [token]);

  const deleteHistory = useCallback(async (id) => {
    if (!token) return;
    setHistory(prev => prev.filter(h => h.id !== id));
    try {
      await fetch(`${API_BASE}/history/${id}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch { /* ignore */ }
  }, [token]);

  return { history, loading, fetchHistory, saveHistory, deleteHistory };
}