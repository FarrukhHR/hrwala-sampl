import { t as supabase } from "../prerender.mjs";
// src/job-portal/message-policy.ts
var POLICY_MARKER_PREFIX = "[HRWALA_POLICY_BLOCKED:";
var CATEGORY_REASONS = {
	contact: "Sharing or requesting WhatsApp numbers, phone numbers, or email addresses is not permitted.",
	external_link: "Sharing external messaging links or social media handles is not permitted.",
	sensitive: "Sharing or requesting CNIC numbers, passwords, or verification codes (OTP) is not permitted.",
	payment: "Requesting payments, fees, or mobile wallet / bank account transfers is not permitted."
};
var WORD_TO_DIGIT = {
	zero: "0",
	oh: "0",
	sifar: "0",
	sifr: "0",
	one: "1",
	ek: "1",
	aik: "1",
	two: "2",
	do: "2",
	three: "3",
	teen: "3",
	four: "4",
	char: "4",
	chaar: "4",
	five: "5",
	panch: "5",
	paanch: "5",
	six: "6",
	cheh: "6",
	chay: "6",
	chhe: "6",
	seven: "7",
	saat: "7",
	eight: "8",
	aath: "8",
	ath: "8",
	nine: "9",
	nau: "9"
};
var MULTIPLIER_WORDS = {
	double: 2,
	triple: 3
};
function buildBlurredMask(rawBody) {
	const words = rawBody.trim().split(/\s+/).filter(Boolean).slice(0, 22);
	if (words.length === 0) return "•••••••• ••••••• ••••••";
	return words.map((word) => {
		const len = Math.max(4, Math.min(12, word.length));
		return "•".repeat(len);
	}).join(" ").slice(0, 140);
}
function stripNonPhoneNumericFormats(text) {
	return text.replace(/\b\d{4}[-/.]\d{1,2}[-/.]\d{1,2}\b/g, " ").replace(/\b\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}\b/g, " ").replace(/\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b/g, " ");
}
function extractSpelledAndObfuscatedDigitRuns(text) {
	const tokens = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
	const runs = [];
	let currentRun = "";
	let currentHasObfuscation = false;
	const flush = () => {
		if (currentRun.length > 0 && currentHasObfuscation) runs.push(currentRun);
		currentRun = "";
		currentHasObfuscation = false;
	};
	for (let i = 0; i < tokens.length; i++) {
		const token = tokens[i];
		const mult = MULTIPLIER_WORDS[token];
		if (mult && i + 1 < tokens.length) {
			const nextToken = tokens[i + 1];
			const nextDigit = WORD_TO_DIGIT[nextToken] ?? (/^\d$/.test(nextToken) ? nextToken : "");
			if (nextDigit) {
				currentRun += nextDigit.repeat(mult);
				currentHasObfuscation = true;
				i++;
				continue;
			}
		}
		if (WORD_TO_DIGIT[token]) {
			currentRun += WORD_TO_DIGIT[token];
			currentHasObfuscation = true;
			continue;
		}
		const normalizedToken = /^[0-9ol]{2,}$/.test(token) && /\d/.test(token) ? token.replace(/o/g, "0").replace(/l/g, "1") : token;
		if (/^\d+$/.test(normalizedToken)) {
			if (normalizedToken !== token) currentHasObfuscation = true;
			currentRun += normalizedToken;
			continue;
		}
		flush();
	}
	flush();
	return runs;
}
function detectPhoneOrWhatsapp(text) {
	const lower = text.toLowerCase();
	if (/\b(?:wa\.me|whatsapp\.com|chat\.whatsapp\.com)\b/i.test(lower) || /\bwhatsapp\s*(?:number|num|no\.?|#|id|account|pe|per|pr|par|pay)\b/i.test(lower) || /\b(?:apna|mera|apne|apni|send|share|give|drop|bhej\w*|dein|do|batayen|batao)\b[^.\n]{0,36}\bwhatsapp\b/i.test(lower) || /\b(?:whatsapp)\b[^.\n]{0,36}\b(?:share|send|give|drop|bhej\w*|kr\w*|kar\w*|kro|number|num|no\.?|#)\b/i.test(lower) || /\b(?:share|send|give|drop|apna|mera|bhej\w*)\s+(?:your\s+)?(?:phone|mobile|cell|contact|whatsapp)\s*(?:number|num|no\.?|#)\b/i.test(lower) || /\bapna\s+(?:phone|mobile|cell|contact)?\s*(?:number|num|no\.?)\s*(?:bhej\w*|send|share|do|dein|likh\w*|batayen|batao)\b/i.test(lower) || /\b(?:call|text|msg|message|contact|reach|ping)\s+me\s+(?:at|on)\s+(?:whatsapp|my\s+(?:phone|mobile|cell|number)|0?3\d{2}|\+?\d{2,})/i.test(lower)) return true;
	const sanitized = stripNonPhoneNumericFormats(text);
	if (/(?:(?:\+|00)\s*92|(?:\b92)|(?:\b0))[\s().-]*3\d{2}(?:[\s().-]*\d){7}\b/.test(sanitized)) return true;
	const intlMatches = sanitized.match(/\+\s*\d(?:[\s().-]*\d){8,14}/g);
	if (intlMatches && intlMatches.some((m) => m.replace(/\D/g, "").length >= 9)) return true;
	const digitBlockMatches = sanitized.match(/\b\d(?:[\s.-]*\d){9,14}\b/g);
	if (digitBlockMatches) for (const block of digitBlockMatches) {
		const digits = block.replace(/\D/g, "");
		if (digits.length >= 10 && digits.length <= 15) return true;
	}
	const obfuscatedRuns = extractSpelledAndObfuscatedDigitRuns(sanitized);
	for (const run of obfuscatedRuns) {
		if (run.length >= 8) return true;
		if (run.length >= 7 && (run.startsWith("03") || run.startsWith("923"))) return true;
	}
	return false;
}
function detectEmailAddress(text) {
	if (/\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/i.test(text)) return true;
	if (/\b[a-z0-9._%+-]+\s*(?:\(|\[)?\s*(?:at|@)\s*(?:\)|\])?\s*(?:gmail|yahoo|outlook|hotmail|live|icloud|proton|protonmail|ymail)\s*(?:\(|\[)?\s*(?:dot|\.)\s*(?:\)|\])?\s*[a-z]{2,}\b/i.test(text) || /\b(?:gmail|yahoo|outlook|hotmail)\s+(?:dot)\s+(?:com|net|org|pk)\b/i.test(text)) return true;
	return false;
}
function detectExternalLinkOrHandle(text) {
	return /\b(?:wa\.me|t\.me|telegram\.me|signal\.me|discord\.gg|instagram\.com|facebook\.com|fb\.com|snapchat\.com|tiktok\.com|twitter\.com|x\.com)\/\S*/i.test(text) || /\bskype\s*[:\-]\s*\S+/i.test(text) || /\b(?:dm|message|add|reach|follow|inbox|contact)\s+(?:me\s+)?(?:on|at)\s+(?:insta|instagram|fb|facebook|telegram|snapchat|discord|signal|tiktok)\b/i.test(text);
}
function detectSensitiveIdentity(text) {
	if (/\b\d{5}-\d{7}-\d\b/.test(text)) return true;
	if (/\b(?:cnic|id\s*card|national\s*id|nic)\b[^.\n]{0,24}\b\d{13}\b/i.test(text)) return true;
	if (/\b(?:share|send|give|enter|provide|tell|bhej\w*|do|dein)\b[^.\n]{0,28}\b(?:otp|verification\s*code|password|pin\s*code)\b/i.test(text) || /\b(?:my\s+(?:otp|password)|otp\s*(?:is|:))\b/i.test(text)) return true;
	return false;
}
function detectPaymentRequest(text) {
	return /\b(?:jazzcash|easypaisa|sadapay|nayapay|iban|bank\s*account|account\s*(?:number|no\.?|#)|registration\s*fee|security\s*fee|processing\s*fee|pay\s*(?:a\s*)?fee|transfer\s*money|send\s*money|advance\s*payment)\b/i.test(text);
}
function evaluateMessagePolicy(rawBody) {
	const body = (rawBody || "").trim();
	if (!body) return { blocked: false };
	if (body.startsWith("[HRWALA_POLICY_BLOCKED:")) {
		const closeBracket = body.indexOf("]");
		const rawCat = closeBracket > 23 ? body.slice(23, closeBracket).trim() : "contact";
		const category = rawCat === "external_link" || rawCat === "sensitive" || rawCat === "payment" ? rawCat : "contact";
		const storedMask = closeBracket > -1 ? body.slice(closeBracket + 1).trim() : "";
		return {
			blocked: true,
			category,
			reason: CATEGORY_REASONS[category],
			blurredMask: storedMask || "•••••••• ••••••• ••••••"
		};
	}
	if (detectPhoneOrWhatsapp(body) || detectEmailAddress(body)) return {
		blocked: true,
		category: "contact",
		reason: CATEGORY_REASONS.contact,
		blurredMask: buildBlurredMask(body)
	};
	if (detectExternalLinkOrHandle(body)) return {
		blocked: true,
		category: "external_link",
		reason: CATEGORY_REASONS.external_link,
		blurredMask: buildBlurredMask(body)
	};
	if (detectSensitiveIdentity(body)) return {
		blocked: true,
		category: "sensitive",
		reason: CATEGORY_REASONS.sensitive,
		blurredMask: buildBlurredMask(body)
	};
	if (detectPaymentRequest(body)) return {
		blocked: true,
		category: "payment",
		reason: CATEGORY_REASONS.payment,
		blurredMask: buildBlurredMask(body)
	};
	return { blocked: false };
}
function sanitizeMessageForStorage(rawBody) {
	const trimmed = rawBody.trim();
	const policy = evaluateMessagePolicy(trimmed);
	if (policy.blocked) return {
		textToStore: `${POLICY_MARKER_PREFIX}${policy.category || "contact"}] ${policy.blurredMask || buildBlurredMask(trimmed)}`,
		policy
	};
	return {
		textToStore: trimmed,
		policy
	};
}
// src/job-portal/messages.ts
var MESSAGES_UPDATED_EVENT = "hrwala-messages-updated";
function normalizeMessages(rows) {
	return (rows || []).map((row) => ({
		id: row.id,
		applicationId: row.application_id,
		senderId: row.sender_id,
		body: row.body.replace(/\bhrwala\s+hiring team\b/gi, "HRwala Team"),
		createdAt: row.created_at,
		applicationStatus: row.application_status
	}));
}
async function sendMessage(applicationId, body, messageId = crypto.randomUUID()) {
	const message = body.trim();
	if (!message) throw new Error("Please enter a message.");
	if (message.length > 5e3) throw new Error("Messages must be 5,000 characters or fewer.");
	const { data: { user }, error: userError } = await supabase.auth.getUser();
	if (userError || !user) throw new Error("Please sign in again to send a message.");
	const { textToStore } = sanitizeMessageForStorage(message);
	const direct = applicationId.startsWith("direct:");
	const { data, error } = await supabase.from(direct ? "hrwala_direct_messages" : "hrwala_messages").insert({
		id: messageId,
		...direct ? { thread_id: applicationId.slice(7) } : { application_id: applicationId },
		sender_id: user.id,
		body: textToStore
	}).select(direct ? "id,thread_id,sender_id,body,created_at" : "id,application_id,sender_id,body,created_at").single();
	if (error || !data) throw new Error("Your message could not be sent. Please try again.");
	window.dispatchEvent(new CustomEvent(MESSAGES_UPDATED_EVENT));
	const row = data;
	return normalizeMessages([{
		...row,
		application_id: direct ? `direct:${row.thread_id}` : row.application_id
	}])[0];
}
// src/job-portal/direct-messages.ts
async function startEmployeeConversation(employeeId, body) {
	const { data, error } = await supabase.rpc("hrwala_start_employee_conversation", { employee_id: employeeId });
	if (error || !data) throw new Error(error?.code === "42501" ? "Please sign in to a verified employer account to message employees." : "Messaging is unavailable. Please try again.");
	const id = `direct:${data}`;
	await sendMessage(id, body);
	return id;
}
export { startEmployeeConversation };
