import { t as supabase } from "../prerender.mjs";
import { n as normalizeCvFieldValue } from "./cv-profile-parser-C5T_q07F.js";
// src/job-portal/cv-ai-mapping.ts
var normalize = (value) => value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
function rows(value) {
	try {
		const data = JSON.parse(value || "[]");
		return Array.isArray(data) ? data.filter((row) => row && typeof row === "object") : [];
	} catch {
		return [];
	}
}
function matches(a, b, keys) {
	const equal = keys.filter((key) => a[key] && b[key] && normalize(normalizeCvFieldValue(key, a[key])) === normalize(normalizeCvFieldValue(key, b[key])));
	return equal.length >= 2 || equal.includes(keys[0]) && keys.slice(1).every((key) => !a[key]);
}
/** Refine parser output only; user-entered signup/profile values are merged separately. */
function applyAiCvExtraction(local, ai) {
	const result = { ...local };
	for (const [key, value] of Object.entries(ai.personal || {})) {
		if (![
			"fullName",
			"contact",
			"city",
			"country",
			"address2",
			"country2",
			"gender",
			"dob",
			"cnic"
		].includes(key) || !value.trim()) continue;
		const normalized = normalizeCvFieldValue(key, value);
		if (normalized) result[key] = normalized;
	}
	for (const [source, target, keys] of [
		[
			"academics",
			"academics",
			[
				"degree",
				"institution",
				"completionYear"
			]
		],
		[
			"certifications",
			"certifications",
			[
				"degree",
				"institution",
				"completionYear"
			]
		],
		[
			"skills",
			"skillEntries",
			["skill"]
		]
	]) {
		const extracted = ai[source];
		if (!Array.isArray(extracted) || !extracted.length) continue;
		const old = rows(local[target]);
		const remaining = new Set(old.map((_, index) => index));
		const mapped = extracted.map((row) => {
			const index = old.findIndex((previous, index) => remaining.has(index) && (keys.length === 1 ? normalize(previous[keys[0]] || "") === normalize(row[keys[0]] || "") : matches(previous, row, keys)));
			if (index >= 0) remaining.delete(index);
			return Object.fromEntries(Object.entries(row).map(([key, value]) => [key, normalizeCvFieldValue(key, value)]));
		});
		result[target] = JSON.stringify([...mapped, ...Array.from(remaining, (index) => old[index])]);
	}
	if (ai.experiences?.length) {
		const old = rows(local.experiences);
		const notes = rows(local.expertiseEntries);
		const remaining = new Set(old.map((_, index) => index));
		const experiences = [];
		const expertise = [];
		for (const row of ai.experiences) {
			const index = old.findIndex((previous, index) => remaining.has(index) && matches(previous, row, [
				"designation",
				"organization",
				"from"
			]));
			if (index >= 0) remaining.delete(index);
			const { responsibilities, ...fields } = row;
			experiences.push(Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, normalizeCvFieldValue(key, value)])));
			expertise.push({
				responsibility: responsibilities || (index >= 0 ? notes[index]?.responsibility || "" : ""),
				details: index >= 0 ? notes[index]?.details || "" : ""
			});
		}
		for (const index of remaining) {
			experiences.push(old[index]);
			expertise.push(notes[index] || {
				responsibility: "",
				details: ""
			});
		}
		result.experiences = JSON.stringify(experiences);
		result.expertiseEntries = JSON.stringify([...expertise, ...notes.slice(old.length)]);
	}
	return result;
}
// src/job-portal/cv-ai.ts
async function refineCvWithAI(text, local, signal) {
	if (text.length > 6e4 || false) return {
		draft: local,
		enhanced: false
	};
	const controller = typeof AbortController === "function" ? new AbortController() : void 0;
	const timeout = controller ? setTimeout(() => controller.abort(), 55e3) : void 0;
	const onAbort = () => controller?.abort();
	if (controller) signal?.addEventListener("abort", onAbort, { once: true });
	const hasAbortHelpers = typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function";
	const requestSignal = controller ? controller.signal : signal && hasAbortHelpers && typeof AbortSignal.any === "function" ? AbortSignal.any([signal, AbortSignal.timeout(55e3)]) : hasAbortHelpers ? AbortSignal.timeout(55e3) : signal;
	try {
		const { data, error } = await supabase.functions.invoke("ai-cv-extract", {
			body: { text },
			...requestSignal ? { signal: requestSignal } : {}
		});
		if (error || !data?.extracted || signal?.aborted) return {
			draft: local,
			enhanced: false
		};
		const ai = data.extracted;
		if (!ai.personal || ![
			ai.academics,
			ai.experiences,
			ai.certifications,
			ai.skills
		].every(Array.isArray)) return {
			draft: local,
			enhanced: false
		};
		if (!(Object.values(ai.personal).some(Boolean) || ai.academics.length > 0 || ai.experiences.length > 0 || ai.certifications.length > 0 || ai.skills.length > 0)) return {
			draft: local,
			enhanced: false
		};
		return {
			draft: applyAiCvExtraction(local, ai),
			enhanced: true
		};
	} catch {
		return {
			draft: local,
			enhanced: false
		};
	} finally {
		if (timeout !== void 0) clearTimeout(timeout);
		if (controller) signal?.removeEventListener("abort", onAbort);
	}
}
export { refineCvWithAI };
