import { supabase } from "../supabase";
import type { CvDraft } from "./cv-profile-parser";
import { applyAiCvExtraction } from "./cv-ai-mapping";
import type { CvAIExtraction } from "../../supabase/functions/_shared/cv-extraction";
export async function refineCvWithAI(
  text: string,
  local: CvDraft,
  signal?: AbortSignal,
): Promise<{ draft: CvDraft; enhanced: boolean }> {
  if (text.length > 60000 || import.meta.env.VITE_AI_CV_ENABLED === "false")
    return { draft: local, enhanced: false };
  const controller = typeof AbortController === "function" ? new AbortController() : undefined;
  const timeout = controller ? setTimeout(() => controller.abort(), 55000) : undefined;
  const onAbort = () => controller?.abort();
  if (controller) signal?.addEventListener("abort", onAbort, { once: true });
  const hasAbortHelpers =
    typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function";
  const requestSignal = controller
    ? controller.signal
    : signal && hasAbortHelpers && typeof AbortSignal.any === "function"
      ? AbortSignal.any([signal, AbortSignal.timeout(55000)])
      : hasAbortHelpers
        ? AbortSignal.timeout(55000)
        : signal;
  try {
    const { data, error } = await supabase.functions.invoke("ai-cv-extract", {
      body: { text },
      ...(requestSignal ? { signal: requestSignal } : {}),
    });
    if (error || !data?.extracted || signal?.aborted) return { draft: local, enhanced: false };
    const ai = data.extracted as CvAIExtraction;
    if (
      !ai.personal ||
      ![ai.academics, ai.experiences, ai.certifications, ai.skills].every(Array.isArray)
    )
      return { draft: local, enhanced: false };
    const hasValues =
      Object.values(ai.personal).some(Boolean) ||
      ai.academics.length > 0 ||
      ai.experiences.length > 0 ||
      ai.certifications.length > 0 ||
      ai.skills.length > 0;
    if (!hasValues) return { draft: local, enhanced: false };
    return { draft: applyAiCvExtraction(local, ai), enhanced: true };
  } catch {
    return { draft: local, enhanced: false };
  } finally {
    if (timeout !== undefined) clearTimeout(timeout);
    if (controller) signal?.removeEventListener("abort", onAbort);
  }
}
