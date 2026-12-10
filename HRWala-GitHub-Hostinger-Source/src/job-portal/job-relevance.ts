import { relatedMatch, terms } from "../../supabase/functions/_shared/job-matching";
import type { Job } from "./jobs";
import { supabase } from "../supabase";
export { relatedMatch };
const key = (id: string) => `hrwala-interests:${id}`;
let owner = "";
export async function recordInterest(query: string) {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  owner = session?.user.id || "";
  if (!owner || !query.trim()) return;
  try {
    const list = JSON.parse(localStorage.getItem(key(owner)) || "[]") as string[];
    localStorage.setItem(
      key(owner),
      JSON.stringify([query.trim().slice(0, 120), ...list].slice(0, 40)),
    );
    window.dispatchEvent(new Event("hrwala-interest-updated"));
    void supabase
      .from("hrwala_search_interests")
      .upsert({
        id: owner,
        queries: [query.trim().slice(0, 120), ...list].slice(0, 40),
        updated_at: new Date().toISOString(),
      })
      .then(() => {});
  } catch {}
}
export function interestScore(job: Job, id: string) {
  try {
    const history = JSON.parse(localStorage.getItem(key(id)) || "[]") as string[];
    return history.reduce(
      (score, query, index) =>
        score +
        (relatedMatch(query, `${job.title} ${job.sector} ${job.record?.skills || ""}`)
          ? 1 / (index + 1)
          : 0),
      0,
    );
  } catch {
    return 0;
  }
}
export function queryTerms(value: string) {
  return terms(value);
}

export async function loadInterests(id: string) {
  const { data } = await supabase
    .from("hrwala_search_interests")
    .select("queries")
    .eq("id", id)
    .maybeSingle();
  if (Array.isArray(data?.queries)) {
    localStorage.setItem(key(id), JSON.stringify(data.queries));
    window.dispatchEvent(new Event("hrwala-interest-updated"));
  }
}
