import { useEffect, useState } from "react";
import { supabase } from "../supabase";
export function useEnhancedSearch(query: string) {
  const [result, setResult] = useState<{ query: string; expansions: string[] }>({
    query: "",
    expansions: [],
  });
  useEffect(() => {
    let active = true;
    if (!query.trim() || import.meta.env.VITE_AI_SEARCH_ENABLED !== "true") return;
    const controller = new AbortController();
    void supabase.functions
      .invoke("search-expansion", {
        body: { query: query.slice(0, 160) },
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (active)
          setResult({ query, expansions: Array.isArray(data?.expansions) ? data.expansions : [] });
      })
      .catch(() => {});
    return () => {
      active = false;
      controller.abort();
    };
  }, [query]);
  return result.query === query ? result.expansions : [];
}
