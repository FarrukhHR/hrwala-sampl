export function fetchBuildJobs(
  apiUrl: string,
  apiKey: string,
  options?: { fetcher?: typeof fetch; timeoutMs?: number; attempts?: number },
): Promise<{
  available: boolean;
  jobs: Array<{
    id: string;
    payload: Record<string, any>;
    created_at: string;
    updated_at?: string;
    status: string;
  }>;
  error?: string;
}>;
