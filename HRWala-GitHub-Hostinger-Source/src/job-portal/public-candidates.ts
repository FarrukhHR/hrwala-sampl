import { publicDirectoryClient } from "../supabase";
import { buildCandidateRecord, type CandidateDirectoryRecord } from "./live-candidates";

const CACHE_KEY = "hrwala-public-candidate-summaries-v1";
const text = (value: unknown) => (typeof value === "string" ? value : "");
const rows = (value: unknown): string[][] =>
  Array.isArray(value)
    ? value.filter(Array.isArray).map((row) => [text(row[0]), text(row[1])])
    : [];

export function publicCandidateRecord(value: unknown): CandidateDirectoryRecord | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const payload =
    row.payload && typeof row.payload === "object" ? (row.payload as Record<string, unknown>) : {};
  if (!text(row.id) || !text(payload.fullName).trim()) return null;
  // Construct from an allowlist, including when reading a browser cache.
  return buildCandidateRecord(
    text(row.id),
    {
      fullName: text(payload.fullName),
      city: text(payload.city),
      profileComplete: "true",
      academics: rows(payload.education),
      certifications: rows(payload.certifications),
      professionEntries: [
        [text(payload.headline), text(payload.sector), text(payload.experienceYears)],
      ],
      skillEntries: Array.isArray(payload.skills)
        ? payload.skills.map((skill) => [text(skill)])
        : [],
      availability: text(payload.availability),
    },
    text(row.photo_data),
    text(row.updated_at),
  );
}

export function readCachedPublicCandidateCards(): CandidateDirectoryRecord[] {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (!cached || !Array.isArray(cached.rows)) return [];
    if (navigator.onLine !== false && Date.now() - cached.savedAt > 60 * 60 * 1000) return [];
    return cached.rows
      .map(publicCandidateRecord)
      .filter((row: CandidateDirectoryRecord | null): row is CandidateDirectoryRecord => !!row);
  } catch {
    return [];
  }
}

export function cachePublicCandidateCards(records: CandidateDirectoryRecord[]) {
  try {
    const cards = records.slice(0, 200).map((record) => ({
      id: record.id,
      updated_at: record.updatedAt,
      photo_data: record.photoUrl,
      payload: {
        fullName: record.fullName,
        city: record.city,
        headline: record.headline,
        sector: record.sector,
        experienceYears: record.experienceYears,
        availability: record.availability,
        education: record.academics.map((row) => row.slice(0, 2)),
        certifications: record.certifications.map((row) => row.slice(0, 2)),
        skills: record.skills.map((row) => row[0] || ""),
      },
    }));
    localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), rows: cards }));
  } catch {
    /* A full cache must not stop public browsing. */
  }
}

export async function listPublicCandidateCards(
  signal?: AbortSignal,
  onPage?: (records: CandidateDirectoryRecord[]) => void,
  options: { limit?: number; initialPageSize?: number } = {},
) {
  const records: CandidateDirectoryRecord[] = [];
  const limit = options.limit === undefined ? Infinity : Math.max(0, Math.floor(options.limit));
  for (let offset = 0; records.length < limit && !signal?.aborted;) {
    const pageSize = Math.min(
      offset === 0 ? Math.min(100, Math.max(1, Math.floor(options.initialPageSize || 24))) : 100,
      limit - records.length,
    );
    let query = publicDirectoryClient.rpc("hrwala_public_candidate_cards", {
      p_limit: pageSize,
      p_offset: offset,
    });
    if (signal) query = query.abortSignal(signal);
    const { data, error } = await query;
    if (error) throw new Error("Candidate cards could not be loaded. Please try again shortly.");
    for (const row of data || []) {
      const card = publicCandidateRecord(row);
      if (card) records.push(card);
    }
    if (!signal?.aborted) onPage?.([...records]);
    if (!data || data.length < pageSize) break;
    offset += pageSize;
  }
  return records;
}
