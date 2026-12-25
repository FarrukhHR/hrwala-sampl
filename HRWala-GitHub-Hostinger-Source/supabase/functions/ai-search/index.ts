import {
  corsHeaders,
  claimAIRequest,
  getBearerToken,
  jsonResponse,
} from "../_shared/ai-helpers.ts";
import { runAISearch } from "../_shared/ai-job-search.ts";
Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405);
  let body;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body." }, 400);
  }
  const query = typeof body?.query === "string" ? body.query.trim() : "";
  if (!query || query.length > 400)
    return jsonResponse({ error: "Enter a search of 1 to 400 characters." }, 400);
  const limit =
    typeof body.limit === "number" && Number.isFinite(body.limit)
      ? Math.max(1, Math.min(30, Math.trunc(body.limit)))
      : 12;
  try {
    if (!(await claimAIRequest(req, "search")))
      return jsonResponse({ error: "Search limit reached. Please try again shortly." }, 429);
    return jsonResponse(
      await runAISearch(
        query,
        limit,
        body.scope === "candidates" ? "candidates" : "jobs",
        getBearerToken(req) || undefined,
      ),
    );
  } catch (error) {
    console.error("AI search failed:", error instanceof Error ? error.message : "unknown");
    return jsonResponse({ error: "AI search is temporarily unavailable. Please try again." }, 503);
  }
});
