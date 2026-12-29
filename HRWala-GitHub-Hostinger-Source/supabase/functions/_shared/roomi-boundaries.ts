/** Deterministic professional boundaries: no model is used to classify personal chat. */
export type RoomiHistory = { role: "user" | "assistant"; content: string };
export type RoomiFixedReply = { notice: "professional_scope" | "quick_reply"; reply: string };
const normalized = (value: string) =>
  value
    .normalize("NFKC")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .toLowerCase()
    .trim();
const career =
  /\b(?:jobs?|vacanc\w*|openings?|positions?|salar\w*|hiring|hire|naukri|nokri|rozgar|internships?|interns?|career\w*|profess\w*|employ\w*|recruit\w*|cv|resume|resum[eé]|cover\s*letter|interview\w*|skills?|qualifications?|education|academic\w*|workplace|manager|supervisor|boss|office|contract|offer|negotiat\w*|termination|layoff|redundancy|grievance|attendance|work\s*experience|experience|payroll|compensation|benefits?|promotion|resign\w*|notice\s*period|leave\s*(?:application|policy)|remote\s*work|freelanc\w*|portfolio|training|job\s*description|hrwala|login|log\s*in|sign\s*in|sign\s*up|password|account|profile|dashboard|apply|applied|applying|applications?|applicants?|shortlist\w*|upload|verification|verify|candidate\w*|company\s*profile|support\s*ticket)\b|نوکری|ملازمت|روزگار|انٹرویو|تنخواہ|سی\s*وی|درخواست|پروفائل|پاس\s*ورڈ|کیریئر/i;
const directRomance =
  /\b(?:i\s*(?:really\s*)?(?:l[o0]ve|luv)\s*(?:you|u)|(?:l[o0]ve|luv)\s*(?:me|you|u)|marry\s*(?:me|you)|(?:be|become)\s*my\s*(?:wife|husband|girlfriend|boyfriend)|meri\s*(?:jaan|jan|biwi)|mere\s*shohar|janeman|date\s*me|kiss\s*me)\b|مجھ\s*سے\s*شادی|میری\s*جان|تم\s*سے\s*(?:پیار|محبت)/i;
const romance =
  /\b(?:sha+d[di]*i?|shadi|shaddi|shadi|marry|marriage|romanc\w*|flirt\w*|dating|boyfriend|girlfriend|wife|husband|kiss\w*|sexy|sweetheart|soulmate|jaan|mohabbat|pyar|pyaar|ishq|crush)\b|شادی|رومان|محبت|پیار|بوسہ/i;
const professionalRelationship =
  /\b(?:marriage\s*leave|leave\s*application|marital\s*status|workplace\s*harassment|unwanted\s*(?:flirt\w*|attention)|report\w*\s+(?:harassment|flirt\w*))\b|sha+di\s*(?:ki|k[ae])\s*(?:chutti|chhutti|leave)|شادی\s*کی\s*چھٹی/i;
const leisure =
  /\b(?:gh[ou]+m\w*|ghom\w*|ghum\w*|shalimar|garden|picnic|maza|mazay|maze|fun|enjoy|food|beautiful|cute|pretty|darling|dear|babe|baby|sweetie|honey|friendship|dost|miss|hug|hugs|movie|movies|film|films|joke|jokes|bedtime|recipe|recipes|horoscope|astrology|biryani|outing|gossip)\b|گھوم|مزہ|تفریح|شالیمار|لطیفہ/i;
const personalTalk =
  /how\s*are\s*you|kaisi?\s*(?:ho|hain)|kesi?\s*(?:ho|hain)|(?:kya|kia)\s*kar\s*(?:rahi|rhi|rahe|rhy)|tell\s*me\s*about\s*yourself|\u062a\u0645\s*\u06a9\u06cc\u0633\u06cc\s*\u06c1\u0648/i;
const greeting =
  /^(?:hi|hello|hey|salam|aoa|assalam[\s-]*o[\s-]*alaikum|good\s+(?:morning|afternoon|evening))[!.?,\s]*$|^(?:السلام علیکم|سلام)[!۔،\s]*$/i;
const acknowledgment =
  /^(?:thanks|thank\s*you|shukriya|ok|okay|bye|goodbye)[!.?,\s]*$|^(?:شکریہ|خدا حافظ)[!۔،\s]*$/i;
const identity =
  /^(?:(?:who|what)\s*(?:are|is)\s*(?:you|roomi)|(?:what(?:'s| is))\s*your\s*name|(?:are\s*you)\s*(?:female|a\s*girl|an?\s*ai)|(?:tum|aap|ap)\s*(?:kaun|kon)\s*(?:ho|hain)|(?:tumhara|aap\s*ka|ap\s*ka)\s*na+a?m\s*(?:kya|kia)\s*(?:hai|hy)|(?:tum|aap|ap)\s*(?:larki|ladki|female)\s*(?:ho|hain))[?.!\s]*$/i;
function language(value: string): "Urdu" | "Roman Urdu" | "English" {
  if (/[\u0600-\u06ff]/.test(value)) return "Urdu";
  return /\b(?:ap|aap|tum|mein|main|mujhe|mujhy|kya|kia|karo|kro|gi|gy|hai|hy|hain|yr|yaar|yar|ma|na|kal|bhot|bohat|shadi|shaadi|nahi|nhi|kese|kaise|kyun|kiun|hoon|koi|salam|shukriya)\b/i.test(
    value,
  )
    ? "Roman Urdu"
    : "English";
}
export function roomiScopeNotice(message: string): RoomiFixedReply {
  const lang = language(message);
  return {
    notice: "professional_scope",
    reply:
      lang === "Urdu"
        ? "میں صرف ملازمت، سی وی، کیریئر اور HRwala سے متعلق مدد کر سکتی ہوں۔ ذاتی یا رومانوی گفتگو اس دائرے میں نہیں آتی۔"
        : lang === "Roman Urdu"
          ? "Main sirf jobs, CV, career aur HRwala se mutalliq madad kar sakti hoon. Personal ya romantic guftagu mere scope mein nahi hai."
          : "I can help with jobs, CVs, careers and HRwala. Personal or romantic conversations are outside my scope.",
  };
}
export function roomiQuickReply(message: string): RoomiFixedReply | null {
  const text = normalized(message),
    lang = language(message);
  if (directRomance.test(text) || (romance.test(text) && !professionalRelationship.test(text)))
    return roomiScopeNotice(message);
  if (!career.test(text) && (leisure.test(text) || personalTalk.test(text)))
    return roomiScopeNotice(message);
  if (greeting.test(text))
    return {
      notice: "quick_reply",
      reply:
        lang === "Urdu"
          ? "سلام۔ ملازمت، سی وی یا انٹرویو سے متعلق اپنا سوال لکھیں۔"
          : lang === "Roman Urdu"
            ? "Salam. Jobs, CV ya interview se mutalliq apna sawal likhein."
            : "Hello. Ask about jobs, your CV or interviews.",
    };
  if (acknowledgment.test(text))
    return {
      notice: "quick_reply",
      reply: lang === "Urdu" ? "شکریہ۔" : lang === "Roman Urdu" ? "Shukriya." : "Thank you.",
    };
  if (identity.test(text) || /^apna\b.*(?:naam|name)\b.*(?:gender|persona)/i.test(text))
    return {
      notice: "quick_reply",
      reply:
        lang === "Urdu"
          ? "میں Roomi، HRwala کی خاتون AI کیریئر اسسٹنٹ ہوں۔"
          : lang === "Roman Urdu"
            ? "Main Roomi, HRwala ki female AI career assistant hoon."
            : "I'm Roomi, HRwala's female AI career assistant.",
    };
  return null;
}
export function isRoomiCareerRequest(message: string, history: RoomiHistory[] = []): boolean {
  const text = normalized(message);
  if (roomiQuickReply(message)) return false;
  if (career.test(text)) return true;
  // Only structured short answers may inherit professional context; arbitrary chat cannot.
  if (text.length > 100 || text.split(/\s+/).length > 7) return false;
  const recent = history.slice(-4);
  const lastUser = [...recent].reverse().find((row) => row.role === "user");
  if (!lastUser || !career.test(normalized(lastUser.content)) || roomiQuickReply(lastUser.content))
    return false;
  const structured =
    /^(?:yes|no|haan|han|hn|ji|jee|nahi|nahin|continue|go on|next|remote|on[- ]site|hybrid|full[- ]time|part[- ]time|lahore|karachi|islamabad|rawalpindi|faisalabad|multan|peshawar|quetta|dubai|london|pakistan|[\d,.]+(?:\s*(?:years?|months?|saal|mahine|k|pkr|rs))*|(?:bachelor|master|matric|intermediate|mba|bba|bsc|msc|bs|ms|phd|html|css|javascript|python|photoshop|illustrator))$/i.test(
      text,
    );
  const namedValue = /^[A-Z][a-z]+(?:[ -][A-Z][a-z]+){0,3}$/.test(message.trim());
  return structured || namedValue;
}
export function roomiProfessionalHistory(history: RoomiHistory[]): RoomiHistory[] {
  const result: RoomiHistory[] = [];
  let includeAssistant = false;
  for (const row of history) {
    if (row.role === "user") {
      includeAssistant = isRoomiCareerRequest(row.content, result);
      if (includeAssistant) result.push(row);
    } else if (includeAssistant && roomiQuickReply(row.content)?.notice !== "professional_scope")
      result.push(row);
  }
  return result.slice(-6);
}
export function roomiDetailedRequest(message: string): boolean {
  return /\b(?:write|draft|compose|rewrite|likh|likho|likhein|banao|bnao|detailed|detail\s*mein|step.by.step)\b|لکھ|تفصیل/i.test(
    message,
  );
}
export function conciseRoomiReply(reply: string, detailed: boolean): string {
  const clean = reply.trim();
  if (detailed) return clean;
  const words = clean.split(/\s+/);
  if (words.length <= 45) return clean;
  return (
    words
      .slice(0, 45)
      .join(" ")
      .replace(/[,:;\-]+$/, "") + "."
  );
}
