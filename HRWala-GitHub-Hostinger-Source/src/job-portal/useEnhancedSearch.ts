import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import type { Job } from "./jobs";
export type AISearchResult = {
  is_search_intent: boolean;
  expansions: string[];
  jobs?: { id: string }[];
  filters: {
    keyword_query?: string | null;
    city?: string | null;
    work_mode?: string | null;
    min_experience_years?: number | null;
    min_salary_pkr?: number | null;
    max_experience_years?: number | null;
    job_type?: string | null;
  };
};
const cache = new Map<string, { saved: number; result: AISearchResult }>();
export function useAISearch(query: string, scope: "jobs" | "candidates" = "jobs") {
  const [state, setState] = useState<{
    key: string;
    result?: AISearchResult;
    loading?: boolean;
    error?: string;
  }>({ key: "" });
  const key = scope + ":" + query.trim();
  useEffect(() => {
    if (
      !query.trim() ||
      query.trim().length < 2 ||
      import.meta.env.VITE_AI_SEARCH_ENABLED === "false"
    )
      return;
    const controller = new AbortController();
    const existing = cache.get(key);
    if (existing && Date.now() - existing.saved < 300000) {
      setState({ key, result: existing.result });
      return;
    }
    const timer = setTimeout(async () => {
      setState({ key, loading: true });
      try {
        const { data, error } = await supabase.functions.invoke("ai-search", {
          body: { query: query.trim().slice(0, 400), scope },
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (error || data?.error)
          throw new Error(
            "AI search is temporarily unavailable. Standard search is still available.",
          );
        if (!data || typeof data.is_search_intent !== "boolean" || !data.filters)
          throw new Error("Invalid search response.");
        const result: AISearchResult = {
          ...data,
          expansions: Array.isArray(data.expansions) ? data.expansions : [],
        };
        if (cache.size > 50) cache.delete(cache.keys().next().value!);
        cache.set(key, { saved: Date.now(), result });
        setState({ key, result });
      } catch (error) {
        if (!controller.signal.aborted)
          setState({
            key,
            error: error instanceof Error ? error.message : "AI search unavailable.",
          });
      }
    }, 650);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, query, scope]);
  return state.key === key && query.trim() ? state : { key };
}
export function useEnhancedSearch(query: string) {
  return useAISearch(query).result?.expansions || [];
}
export function matchesAIJob(job: Job, result?: AISearchResult): boolean {
  if (!result?.is_search_intent) return !result;
  const f = result.filters;
  if (f.city && !job.city.toLowerCase().includes(f.city.toLowerCase())) return false;
  const record = job.record;
  if (f.job_type && job.type.toLowerCase() !== f.job_type.toLowerCase()) return false;
  if (f.max_experience_years != null) {
    const years = job.experience.match(/\d+/g)?.map(Number) || [];
    if (!years.length || Math.min(...years) > f.max_experience_years) return false;
  }
  if (
    f.work_mode &&
    (record?.workMode || (job.remote ? "Remote" : "On-site")).toLowerCase().replace(/[ -]/g, "") !==
      f.work_mode.toLowerCase().replace(/[ -]/g, "")
  )
    return false;
  if (f.min_experience_years != null) {
    const years = job.experience.match(/\d+/g)?.map(Number) || [];
    if (!years.length || Math.max(...years) < f.min_experience_years) return false;
  }
  if (f.min_salary_pkr != null) {
    const salary = record?.salaryRange || "";
    if (record?.salaryCurrency && record.salaryCurrency !== "PKR") return false;
    if (record?.salaryPeriod && record.salaryPeriod !== "Monthly") return false;
    if (/USD|EUR|GBP|AED|SAR|year|hour|week|day|quarter|project/i.test(salary)) return false;
    const values =
      salary
        .split("/")[0]
        .match(/[\d,]+/g)
        ?.map((v) => Number(v.replace(/,/g, ""))) || [];
    if (!values.length || Math.max(...values) < f.min_salary_pkr) return false;
  }
  return true;
}
