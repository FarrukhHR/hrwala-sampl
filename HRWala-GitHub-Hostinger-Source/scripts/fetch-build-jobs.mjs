// SEO snapshots must not make deployment depend on database availability.
export async function fetchBuildJobs(
  apiUrl,
  apiKey,
  { fetcher = fetch, timeoutMs = 15000, attempts = 2 } = {},
) {
  const jobs = [];
  for (let offset = 0; ; offset += 500) {
    let rows;
    for (let attempt = 0; attempt < attempts; attempt++) {
      try {
        const response = await fetcher(
          `${apiUrl}/rest/v1/hrwala_jobs?select=*&status=eq.Open&order=created_at.desc,id&offset=${offset}&limit=500`,
          { headers: { apikey: apiKey }, signal: AbortSignal.timeout(timeoutMs) },
        );
        if (!response.ok) throw new Error(`Job API status ${response.status}`);
        rows = await response.json();
        if (!Array.isArray(rows)) throw new Error("Invalid jobs response");
        break;
      } catch (error) {
        if (attempt === attempts - 1) return { available: false, jobs: [], error: String(error) };
      }
    }
    jobs.push(...rows);
    if (rows.length < 500) return { available: true, jobs };
  }
}
