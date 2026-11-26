"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client-api";

type State<T> = { key: string | null; data: T | null; error: string | null };

/**
 * Minimal data-fetching hook for dashboard screens.
 * Keeps previous data while refetching, aborts stale requests, and exposes reload().
 */
export function useApi<T>(url: string | null) {
  const [nonce, setNonce] = useState(0);
  const [state, setState] = useState<State<T>>({ key: null, data: null, error: null });
  const key = url ? `${url}#${nonce}` : null;

  useEffect(() => {
    if (!url || !key) return;
    const c = new AbortController();
    api<T>(url, { signal: c.signal })
      .then((data) => setState({ key, data, error: null }))
      .catch((e: Error) => {
        if (e.name !== "AbortError") setState((s) => ({ key, data: s.data, error: e.message }));
      });
    return () => c.abort();
  }, [url, key]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const setData = useCallback((data: T) => setState((s) => ({ ...s, data })), []);

  return { data: state.data, error: state.key === key ? state.error : null, loading: Boolean(key) && state.key !== key, reload, setData };
}
