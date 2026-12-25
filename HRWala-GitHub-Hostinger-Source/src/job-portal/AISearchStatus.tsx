import type { AISearchResult } from "./useEnhancedSearch";
export default function AISearchStatus({
  query,
  loading,
  error,
  result,
}: {
  query: string;
  loading?: boolean;
  error?: string;
  result?: AISearchResult;
}) {
  if (!query.trim()) return null;
  return (
    <div
      className="hrwala-ai-search-status"
      role="status"
      style={{ fontSize: 13, lineHeight: 1.6, color: "#45556c", padding: "8px 0" }}
    >
      {loading ? (
        "Understanding your search..."
      ) : error ? (
        error
      ) : result && !result.is_search_intent ? (
        <>
          This search is for jobs, skills, companies and locations.{" "}
          <button
            type="button"
            style={{ color: "#0144ab", cursor: "pointer" }}
            onClick={() =>
              window.dispatchEvent(new CustomEvent("hrwala-open-ai", { detail: query }))
            }
          >
            Ask HRwala AI instead
          </button>
        </>
      ) : result ? (
        "AI search applied. Your selected filters still apply."
      ) : null}
    </div>
  );
}
