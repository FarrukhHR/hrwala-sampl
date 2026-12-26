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
  try {
    const { data, error } = await supabase.functions.invoke("ai-cv-extract", {
      body: { text },
      signal: signal
        ? AbortSignal.any([signal, AbortSignal.timeout(55000)])
        : AbortSignal.timeout(55000),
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
  }
}
