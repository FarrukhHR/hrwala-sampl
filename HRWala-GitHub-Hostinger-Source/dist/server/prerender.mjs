import { getCountryCallingCode, parsePhoneNumberFromString } from "libphonenumber-js";
import { createClient } from "@supabase/supabase-js";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { renderToString } from "react-dom/server";
// \0rolldown/runtime.js
var __defProp = Object.defineProperty;
var __exportAll = (all, flags) => {
  let target = Object.setPrototypeOf({}, null);
  for (var name in all)
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
    });
  if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
  return flags & 2 ? target : Object.preventExtensions(target);
};
// src/job-portal/shared-read.ts
var reads = /* @__PURE__ */ new Map();
/** Deduplicate concurrent reads; only public callers opt into short-lived caching. */
function sharedRead(key, load, maxAge = 0) {
  const current = reads.get(key);
  if (current && (current.pending || current.expires > Date.now())) return current.promise;
  const entry = {
    promise: Promise.resolve(),
    expires: 0,
    pending: true,
  };
  entry.promise = Promise.resolve()
    .then(load)
    .then(
      (value) => {
        entry.pending = false;
        entry.expires = Date.now() + maxAge;
        if (!maxAge && reads.get(key) === entry) reads.delete(key);
        return value;
      },
      (error) => {
        if (reads.get(key) === entry) reads.delete(key);
        throw error;
      },
    );
  reads.set(key, entry);
  return entry.promise;
}
function invalidateSharedReads(prefix) {
  for (const key of reads.keys()) if (key.startsWith(prefix)) reads.delete(key);
}
// src/job-portal/pakistan-cities.ts
var pakistanCities = [
  "Abbottabad",
  "Astore",
  "Attock",
  "Awaran",
  "Badin",
  "Bagh",
  "Bahawalnagar",
  "Bahawalpur",
  "Bajaur",
  "Bannu",
  "Barkhan",
  "Battagram",
  "Bhakkar",
  "Bhimber",
  "Buner",
  "Central Dir",
  "Chagai",
  "Chakwal",
  "Chaman",
  "Charsadda",
  "Chiniot",
  "Dadu",
  "Darel",
  "Dera Bugti",
  "Dera Ghazi Khan",
  "Dera Ismail Khan",
  "Diamer",
  "Duki",
  "Faisalabad",
  "Ghanche",
  "Ghizer",
  "Ghotki",
  "Gilgit",
  "Gujranwala",
  "Gujrat",
  "Gupis-Yasin",
  "Gwadar",
  "Hafizabad",
  "Hangu",
  "Haripur",
  "Harnai",
  "Hattian Bala",
  "Haveli",
  "Hub",
  "Hunza",
  "Hyderabad",
  "Islamabad",
  "Jacobabad",
  "Jaffarabad",
  "Jamshoro",
  "Jhal Magsi",
  "Jhang",
  "Jhelum",
  "Kachhi",
  "Kalat",
  "Karachi Central",
  "Karachi East",
  "Karachi South",
  "Karachi West",
  "Karak",
  "Kashmore",
  "Kasur",
  "Keamari",
  "Kech",
  "Khairpur",
  "Khanewal",
  "Kharan",
  "Kharmang",
  "Khushab",
  "Khuzdar",
  "Khyber",
  "Killa Abdullah",
  "Killa Saifullah",
  "Kohat",
  "Kohlu",
  "Kolai-Palas",
  "Korangi",
  "Kot Addu",
  "Kotli",
  "Kurram",
  "Lahore",
  "Lakki Marwat",
  "Larkana",
  "Lasbela",
  "Layyah",
  "Lehri",
  "Lodhran",
  "Loralai",
  "Lower Chitral",
  "Lower Dir",
  "Lower Kohistan",
  "Lower South Waziristan",
  "Malakand",
  "Malir",
  "Mandi Bahauddin",
  "Mansehra",
  "Mardan",
  "Mastung",
  "Matiari",
  "Mianwali",
  "Mirpur",
  "Mirpur Khas",
  "Mohmand",
  "Multan",
  "Murree",
  "Musakhel",
  "Muzaffarabad",
  "Muzaffargarh",
  "Nagar",
  "Nankana Sahib",
  "Narowal",
  "Nasirabad",
  "Naushahro Feroze",
  "Neelum",
  "North Waziristan",
  "Nowshera",
  "Nushki",
  "Okara",
  "Orakzai",
  "Pakpattan",
  "Panjgur",
  "Peshawar",
  "Pishin",
  "Poonch",
  "Qambar Shahdadkot",
  "Quetta",
  "Rahim Yar Khan",
  "Rajanpur",
  "Rawalpindi",
  "Roundu",
  "Sahiwal",
  "Sanghar",
  "Sargodha",
  "Shaheed Benazirabad",
  "Shangla",
  "Sheikhupura",
  "Sherani",
  "Shigar",
  "Shikarpur",
  "Sialkot",
  "Sibi",
  "Skardu",
  "Sohbatpur",
  "Sudhnoti",
  "Sujawal",
  "Sukkur",
  "Surab",
  "Swabi",
  "Swat",
  "Talagang",
  "Tando Allahyar",
  "Tando Muhammad Khan",
  "Tangir",
  "Tank",
  "Taunsa",
  "Tharparkar",
  "Thatta",
  "Toba Tek Singh",
  "Torghar",
  "Umerkot",
  "Upper Chitral",
  "Upper Dir",
  "Upper Kohistan",
  "Upper South Waziristan",
  "Usta Muhammad",
  "Vehari",
  "Washuk",
  "Wazirabad",
  "Zhob",
  "Ziarat",
];
// src/job-portal/personal-details.ts
var personal_details_exports = /* @__PURE__ */ __exportAll({
  ageFromBirthDate: () => ageFromBirthDate,
  countryCodeForPhone: () => countryCodeForPhone,
  displayBirthDate: () => displayBirthDate,
  formatCNIC: () => formatCNIC,
  formatInternationalPhone: () => formatInternationalPhone,
  formatPhone: () => formatPhone,
  formatWhatsAppNumber: () => formatWhatsAppNumber,
  isValidWhatsAppNumber: () => isValidWhatsAppNumber,
  localToday: () => localToday,
  maritalStatusOptions: () => maritalStatusOptions,
  normalizeBirthDate: () => normalizeBirthDate,
  normalizePersonalDetails: () => normalizePersonalDetails,
  profileCities: () => profileCities,
});
var profileCities = pakistanCities;
function formatPhone(value) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("92") && digits.length >= 12) digits = "0" + digits.slice(2);
  digits = digits.slice(0, 11);
  return digits.length > 4 ? digits.slice(0, 4) + " " + digits.slice(4) : digits;
}
function formatCNIC(value) {
  const digits = value.replace(/\D/g, "").slice(0, 13);
  return [digits.slice(0, 5), digits.slice(5, 12), digits.slice(12)].filter(Boolean).join("-");
}
function localToday() {
  const now = /* @__PURE__ */ new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
function normalizeBirthDate(value) {
  let iso = value;
  const legacy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  if (legacy) iso = `${legacy[3]}-${legacy[2].padStart(2, "0")}-${legacy[1].padStart(2, "0")}`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (
    year < 1900 ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  )
    return "";
  return iso;
}
function ageFromBirthDate(value, today = localToday()) {
  const dob = normalizeBirthDate(value);
  if (!dob || dob > today) return "";
  const [year, month, day] = dob.split("-").map(Number);
  const [currentYear, currentMonth, currentDay] = today.split("-").map(Number);
  return String(
    currentYear -
      year -
      (currentMonth < month || (currentMonth === month && currentDay < day) ? 1 : 0),
  );
}
function displayBirthDate(value) {
  const iso = normalizeBirthDate(value);
  return iso ? iso.split("-").reverse().join("/") : "";
}
var maritalStatusOptions = [
  "Single",
  "Married",
  "Divorced",
  "Widowed",
  "Separated",
  "Prefer not to say",
];
function normalizePersonalDetails(draft) {
  const gender =
    ["Male", "Female", "Prefer not to say"].find(
      (option) => option.toLowerCase() === (draft.gender || "").trim().toLowerCase(),
    ) || (draft.gender || "").trim();
  const rawMarital = (draft.maritalStatus || "").trim();
  const maritalStatus =
    maritalStatusOptions.find((option) => option.toLowerCase() === rawMarital.toLowerCase()) ||
    rawMarital;
  const rawDependents = (draft.dependents || "").trim();
  const dependents = /^\d+$/.test(rawDependents) ? String(Number(rawDependents)) : rawDependents;
  return {
    ...draft,
    gender,
    maritalStatus,
    dependents,
    ...(draft.whatsapp !== void 0
      ? {
          whatsapp: formatInternationalPhone(
            draft.whatsapp,
            draft.whatsappCountry || draft.country || "PK",
          ),
        }
      : {}),
    contact: formatInternationalPhone(
      draft.contact || "",
      draft.contactCountry || draft.country || "PK",
    ),
    cnic: formatCNIC(draft.cnic || ""),
    dob: normalizeBirthDate(draft.dob || ""),
    age: ageFromBirthDate(draft.dob || ""),
  };
}
/** Accept international WhatsApp numbers, including local Pakistan mobile notation. */
function formatWhatsAppNumber(value) {
  const raw = value.trim();
  const digits = raw.replace(/\D/g, "").slice(0, 17);
  if (/^03\d{9}$/.test(digits)) return "+92" + digits.slice(1);
  if (raw.startsWith("00")) return "+" + digits.slice(2);
  return raw.startsWith("+") ? "+" + digits.slice(0, 15) : digits;
}
function isValidWhatsAppNumber(value) {
  return /^\+[1-9]\d{7,14}$/.test(formatWhatsAppNumber(value));
}
function countryCodeForPhone(value, fallback = "PK") {
  return (
    parsePhoneNumberFromString(value)?.country || (/^[A-Z]{2}$/.test(fallback) ? fallback : "PK")
  );
}
function formatInternationalPhone(value, fallback = "PK") {
  if (!value?.trim()) return "";
  const raw = value.trim();
  const fallbackCountry = /^[A-Z]{2}$/.test(fallback) ? fallback : "PK";
  if (!raw.startsWith("+") && !raw.startsWith("00")) {
    const localParsed = parsePhoneNumberFromString(raw, fallbackCountry);
    if (localParsed?.isValid()) return localParsed.formatInternational();
  }
  const normalized = raw.startsWith("+")
    ? raw
    : raw.startsWith("00")
      ? `+${raw.replace(/\D/g, "").slice(2)}`
      : `+${getCountryCallingCode(fallbackCountry)}${raw.replace(/\D/g, "").replace(/^0+/, "")}`;
  const parsed = parsePhoneNumberFromString(normalized);
  return parsed ? parsed.formatInternational() : normalized;
}
// src/job-portal/admin-workspace.ts
/** Runs before any auth/dashboard module. User workspace caches never touch admin storage. */
function scopedStorage(store, prefix) {
  const keys = () =>
    Array.from({ length: store.length }, (_, i) => store.key(i)).filter((key) =>
      Boolean(key?.startsWith(prefix)),
    );
  return {
    get length() {
      return keys().length;
    },
    key(index) {
      return keys()[index]?.slice(prefix.length) || null;
    },
    getItem(key) {
      return store.getItem(prefix + key);
    },
    setItem(key, value) {
      store.setItem(prefix + key, String(value));
    },
    removeItem(key) {
      store.removeItem(prefix + key);
    },
    clear() {
      keys().forEach((key) => store.removeItem(key));
    },
  };
}
function workspaceNonce() {
  if (typeof window === "undefined" || window.parent === window) return "";
  const match = /^hrwala-admin-workspace:([0-9a-f-]{36})$/.exec(window.name);
  if (!match) return "";
  try {
    if (new URL(document.referrer).origin !== window.location.origin) return "";
  } catch {
    return "";
  }
  return match[1];
}
var adminWorkspaceNonce = workspaceNonce();
if (adminWorkspaceNonce) {
  const nativeSession = window.sessionStorage;
  const prefix = `hrwala-admin-workspace:${adminWorkspaceNonce}:`;
  Object.defineProperty(window, "localStorage", {
    value: scopedStorage(nativeSession, prefix + "local:"),
    configurable: true,
  });
  Object.defineProperty(window, "sessionStorage", {
    value: scopedStorage(nativeSession, prefix + "session:"),
    configurable: true,
  });
  const expires = Number(window.sessionStorage.getItem("expiresAt") || 0);
  if (expires) {
    const expire = () => {
      window.localStorage.clear();
      window.sessionStorage.clear();
      window.location.replace("/admin-session?ended=1");
    };
    if (expires <= Date.now()) expire();
    else window.setTimeout(expire, Math.min(expires - Date.now(), 0x7fffffff));
  }
}
// src/supabase.tsx
var url$1 = "https://tuoefnaaroqhguyuwson.supabase.co";
var authStorageKey = `sb-${new URL(url$1).hostname.split(".")[0]}-auth-token${adminWorkspaceNonce ? `:workspace:${adminWorkspaceNonce}` : ""}`;
var key$3 = "sb_publishable_o8mNxrNvN4GtAHpSoSTrOA_X9gNe0Y_";
var noOpLock = async (_name, _acquireTimeout, fn) => fn();
function fetchWithTimeout(input, init) {
  if (init?.signal) return fetch(input, init);
  const urlStr = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const timeoutMs =
    /\/storage\/v1\/object\//i.test(urlStr) && init?.method && init.method.toUpperCase() !== "GET"
      ? 6e4
      : 12e3;
  return fetch(input, {
    ...init,
    signal: AbortSignal.timeout(timeoutMs),
  });
}
var supabase = createClient(url$1, key$3, {
  auth: {
    storageKey: authStorageKey,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    lock: noOpLock,
  },
  global: { fetch: fetchWithTimeout },
});
// src/job-portal/live-jobs.ts
var JOBS_EVENT = "hrwala-jobs-updated";
var PUBLIC_JOBS_CACHE_KEY = "hrwala-public-jobs-cache-v1";
function readCachedPublicJobs() {
  if (typeof localStorage === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(PUBLIC_JOBS_CACHE_KEY) || "null");
    if (!parsed || !Array.isArray(parsed.jobs)) return [];
    return parsed.jobs.filter(
      (job) => job && typeof job.id === "string" && typeof job.title === "string",
    );
  } catch {
    return [];
  }
}
function writeCachedPublicJobs(jobs) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(
      PUBLIC_JOBS_CACHE_KEY,
      JSON.stringify({
        savedAt: Date.now(),
        jobs,
      }),
    );
  } catch {}
}
var excludedPublicJobIds = /* @__PURE__ */ new Set(["a5dfe0bc-c1ba-481c-8e18-a76eed355088"]);
function jobFromRecord(record, featured = false) {
  return {
    id: record.id,
    title: record.jobTitle
      .replace(/\bR&M Engineeer\b/gi, "R&M Engineer")
      .replace(/\bAl Automation Specialist\b/g, "AI Automation Specialist"),
    company: record.companyName,
    city: record.country
      ? `${record.country}${record.location ? ` · ${record.location}` : ""}`
      : record.location,
    featured,
    sector: record.industry,
    role: record.jobTitle,
    type: record.jobType,
    experience: record.experienceYears,
    remote: record.workMode === "Remote" || record.location === "Remote",
    description: record.roleSpecs,
    record,
  };
}
async function fetchPublicJobs() {
  const rows = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await supabase
      .from("hrwala_jobs")
      .select("*")
      .eq("status", "Open")
      .order("created_at", { ascending: false })
      .order("id")
      .range(offset, offset + 499);
    if (error) throw new Error("Jobs could not be loaded. Please try again.");
    for (const row of data || []) {
      if (excludedPublicJobIds.has(row.id)) continue;
      const record = {
        ...row.payload,
        id: row.id,
        status: row.status,
        appliedAt: row.created_at,
        postedAt: row.created_at,
      };
      if (record.timeline && record.timeline < localToday()) continue;
      rows.push(jobFromRecord(record, row.featured));
    }
    if (!data || data.length < 500) break;
  }
  writeCachedPublicJobs(rows);
  return rows;
}
async function listPublicJobs(signal) {
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const jobs = await sharedRead("public-jobs", fetchPublicJobs, 15e3);
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  return jobs;
}
if (typeof window !== "undefined") {
  window.addEventListener(JOBS_EVENT, () => {
    invalidateSharedReads("public-jobs");
    invalidateSharedReads("employer-jobs:");
  });
  window.addEventListener("hrwala-applications-updated", () =>
    invalidateSharedReads("applications:"),
  );
}
// src/job-portal/prerender-data.ts
function read(id) {
  if (typeof document === "undefined") return null;
  try {
    return JSON.parse(document.getElementById(id)?.textContent || "null");
  } catch {
    return null;
  }
}
function readPrerenderJobs() {
  const data = read("hrwala-public-jobs");
  if (Array.isArray(data) && data.length > 0) return data;
  return readCachedPublicJobs();
}
function readPrerenderJob() {
  return read("hrwala-public-job");
}
// src/job-portal/admin-api.ts
async function checkPlatformAdmin() {
  const { data, error } = await supabase.rpc("is_hrwala_platform_admin");
  if (error)
    throw new Error("Admin access is not configured yet. Complete the platform-admin setup.");
  return data === true;
}
async function redirectPlatformAdmin(user) {
  if (
    !user ||
    (user.email?.toLowerCase() !== "adminhrwala@gmail.com" &&
      user.app_metadata?.hrwala_platform_admin !== true)
  )
    return false;
  if (!(await checkPlatformAdmin())) return false;
  history.replaceState({}, "", "/admin-dashboard");
  window.dispatchEvent(new PopStateEvent("popstate"));
  return true;
}
// src/job-portal/account-media.ts
var MEDIA_BUCKET = "hrwala-account-media";
function mediaError(action, error) {
  const missing = /not found|does not exist|schema cache|bucket|relation/i.test(
    error?.message || "",
  );
  return /* @__PURE__ */ new Error(
    missing
      ? "Cloud media storage is not configured. Please run the 20261210_account_media.sql migration in Supabase."
      : `${action} Please check your connection and try again.`,
  );
}
async function mediaAccount(owner, allowUnverified = false) {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();
  if (error) throw mediaError("Your account could not be verified.", error);
  const user = session?.user;
  if (
    !user ||
    user.email?.toLowerCase() !== owner.trim().toLowerCase() ||
    !user.email_confirmed_at
  ) {
    if (allowUnverified && (!user || user.email?.toLowerCase() === owner.trim().toLowerCase()))
      return null;
    throw new Error("Please sign in to your verified account to save or load your files.");
  }
  return user;
}
async function listMedia(userId, kind) {
  const { data, error } = await supabase
    .from("hrwala_account_media")
    .select("*")
    .eq("user_id", userId)
    .eq("kind", kind)
    .order("updated_at");
  if (error) throw mediaError("Your saved files could not be loaded.", error);
  return data || [];
}
async function saveMedia(row) {
  const { error } = await supabase.from("hrwala_account_media").upsert(
    {
      ...row,
      updated_at: /* @__PURE__ */ new Date().toISOString(),
    },
    { onConflict: "user_id,kind,object_key" },
  );
  if (error) throw mediaError("Your file information could not be saved.", error);
}
async function uploadMedia(userId, kind, key, file) {
  const path = `${userId}/${kind}/${crypto.randomUUID()}`;
  const mime =
    file.type ||
    (/\.pdf$/i.test(file.name)
      ? "application/pdf"
      : /\.docx$/i.test(file.name)
        ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        : "application/msword");
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    contentType: mime,
    upsert: false,
  });
  if (error) throw mediaError("Your file could not be uploaded.", error);
  const row = {
    user_id: userId,
    kind,
    object_key: key,
    path,
    file_name: file.name,
    mime_type: mime,
    byte_size: file.size,
    last_modified: file.lastModified,
    deleted: false,
  };
  try {
    await saveMedia(row);
  } catch (error) {
    await supabase.storage.from(MEDIA_BUCKET).remove([path]);
    throw error;
  }
  return row;
}
async function downloadMedia(row) {
  if (!row.path) throw new Error("The saved file has no cloud path.");
  const { data, error } = await supabase.storage.from(MEDIA_BUCKET).download(row.path);
  if (error || !data) throw mediaError("Your saved file could not be downloaded.", error);
  return new File([data], row.file_name, {
    type: row.mime_type,
    lastModified: row.last_modified,
  });
}
async function deleteMedia(row) {
  await saveMedia({
    ...row,
    deleted: true,
  });
  if (row.path) {
    const { error } = await supabase.storage.from(MEDIA_BUCKET).remove([row.path]);
    if (error) throw mediaError("The cloud file could not be removed.", error);
  }
}
// src/job-portal/candidate-cv-storage.ts
var databaseName$1 = "hrwala-candidate-cvs";
async function openCvDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName$1, 2);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("cvs")) request.result.createObjectStore("cvs");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function readLocalCandidateCvs(owner) {
  const db = await openCvDatabase();
  return new Promise((resolve, reject) => {
    const request = db
      .transaction("cvs", "readonly")
      .objectStore("cvs")
      .get(owner.trim().toLowerCase());
    request.onsuccess = () => {
      const value = request.result;
      resolve(
        Array.isArray(value)
          ? value.filter((file) => file instanceof File)
          : value instanceof File
            ? [value]
            : [],
      );
    };
    request.onerror = () => reject(request.error);
    if (request.transaction) request.transaction.oncomplete = () => db.close();
  });
}
async function saveLocalCandidateCvs(owner, files) {
  const db = await openCvDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("cvs", "readwrite");
    transaction.objectStore("cvs").put(files, owner.trim().toLowerCase());
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onabort = transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}
var clearLocalCandidateCvs = (owner) => saveLocalCandidateCvs(owner, []);
async function fileKey(file) {
  const bytes = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return (
    Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("") +
    "-" +
    encodeURIComponent(file.name)
  );
}
var cvReads = /* @__PURE__ */ new Map();
function cloudCvs(owner) {
  const key = owner.trim().toLowerCase();
  const pending = cvReads.get(key);
  if (pending) return pending;
  const request = readCloudCvs(owner).finally(() => cvReads.delete(key));
  cvReads.set(key, request);
  return request;
}
async function readCloudCvs(owner) {
  const user = await mediaAccount(owner);
  if (!user) throw new Error("Please sign in first.");
  if (!(await listMedia(user.id, "cv-index")).length) {
    const local = await readLocalCandidateCvs(owner).catch(() => []);
    const existing = await listMedia(user.id, "cv");
    for (const file of local) {
      const key = await fileKey(file);
      if (!existing.some((row) => row.object_key === key))
        existing.push(await uploadMedia(user.id, "cv", key, file));
    }
    if (local.length || existing.length) {
      await saveMedia({
        user_id: user.id,
        kind: "cv-index",
        object_key: "index",
        path: null,
        file_name: "",
        mime_type: "",
        byte_size: 0,
        last_modified: 0,
        deleted: false,
      });
      await clearLocalCandidateCvs(owner).catch(() => {});
    }
  }
  return {
    user,
    rows: await listMedia(user.id, "cv"),
  };
}
async function saveCandidateCvs(owner, files) {
  const user = await mediaAccount(owner, true);
  if (!user) {
    await saveLocalCandidateCvs(owner, files);
    return;
  }
  const { rows } = await cloudCvs(owner);
  const keys = /* @__PURE__ */ new Set();
  for (const file of files) {
    if (!file.size || file.size > 6291456 || !/\.(pdf|doc|docx)$/i.test(file.name))
      throw new Error("Choose a PDF or Word CV no larger than 6 MB.");
    const key = await fileKey(file);
    keys.add(key);
    if (!rows.some((row) => row.object_key === key && !row.deleted))
      await uploadMedia(user.id, "cv", key, file);
  }
  for (const row of rows) if (!row.deleted && !keys.has(row.object_key)) await deleteMedia(row);
  await saveMedia({
    user_id: user.id,
    kind: "cv-index",
    object_key: "index",
    path: null,
    file_name: "",
    mime_type: "",
    byte_size: 0,
    last_modified: 0,
    deleted: false,
  });
  await clearLocalCandidateCvs(owner).catch(() => {});
}
/** List names without downloading every CV; resolve only the chosen attachment. */
async function readCandidateCvChoices(owner) {
  const { rows } = await cloudCvs(owner);
  return rows
    .filter((row) => !row.deleted)
    .map((row) => ({
      name: row.file_name,
      media: row,
    }));
}
async function resolveCandidateCv(choice) {
  if (choice.file) return choice.file;
  if (choice.media) return downloadMedia(choice.media);
  throw new Error("Choose a saved CV or upload a CV.");
}
// src/job-portal/profile-photo.ts
var databaseName = "hrwala-profile-media";
function openPhotos() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore("photos");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function storeProfilePhoto(owner, photo) {
  const db = await openPhotos();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("photos", "readwrite");
    transaction.objectStore("photos").put(photo, owner.toLowerCase());
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onabort = transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}
async function removeProfilePhotos(owners) {
  const db = await openPhotos();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("photos", "readwrite");
    for (const owner of owners) transaction.objectStore("photos").delete(owner.toLowerCase());
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onabort = transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}
async function loadProfilePhoto(owner) {
  const db = await openPhotos();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("photos", "readonly");
    const request = transaction.objectStore("photos").get(owner.toLowerCase());
    request.onsuccess = () => resolve(request.result instanceof Blob ? request.result : void 0);
    request.onerror = () => reject(request.error);
    transaction.oncomplete = () => db.close();
    transaction.onabort = () => {
      db.close();
      reject(transaction.error);
    };
  });
}
function profilePhotoUrl(photo) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(photo);
  });
}
function dataUrlToFile(dataUrl, filename) {
  try {
    const match = /^data:([^;,]+);base64,(.+)$/i.exec(dataUrl.trim());
    if (!match) return null;
    const mime = match[1];
    const binary = atob(match[2]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new File([bytes], filename, { type: mime });
  } catch {
    return null;
  }
}
// src/job-portal/auth-session.ts
var ACCOUNT_DELETED_EVENT = "hrwala-account-deleted";
function cachedSession() {
  try {
    return JSON.parse(localStorage.getItem(authStorageKey) || "null");
  } catch {
    return null;
  }
}
function clearAccountCache(email = "", userId = "") {
  for (const key of [
    authStorageKey,
    `${authStorageKey}-user`,
    `${authStorageKey}-code-verifier`,
    "hrwala-portal-role",
    "hrwala-candidate-draft",
    "hrwala-employer-draft",
    "hrwala-settings",
    "hrwala-employer-settings",
    "hrwala-candidate-directory",
    "hrwala-employee-cards-v1",
  ])
    localStorage.removeItem(key);
  for (const key of [
    "hrwala-profile-mode",
    "hrwala-onboarding-step",
    "hrwala-post-login-redirect",
    "hrwala-pending-verification:candidate",
    "hrwala-pending-verification:employer",
  ])
    sessionStorage.removeItem(key);
  try {
    const roles = JSON.parse(localStorage.getItem("hrwala-account-roles") || "{}");
    delete roles[email.toLowerCase()];
    localStorage.setItem("hrwala-account-roles", JSON.stringify(roles));
    const remembered = JSON.parse(localStorage.getItem("hrwala-remember-login") || "{}");
    for (const role of ["candidate", "employer"])
      if (remembered[role]?.email?.toLowerCase() === email.toLowerCase()) delete remembered[role];
    localStorage.setItem("hrwala-remember-login", JSON.stringify(remembered));
    for (const storage of [localStorage, sessionStorage])
      for (let i = storage.length - 1; i >= 0; i--) {
        const key = storage.key(i) || "";
        if (
          key.startsWith("hrwala-") &&
          ((userId && key.includes(userId)) ||
            (email && key.toLowerCase().includes(email.toLowerCase())))
        )
          storage.removeItem(key);
      }
  } catch {}
}
/** Always complete local logout, even when the deleted session cannot be revoked. */
async function signOutCurrentAccount() {
  let timeout;
  try {
    await Promise.race([
      supabase.auth.signOut({ scope: "local" }).catch(() => {}),
      new Promise((resolve) => {
        timeout = setTimeout(resolve, 3e3);
      }),
    ]);
  } finally {
    if (timeout) clearTimeout(timeout);
    for (const key of [
      authStorageKey,
      `${authStorageKey}-user`,
      `${authStorageKey}-code-verifier`,
      "hrwala-portal-role",
    ])
      localStorage.removeItem(key);
    window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
  }
}
var pendingVerifications = /* @__PURE__ */ new Map();
/** A stored JWT is only a hint. Check that its Auth user still exists. */
function getVerifiedAuthUser() {
  const cached = cachedSession();
  const key = cached?.access_token || "no-session";
  const existing = pendingVerifications.get(key);
  if (existing) return existing;
  const pending = (async () => {
    const { data, error } = await supabase.auth.getUser(
      cached?.access_token && Number(cached.expires_at) > Date.now() / 1e3
        ? cached.access_token
        : void 0,
    );
    const latest = cachedSession();
    if (latest?.access_token && latest.access_token !== cached?.access_token)
      return getVerifiedAuthUser();
    if (data.user && !error) return data.user;
    let code = error?.code || "";
    const deleted =
      code === "user_not_found" ||
      /user (?:from .* )?(?:does not exist|not found)|user.*has been deleted/i.test(
        error?.message || "",
      );
    if (
      ["refresh_token_already_used", "bad_jwt", "invalid_grant"].includes(code) &&
      cached?.access_token
    )
      try {
        const refreshed = await supabase.auth.refreshSession();
        if (refreshed.data.user && !refreshed.error) return refreshed.data.user;
        if (refreshed.error) {
          const refreshedCode = refreshed.error.code || "";
          if (
            refreshedCode === "user_not_found" ||
            /user.*(?:does not exist|not found|has been deleted)/i.test(
              refreshed.error.message || "",
            )
          )
            code = "user_not_found";
          if (["session_not_found", "refresh_token_not_found"].includes(refreshedCode))
            code = refreshedCode;
          if (
            ![
              "session_not_found",
              "refresh_token_not_found",
              "refresh_token_already_used",
              "bad_jwt",
              "invalid_grant",
            ].includes(refreshedCode)
          )
            return null;
        }
      } catch {
        return null;
      }
    const invalid = deleted || ["session_not_found", "refresh_token_not_found"].includes(code);
    const current = cachedSession();
    const sameSession = !current || current.access_token === cached?.access_token;
    if (invalid && cached?.user?.id && sameSession) {
      await signOutCurrentAccount();
      if (deleted) {
        clearAccountCache(cached.user.email, cached.user.id);
        const email = cached.user.email?.trim().toLowerCase();
        if (email)
          Promise.allSettled([
            clearLocalCandidateCvs(email),
            removeProfilePhotos([
              email,
              `profile-video:${email}`,
              `employer-logo:${email}`,
              `employer-banner:${email}`,
            ]),
          ]);
        window.dispatchEvent(new CustomEvent(ACCOUNT_DELETED_EVENT));
      }
      window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
      if (/^\/(?:dashboard|employer-dashboard|candidates)(?:\/|$)/.test(window.location.pathname)) {
        history.replaceState({}, "", "/");
        window.dispatchEvent(new PopStateEvent("popstate"));
      }
    }
    return null;
  })()
    .catch(() => null)
    .finally(() => {
      if (pendingVerifications.get(key) === pending) pendingVerifications.delete(key);
    });
  pendingVerifications.set(key, pending);
  return pending;
}
// src/job-portal/auth-intent.ts
var key$2 = "hrwala-oauth-intent";
function saveOAuthIntent(role) {
  sessionStorage.setItem(
    key$2,
    JSON.stringify({
      role,
      createdAt: Date.now(),
    }),
  );
}
function clearOAuthIntent() {
  sessionStorage.removeItem(key$2);
}
// src/job-portal/email-validation.ts
var PERSONAL_EMAIL_DOMAINS = /* @__PURE__ */ new Set([
  "gmail.com",
  "googlemail.com",
  "outlook.com",
  "hotmail.com",
  "hotmail.co.uk",
  "hotmail.fr",
  "live.com",
  "live.co.uk",
  "msn.com",
  "yahoo.com",
  "yahoo.co.uk",
  "yahoo.co.in",
  "yahoo.ca",
  "yahoo.com.pk",
  "yahoo.pk",
  "ymail.com",
  "rocketmail.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "proton.me",
  "protonmail.com",
  "pm.me",
  "aol.com",
  "gmx.com",
  "gmx.net",
  "mail.com",
  "fastmail.com",
  "zoho.com",
  "zohomail.com",
  "yandex.com",
  "yandex.ru",
  "rediffmail.com",
  "tutanota.com",
  "tuta.io",
  "hey.com",
]);
var DISPOSABLE_OR_FAKE_DOMAINS = /* @__PURE__ */ new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "test.org",
  "test.net",
  "fake.com",
  "fake.org",
  "dummy.com",
  "sample.com",
  "demo.com",
  "invalid.com",
  "localhost",
  "foo.com",
  "bar.com",
  "none.com",
  "abc.com",
  "xyz.com",
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamail.org",
  "guerrillamail.net",
  "sharklasers.com",
  "grr.la",
  "tempmail.com",
  "temp-mail.org",
  "temp-mail.io",
  "10minutemail.com",
  "10minutemail.net",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.net",
  "trashmail.com",
  "trashmail.net",
  "throwawaymail.com",
  "dispostable.com",
  "getnada.com",
  "nada.email",
  "fakeinbox.com",
  "mohmal.com",
  "emailondeck.com",
  "mintemail.com",
  "spamgourmet.com",
  "maildrop.cc",
  "harakirimail.com",
  "mailnesia.com",
  "mytemp.email",
  "tempail.com",
  "tmpmail.org",
  "tmpmail.net",
  "burnermail.io",
  "inboxkitten.com",
  "getairmail.com",
  "crazymailing.com",
  "discard.email",
  "tempr.email",
  "dropmail.me",
  "moakt.com",
  "mailcatch.com",
  "spam4.me",
]);
var EMAIL_FORMAT_RE =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
function isDisposableOrFake(domain) {
  for (const blocked of DISPOSABLE_OR_FAKE_DOMAINS)
    if (domain === blocked || domain.endsWith(`.${blocked}`)) return true;
  return false;
}
function validateRoleEmailSync(email, role) {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !EMAIL_FORMAT_RE.test(normalized))
    return {
      ok: false,
      message: "Please enter a valid, original email address.",
    };
  const atIndex = normalized.lastIndexOf("@");
  const local = normalized.slice(0, atIndex);
  const domain = normalized.slice(atIndex + 1);
  const labels = domain.split(".");
  const tld = labels[labels.length - 1] || "";
  if (
    !local ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..") ||
    !/^[a-z]{2,}$/i.test(tld)
  )
    return {
      ok: false,
      message: "Please enter a valid, original email address.",
    };
  if (isDisposableOrFake(domain))
    return {
      ok: false,
      message:
        "Temporary, fake, or disposable email addresses are not allowed. Please use an original email address.",
    };
  if (role === "candidate" && !PERSONAL_EMAIL_DOMAINS.has(domain))
    return {
      ok: false,
      message:
        "Employees must use an original personal email address (e.g., Gmail, Outlook, Yahoo, or iCloud). Business emails are not allowed here.",
    };
  return {
    ok: true,
    domain,
  };
}
async function queryDnsMx(endpoint, signal) {
  const response = await fetch(endpoint, {
    headers: { Accept: "application/dns-json" },
    signal,
  });
  if (!response.ok) return null;
  const payload = await response.json();
  if (payload.Status === 3) return false;
  if (payload.Status === 0)
    return (Array.isArray(payload.Answer) ? payload.Answer : []).some((record) => {
      if (record.type !== 15) return false;
      const data = String(record.data || "").trim();
      return Boolean(data) && data !== "0 .";
    });
  return null;
}
async function verifyDomainHasMailServer(domain) {
  const encoded = encodeURIComponent(domain);
  const endpoints = [
    `https://cloudflare-dns.com/dns-query?name=${encoded}&type=MX`,
    `https://dns.google/resolve?name=${encoded}&type=MX`,
  ];
  for (const endpoint of endpoints) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3500);
    try {
      const result = await queryDnsMx(endpoint, controller.signal);
      window.clearTimeout(timer);
      if (result !== null) return result;
    } catch {
      window.clearTimeout(timer);
    }
  }
  return null;
}
async function validateRoleEmail(email, role) {
  const sync = validateRoleEmailSync(email, role);
  if (!sync.ok) return sync;
  if (role === "employer" && !PERSONAL_EMAIL_DOMAINS.has(sync.domain)) {
    if ((await verifyDomainHasMailServer(sync.domain)) === false)
      return {
        ok: false,
        message:
          "This email domain could not be verified as an active mail domain. Please enter a valid email address.",
      };
  }
  return { ok: true };
}
// src/job-portal/auth-role.ts
var ROLE_MAP_KEY = "hrwala-account-roles";
var REMEMBER_KEY = "hrwala-remember-login";
var PENDING_ERROR_KEY = "hrwala-auth-error";
function normalizeEmail(email) {
  return email.trim().toLowerCase();
}
function readRoleMap() {
  try {
    const raw = JSON.parse(localStorage.getItem(ROLE_MAP_KEY) || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
}
function getRegisteredAccountRole(email) {
  const key = normalizeEmail(email);
  if (!key) return null;
  const role = readRoleMap()[key];
  return role === "employer" || role === "candidate" ? role : null;
}
function registerAccountRole(email, role) {
  const key = normalizeEmail(email);
  if (!key) return;
  try {
    const map = readRoleMap();
    map[key] = role;
    localStorage.setItem(ROLE_MAP_KEY, JSON.stringify(map));
  } catch {}
}
function resolveUserRole(user) {
  if (!user) return null;
  const metaRole = user.user_metadata?.portal_role;
  if (metaRole === "employer" || metaRole === "candidate") return metaRole;
  return getRegisteredAccountRole(user.email || "");
}
function readRememberedLogin(role) {
  try {
    const entry = JSON.parse(localStorage.getItem(REMEMBER_KEY) || "{}")?.[role];
    if (entry && typeof entry === "object" && entry.remember && typeof entry.email === "string")
      return {
        email: entry.email,
        remember: true,
      };
  } catch {}
  return {
    email: "",
    remember: false,
  };
}
function saveRememberedLogin(role, email, remember) {
  try {
    const raw = JSON.parse(localStorage.getItem(REMEMBER_KEY) || "{}");
    const next = raw && typeof raw === "object" && !Array.isArray(raw) ? { ...raw } : {};
    if (remember && email.trim())
      next[role] = {
        email: email.trim(),
        remember: true,
      };
    else delete next[role];
    localStorage.setItem(REMEMBER_KEY, JSON.stringify(next));
  } catch {}
}
function consumePendingAuthError() {
  try {
    const msg = sessionStorage.getItem(PENDING_ERROR_KEY) || "";
    sessionStorage.removeItem(PENDING_ERROR_KEY);
    return msg;
  } catch {
    return "";
  }
}
function readLocalSignedInRole() {
  try {
    const storedRole = localStorage.getItem("hrwala-portal-role");
    if (storedRole !== "employer" && storedRole !== "candidate") return null;
    const draftKey = storedRole === "employer" ? "hrwala-employer-draft" : "hrwala-candidate-draft";
    const draft = JSON.parse(localStorage.getItem(draftKey) || "{}");
    if (draft?.profileComplete === "true" && typeof draft?.email === "string" && draft.email.trim())
      return storedRole;
  } catch {}
  return null;
}
// src/SiteHeader.tsx
function SiteHeader({ logoSrc = "/assets/b7c26.png" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [pathname, setPathname] = useState(() =>
    typeof window === "undefined" ? "/" : window.location.pathname,
  );
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profileImage, setProfileImage] = useState("");
  const [imageReady, setImageReady] = useState(false);
  const [accountRoute, setAccountRoute] = useState("");
  const menuRef = useRef(null);
  const accountMenuRef = useRef(null);
  const menuId = useId();
  useEffect(() => {
    let active = true;
    let refreshVersion = 0;
    const refreshHeaderSession = async () => {
      const version = ++refreshVersion;
      const isCurrent = () => active && version === refreshVersion;
      try {
        if (active) setPathname(window.location.pathname);
        const {
          data: { session },
        } = await supabase.auth.getSession();
        const user = session?.user;
        if (!isCurrent()) return;
        const storedRole = localStorage.getItem("hrwala-portal-role");
        if (!user) {
          setIsAuthenticated(false);
          setAccountRoute("");
          setImageReady(false);
          setProfileImage("");
          return;
        }
        if (user.app_metadata?.hrwala_platform_admin === true && (await checkPlatformAdmin())) {
          if (isCurrent()) {
            setIsAuthenticated(true);
            setAccountRoute("/admin-dashboard");
            setProfileImage("");
          }
          return;
        }
        const role =
          resolveUserRole(user) ||
          (storedRole === "employer" || window.location.pathname.startsWith("/employer-dashboard")
            ? "employer"
            : "candidate");
        setIsAuthenticated(true);
        setAccountRoute(role === "employer" ? "/employer-dashboard" : "/dashboard");
        const owner = user.email || "";
        const applyPhoto = (url) => {
          if (!isCurrent() || !url) return;
          setProfileImage((previous) => {
            if (previous !== url) setImageReady(false);
            return url;
          });
        };
        let cloudPhotoApplied = false;
        loadProfilePhoto(role === "employer" ? `employer-logo:${owner}` : owner)
          .then((photo) => (photo ? profilePhotoUrl(photo) : ""))
          .then((url) => {
            if (!cloudPhotoApplied) applyPhoto(url);
          })
          .catch(() => {});
        const field = role === "employer" ? "logo_data" : "photo_data";
        const table =
          role === "employer" ? "hrwala_employer_profiles" : "hrwala_candidate_profiles";
        const { data: profile, error } = await supabase
          .from(table)
          .select(field)
          .eq("id", user.id)
          .maybeSingle();
        if (!error && profile) {
          const url = String(profile[field] || "");
          if (url) {
            cloudPhotoApplied = true;
            applyPhoto(url);
            const file = dataUrlToFile(url, "account-photo");
            if (file)
              storeProfilePhoto(role === "employer" ? `employer-logo:${owner}` : owner, file).catch(
                () => {},
              );
          }
        }
      } catch {}
    };
    const triggerRefresh = () => {
      refreshHeaderSession();
    };
    const { data: authSubscription } = supabase.auth.onAuthStateChange(() => {
      window.setTimeout(triggerRefresh, 0);
    });
    triggerRefresh();
    window.addEventListener("storage", triggerRefresh);
    window.addEventListener("hrwala-profile-updated", triggerRefresh);
    window.addEventListener("popstate", triggerRefresh);
    return () => {
      active = false;
      authSubscription.subscription.unsubscribe();
      window.removeEventListener("storage", triggerRefresh);
      window.removeEventListener("hrwala-profile-updated", triggerRefresh);
      window.removeEventListener("popstate", triggerRefresh);
    };
  }, []);
  useEffect(() => {
    if (!menuOpen) return;
    menuRef.current?.querySelector(".site-mobile-menu a")?.focus();
    const closeOutside = (event) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target))
        setMenuOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        requestAnimationFrame(() => {
          menuRef.current?.querySelector(".site-mobile-menu-button")?.focus();
        });
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);
  const isJobPortalActive = pathname === "/" || /^\/job-portal\/?$/.test(pathname);
  const isDiscoverActive = /^\/discover(?:\/|$)/.test(pathname);
  const isDashboardPage = /^\/(?:dashboard|employer-dashboard|admin-dashboard)(?:\/|$)/.test(
    pathname,
  );
  useEffect(() => {
    if (!accountMenuOpen) return;
    const dismiss = (event) => {
      if (
        event.target instanceof Element &&
        !accountMenuRef.current?.contains(event.target) &&
        !event.target.closest(".site-header-avatar")
      )
        setAccountMenuOpen(false);
    };
    const escape = (event) => {
      if (event.key === "Escape") setAccountMenuOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [accountMenuOpen]);
  async function confirmAccountSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    await signOutCurrentAccount();
    setConfirmSignOut(false);
    setAccountMenuOpen(false);
    setSigningOut(false);
    history.pushState({}, "", "/");
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }
  async function openAccount(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0)
      return;
    event.preventDefault();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const user = session?.user;
    const storedRole = localStorage.getItem("hrwala-portal-role");
    const role = user
      ? resolveUserRole(user) || (storedRole === "employer" ? "employer" : "candidate")
      : null;
    const target =
      user?.app_metadata?.hrwala_platform_admin === true && (await checkPlatformAdmin())
        ? "/admin-dashboard"
        : role === "employer"
          ? "/employer-dashboard"
          : role === "candidate"
            ? "/dashboard"
            : "/select-profile";
    setMenuOpen(false);
    if (window.location.pathname !== target) {
      history.pushState({}, "", target);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }
  return /* @__PURE__ */ jsxs(Fragment, {
    children: [
      /* @__PURE__ */ jsxs("div", {
        className: "absolute contents left-[-0.94px] top-[-1.94px]",
        "data-node-id": "413:617",
        children: [
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-white border-0 border-black border-solid h-[87px] left-0 top-[-1px] w-[1440px]",
            "data-node-id": "3:7",
          }),
          /* @__PURE__ */ jsxs("nav", {
            className: "site-header-nav",
            "aria-label": "Primary navigation",
            children: [
              /* @__PURE__ */ jsx("a", {
                href: "/",
                "aria-current": isJobPortalActive ? "page" : void 0,
                className: `[word-break:break-word] font-['Poppins:Medium'] leading-[normal] not-italic text-[15.059px] whitespace-nowrap design-header-link${isJobPortalActive ? " is-active" : ""}`,
                "data-node-id": "5:5",
                children: "Job Portal",
              }),
              /* @__PURE__ */ jsx("a", {
                href: "/discover",
                "aria-current": isDiscoverActive ? "page" : void 0,
                className: `[word-break:break-word] font-['Poppins:Medium'] leading-[normal] not-italic text-[15.059px] whitespace-nowrap design-header-link${isDiscoverActive ? " is-active" : ""}`,
                "data-node-id": "5:17",
                children: "Discover",
              }),
              /* @__PURE__ */ jsx("span", {
                className: "site-header-coming",
                "aria-label": "Hoteliers100, coming soon",
                title: "Coming soon",
                children: "Hoteliers100",
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ jsx("a", {
        href: "/",
        "aria-label": "HRWala home",
        className: "absolute h-[56px] left-[72.06px] top-[20.06px] w-[190px] design-header-logo",
        "data-node-id": "469:14184",
        "data-name": "HRwala-full-blue-gold 1",
        children: /* @__PURE__ */ jsx("img", {
          alt: "HRwala.net",
          className: "absolute inset-0 max-w-none object-cover pointer-events-none size-full",
          src: logoSrc,
        }),
      }),
      !isAuthenticated &&
        /* @__PURE__ */ jsxs("nav", {
          className: "site-header-account-links",
          "aria-label": "Account type",
          children: [
            /* @__PURE__ */ jsx("a", {
              href: "/signup?intent=post",
              children: "Companies",
            }),
            /* @__PURE__ */ jsx("span", {
              "aria-hidden": "true",
              children: "/",
            }),
            /* @__PURE__ */ jsx("a", {
              href: "/signup?intent=find",
              children: "Candidates",
            }),
          ],
        }),
      isAuthenticated && accountRoute
        ? /* @__PURE__ */ jsxs("a", {
            href: accountRoute || "/select-profile",
            onClick: (event) => {
              event.preventDefault();
              setMenuOpen(false);
              setAccountMenuOpen((open) => !open);
            },
            "aria-label": "Account options",
            "aria-haspopup": "menu",
            "aria-expanded": accountMenuOpen,
            className: `absolute left-[1292.56px] size-[60px] top-[28.56px] site-header-avatar${menuOpen ? " is-menu-open" : ""}`,
            "data-node-id": "474:14188",
            "data-name": "Maroon blazer portrait on pale blue 1",
            children: [
              /* @__PURE__ */ jsx("span", {
                className: "site-header-profile-icon",
                "aria-hidden": "true",
                children: /* @__PURE__ */ jsxs("svg", {
                  viewBox: "0 0 24 24",
                  fill: "none",
                  children: [
                    /* @__PURE__ */ jsx("circle", {
                      cx: "12",
                      cy: "8",
                      r: "4",
                    }),
                    /* @__PURE__ */ jsx("path", {
                      d: "M4.5 21v-2.5A7.5 7.5 0 0 1 12 11a7.5 7.5 0 0 1 7.5 7.5V21",
                    }),
                  ],
                }),
              }),
              profileImage
                ? /* @__PURE__ */ jsx("img", {
                    alt: "Your profile",
                    className: `site-header-profile-image${imageReady ? " is-ready" : ""}`,
                    src: profileImage,
                    onLoad: () => setImageReady(true),
                  })
                : null,
            ],
          })
        : /* @__PURE__ */ jsx("a", {
            href: accountRoute || "/select-profile",
            onClick: openAccount,
            "aria-label": isAuthenticated ? "Open your dashboard" : "Select your profile",
            className: `absolute left-[1292.56px] size-[60px] top-[28.56px] site-header-avatar${menuOpen ? " is-menu-open" : ""}`,
            "data-node-id": "474:14188",
            "data-name": "Maroon blazer portrait on pale blue 1",
            children: /* @__PURE__ */ jsx("span", {
              className: "site-header-profile-icon",
              "aria-hidden": "true",
              children: /* @__PURE__ */ jsxs("svg", {
                viewBox: "0 0 24 24",
                fill: "none",
                children: [
                  /* @__PURE__ */ jsx("circle", {
                    cx: "12",
                    cy: "8",
                    r: "4",
                  }),
                  /* @__PURE__ */ jsx("path", {
                    d: "M4.5 21v-2.5A7.5 7.5 0 0 1 12 11a7.5 7.5 0 0 1 7.5 7.5V21",
                  }),
                ],
              }),
            }),
          }),
      isAuthenticated &&
        accountRoute &&
        /* @__PURE__ */ jsx("div", {
          className: "site-header-account-menu",
          ref: accountMenuRef,
          children:
            accountMenuOpen &&
            /* @__PURE__ */ jsxs("div", {
              className: "site-header-account-dropdown",
              children: [
                !isDashboardPage &&
                  /* @__PURE__ */ jsx("button", {
                    type: "button",
                    onClick: () => {
                      setAccountMenuOpen(false);
                      history.pushState({}, "", accountRoute);
                      window.dispatchEvent(new PopStateEvent("popstate"));
                      window.scrollTo({
                        top: 0,
                        behavior: "auto",
                      });
                    },
                    children: "Dashboard",
                  }),
                /* @__PURE__ */ jsx("button", {
                  type: "button",
                  onClick: () => {
                    setAccountMenuOpen(false);
                    setConfirmSignOut(true);
                  },
                  children: "Sign out",
                }),
              ],
            }),
        }),
      confirmSignOut &&
        createPortal(
          /* @__PURE__ */ jsx("div", {
            className: "site-signout-backdrop",
            onMouseDown: (event) => {
              if (event.target === event.currentTarget && !signingOut) setConfirmSignOut(false);
            },
            children: /* @__PURE__ */ jsxs("section", {
              className: "site-signout-dialog",
              role: "alertdialog",
              "aria-modal": "true",
              "aria-labelledby": "site-signout-title",
              "aria-describedby": "site-signout-description",
              children: [
                /* @__PURE__ */ jsx("h2", {
                  id: "site-signout-title",
                  children: "Confirm Sign Out",
                }),
                /* @__PURE__ */ jsx("p", {
                  id: "site-signout-description",
                  children:
                    "You will be signed out of your HRwala account. You can sign in again at any time.",
                }),
                /* @__PURE__ */ jsxs("div", {
                  className: "site-signout-actions",
                  children: [
                    /* @__PURE__ */ jsx("button", {
                      type: "button",
                      onClick: () => setConfirmSignOut(false),
                      disabled: signingOut,
                      children: "Cancel",
                    }),
                    /* @__PURE__ */ jsx("button", {
                      type: "button",
                      onClick: () => void confirmAccountSignOut(),
                      disabled: signingOut,
                      children: signingOut ? "Signing out..." : "Confirm Sign Out",
                    }),
                  ],
                }),
              ],
            }),
          }),
          document.body,
        ),
      /* @__PURE__ */ jsxs("div", {
        className: `site-mobile-navigation${menuOpen ? " is-menu-open" : ""}${accountMenuOpen ? " is-account-menu-open" : ""}`,
        ref: menuRef,
        children: [
          /* @__PURE__ */ jsxs("button", {
            type: "button",
            className: "site-mobile-menu-button",
            "aria-label": "Navigation menu",
            "aria-expanded": menuOpen,
            "aria-controls": menuId,
            tabIndex: menuOpen ? -1 : 0,
            onClick: () => {
              setAccountMenuOpen(false);
              setMenuOpen(true);
            },
            children: [
              /* @__PURE__ */ jsx("span", {}),
              /* @__PURE__ */ jsx("span", {}),
              /* @__PURE__ */ jsx("span", {}),
            ],
          }),
          /* @__PURE__ */ jsxs("nav", {
            id: menuId,
            className: "site-mobile-menu",
            "aria-label": "Main navigation",
            "aria-hidden": !menuOpen,
            inert: !menuOpen,
            children: [
              /* @__PURE__ */ jsx("a", {
                href: "/",
                className: isJobPortalActive ? "is-active" : void 0,
                "aria-current": isJobPortalActive ? "page" : void 0,
                onClick: () => setMenuOpen(false),
                children: "Job Portal",
              }),
              /* @__PURE__ */ jsx("a", {
                href: "/discover",
                className: isDiscoverActive ? "is-active" : void 0,
                "aria-current": isDiscoverActive ? "page" : void 0,
                onClick: () => setMenuOpen(false),
                children: "Discover",
              }),
              !isAuthenticated && /* @__PURE__ */ jsx(Fragment, {}),
              /* @__PURE__ */ jsx("span", {
                className: "site-header-coming",
                "aria-label": "Hoteliers100, coming soon",
                title: "Coming soon",
                children: "Hoteliers100",
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
// src/job-portal/PublicPageHeader.tsx
function PublicPageHeader() {
  const [width, setWidth] = useState(() =>
    typeof document === "undefined" ? 1440 : document.documentElement.clientWidth,
  );
  useEffect(() => {
    const resize = () => setWidth(document.documentElement.clientWidth);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  return /* @__PURE__ */ jsx("div", {
    className: "public-page-header all-jobs-page",
    children: /* @__PURE__ */ jsx("div", {
      className: "jp-page jobs-header-wrap",
      children: /* @__PURE__ */ jsx("div", {
        className: "design-page jp-shared-header",
        style: { zoom: width / 1440 },
        children: /* @__PURE__ */ jsx(SiteHeader, {}),
      }),
    }),
  });
}
// src/job-portal/job-format.ts
function salaryLabel(value) {
  return (value || "").replace(/([\d,]+)\s*[–—-]\s*([\d,]+)/, (match, first, second) =>
    first.replace(/,/g, "") === second.replace(/,/g, "") ? first : match,
  );
}
function jobTypeLabel(value) {
  return (value || "")
    .replace(/\s*[,\-–—/·]\s*(on[- ]site|hybrid|remote)\s*$/i, "")
    .replace(/\s+(on[- ]site|hybrid|remote)\s*$/i, "")
    .trim();
}
function jobWorkMode(jobType, location) {
  const normalizedType = jobType?.toLowerCase() || "";
  if (normalizedType.includes("hybrid")) return "Hybrid";
  if (normalizedType.includes("remote") || location?.trim().toLowerCase() === "remote")
    return "Remote";
  return "On-site";
}
// src/job-portal/job-seo.ts
function cleanJobTitle(title) {
  return title
    .replace(/\bR&M Engineeer\b/gi, "R&M Engineer")
    .replace(/\bAl Automation Specialist\b/g, "AI Automation Specialist");
}
function jobPath(job) {
  return `/jobs/${[cleanJobTitle(job.jobTitle), job.companyName, job.location]
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 150)}--${encodeURIComponent(job.id)}`;
}
function jobIdFromPath(path) {
  try {
    return decodeURIComponent(path.split("--").at(-1) || "");
  } catch {
    return "";
  }
}
function jobSchema(job) {
  const html = (value) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
  const description = [
    job.roleSpecs &&
      (/<[a-z][^>]*>/i.test(job.roleSpecs) ? job.roleSpecs : `<p>${html(job.roleSpecs)}</p>`),
    job.experienceYears && `<p>Experience: ${html(job.experienceYears)}</p>`,
    job.education && `<p>Education: ${html(job.education)}</p>`,
    job.skills && `<p>Skills: ${html(job.skills)}</p>`,
  ]
    .filter(Boolean)
    .join("");
  const salary = job.salaryRange
    ?.replace(/,/g, "")
    .match(/\d+(?:\.\d+)?/g)
    ?.map(Number);
  const type = {
    "Full-time": "FULL_TIME",
    "Part-time": "PART_TIME",
    Contract: "CONTRACTOR",
    Internship: "INTERN",
    Temporary: "TEMPORARY",
    Freelance: "CONTRACTOR",
  };
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: cleanJobTitle(job.jobTitle),
    description,
    datePosted: job.postedAt,
    ...(/^\d{4}-\d{2}-\d{2}$/.test(job.timeline || "")
      ? { validThrough: `${job.timeline}T23:59:59+05:00` }
      : {}),
    hiringOrganization: {
      "@type": "Organization",
      name: job.companyName,
    },
    ...(job.location === "Remote"
      ? {
          jobLocationType: "TELECOMMUTE",
          applicantLocationRequirements: {
            "@type": "Country",
            name: "Pakistan",
          },
        }
      : {
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              addressLocality: job.location || void 0,
              addressCountry:
                !job.country || job.country.toLowerCase() === "pakistan" ? "PK" : job.country,
            },
          },
        }),
    ...(type[jobTypeLabel(job.jobType)] ? { employmentType: type[jobTypeLabel(job.jobType)] } : {}),
    ...(salary?.length === 2 && salary[0] > 0 && salary[1] >= salary[0]
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: "PKR",
            value: {
              "@type": "QuantitativeValue",
              minValue: salary[0],
              maxValue: salary[1],
              unitText: "MONTH",
            },
          },
        }
      : {}),
    url: `https://www.hrwala.net${jobPath(job)}`,
    identifier: {
      "@type": "PropertyValue",
      name: job.companyName,
      value: job.id,
    },
  };
}
// supabase/functions/_shared/job-matching.ts
var groups = [
  [
    "hr",
    "human resources",
    "recruitment",
    "recruiter",
    "talent acquisition",
    "payroll",
    "people operations",
  ],
  [
    "developer",
    "development",
    "programmer",
    "software",
    "coding",
    "frontend",
    "backend",
    "fullstack",
    "react",
    "javascript",
    "typescript",
  ],
  ["designer", "design", "graphic", "graphics", "ui", "ux", "figma", "creative"],
  ["accountant", "accounting", "accounts", "finance", "bookkeeping", "audit"],
  ["sales", "selling", "business development", "account executive"],
  ["marketing", "digital marketing", "seo", "social media", "advertising"],
  ["hospitality", "hotel", "hotels", "restaurant", "chef", "kitchen"],
  ["customer support", "customer service", "call center", "call centre", "helpdesk"],
  ["teacher", "teaching", "education", "tutor", "lecturer"],
  ["nurse", "nursing", "healthcare", "medical", "hospital"],
];
var stop = /* @__PURE__ */ new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "for",
  "in",
  "of",
  "to",
  "with",
  "job",
  "jobs",
  "find",
  "show",
  "me",
  "looking",
  "work",
  "i",
  "want",
]);
function terms(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+#. ]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !stop.has(w));
}
function relatedMatch(query, text) {
  const q = terms(query);
  if (!q.length) return true;
  const lower = text.toLowerCase();
  const words = terms(text);
  return q.every(
    (term) =>
      words.some((word) => word === term || (term.length >= 4 && word.startsWith(term))) ||
      groups.some(
        (group) =>
          group.some((item) => item === term || item.split(" ").includes(term)) &&
          group.some((item) =>
            new RegExp(
              `(^|[^a-z])${item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`,
              "i",
            ).test(lower),
          ),
      ),
  );
}
// src/job-portal/job-relevance.ts
var key$1 = (id) => `hrwala-interests:${id}`;
var owner = "";
async function recordInterest(query) {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  owner = session?.user.id || "";
  if (!owner || !query.trim()) return;
  try {
    const list = JSON.parse(localStorage.getItem(key$1(owner)) || "[]");
    localStorage.setItem(
      key$1(owner),
      JSON.stringify([query.trim().slice(0, 120), ...list].slice(0, 40)),
    );
    window.dispatchEvent(new Event("hrwala-interest-updated"));
    supabase
      .from("hrwala_search_interests")
      .upsert({
        id: owner,
        queries: [query.trim().slice(0, 120), ...list].slice(0, 40),
        updated_at: /* @__PURE__ */ new Date().toISOString(),
      })
      .then(() => {});
  } catch {}
}
function interestScore(job, id) {
  try {
    return JSON.parse(localStorage.getItem(key$1(id)) || "[]").reduce(
      (score, query, index) =>
        score +
        (relatedMatch(query, `${job.title} ${job.sector} ${job.record?.skills || ""}`)
          ? 1 / (index + 1)
          : 0),
      0,
    );
  } catch {
    return 0;
  }
}
async function loadInterests(id) {
  const { data } = await supabase
    .from("hrwala_search_interests")
    .select("queries")
    .eq("id", id)
    .maybeSingle();
  if (Array.isArray(data?.queries)) {
    localStorage.setItem(key$1(id), JSON.stringify(data.queries));
    window.dispatchEvent(new Event("hrwala-interest-updated"));
  }
}
// src/job-portal/option-search.ts
var alphabet = new Intl.Collator("en", {
  sensitivity: "base",
  numeric: true,
});
var compareOptionLabels = (a, b) => alphabet.compare(a.trim(), b.trim());
var normalizeSearch = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
/** A single letter matches the start, never arbitrary letters in the middle. */
function matchesOption(label, query) {
  const text = normalizeSearch(label),
    search = normalizeSearch(query);
  if (!search) return true;
  if (search.length === 1) return text.startsWith(search);
  if (text.startsWith(search)) return true;
  const words = text.split(/[\s,|/()\-]+/).filter(Boolean);
  return search.split(" ").every((token) => words.some((word) => word.startsWith(token)));
}
function alphabeticalOptions(options, label) {
  return [...options].sort((a, b) => compareOptionLabels(label(a), label(b)));
}
// src/job-portal/countries.ts
var codes =
  "AF AL DZ AS AD AO AI AQ AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BQ BA BW BV BR IO BN BG BF BI CV KH CM CA KY CF TD CL CN CX CC CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF TF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HM VA HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF MK MP NO OM PK PW PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA GS SS ES LK SD SR SJ SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UM UY UZ VU VE VN VG VI WF EH YE ZM ZW".split(
    " ",
  );
var names = new Intl.DisplayNames(["en"], { type: "region" });
[...new Set(codes.map((code) => names.of(code) || code))];
// src/job-portal/rich-text-year-columns.ts
/** Align space-separated title/year rows without changing saved editor content. */
function alignRichTextYearColumns(html) {
  if (typeof document === "undefined") return html;
  const root = document.createElement("div");
  root.innerHTML = html;
  for (const block of Array.from(root.querySelectorAll("li,p,div"))) {
    if (block.querySelector("li,p,div")) continue;
    const text = block.textContent || "";
    const separator = /[ \u00a0\t]{2,}(?=(?:19|20)\d{2}\s*[:|])/.exec(text);
    if (!separator || !text.slice(0, separator.index).trim()) continue;
    const nodes = [];
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) nodes.push(node);
    const point = (offset) => {
      for (const node of nodes) {
        const length = node.textContent?.length || 0;
        if (offset <= length) return [node, offset];
        offset -= length;
      }
      return [block, block.childNodes.length];
    };
    const left = document.createRange(),
      right = document.createRange();
    left.selectNodeContents(block);
    left.setEnd(...point(separator.index));
    right.selectNodeContents(block);
    right.setStart(...point(separator.index + separator[0].length));
    const row = document.createElement("span");
    row.className = "profile-year-columns";
    for (const range of [left, right]) {
      const cell = document.createElement("span");
      cell.append(range.cloneContents());
      row.append(cell);
    }
    block.replaceChildren(row);
    block.removeAttribute("data-tab-indent");
    block.style.removeProperty("padding-left");
    block.style.removeProperty("text-indent");
  }
  return root.innerHTML;
}
// src/job-portal/ResponsibilitiesEditor.tsx
var HTML_TAG_RE = /<\/?(?:ul|ol|li|p|div|br|strong|b|span|em|i|u|s|blockquote|font|h[1-6])\b/i;
function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function richTextToPlainText(raw) {
  if (!raw) return "";
  const cleaned = raw.replace(/\u200B/g, "");
  if (!HTML_TAG_RE.test(cleaned)) return cleaned;
  if (typeof DOMParser === "undefined")
    return cleaned
      .replace(/<\/?(?:li|p|div|br|ul|ol)[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  const doc = new DOMParser().parseFromString(`<div>${cleaned}</div>`, "text/html");
  const lines = [];
  let currentLine = "";
  const flushLine = () => {
    lines.push(currentLine);
    currentLine = "";
  };
  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      currentLine += node.textContent || "";
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node;
    const tag = el.tagName.toLowerCase();
    if (tag === "br") {
      flushLine();
      return;
    }
    if (
      (tag === "div" || tag === "p" || tag === "li" || tag === "ul" || tag === "ol") &&
      currentLine
    )
      flushLine();
    Array.from(el.childNodes).forEach(walk);
    if ((tag === "div" || tag === "p" || tag === "li") && (currentLine || lines.length > 0))
      flushLine();
  };
  const root = doc.body.firstElementChild || doc.body;
  Array.from(root.childNodes).forEach(walk);
  if (currentLine) lines.push(currentLine);
  return lines.join("\n").replace(/\n+$/g, "");
}
function sanitizeResponsibilitiesHtml(raw) {
  if (!raw) return "";
  const withoutZwsp = raw.replace(/\u200B/g, "");
  if (typeof DOMParser === "undefined") return escapeHtml(withoutZwsp);
  const doc = new DOMParser().parseFromString(withoutZwsp, "text/html");
  const outDoc = document.implementation.createHTMLDocument("");
  const blocked = /* @__PURE__ */ new Set([
    "script",
    "style",
    "iframe",
    "object",
    "embed",
    "svg",
    "math",
    "input",
    "button",
    "form",
    "link",
    "meta",
    "img",
  ]);
  const allowed = /* @__PURE__ */ new Set([
    "p",
    "div",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "strike",
    "span",
    "ul",
    "ol",
    "li",
    "blockquote",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
  ]);
  function sanitize(node) {
    if (node.nodeType === Node.TEXT_NODE)
      return [outDoc.createTextNode((node.textContent || "").replace(/\u200B/g, ""))];
    if (node.nodeType !== Node.ELEMENT_NODE) return [];
    const original = node;
    const tag = original.tagName.toLowerCase();
    if (blocked.has(tag)) return [];
    const children = Array.from(original.childNodes).flatMap(sanitize);
    const clean = outDoc.createElement(
      allowed.has(tag) ? tag : ["font", "a"].includes(tag) ? "span" : "div",
    );
    children.forEach((child) => clean.appendChild(child));
    if (/^h[1-6]$/.test(tag)) {
      clean.style.fontSize = `${[24, 20, 18, 16, 14, 13][Number(tag[1]) - 1]}px`;
      clean.style.fontWeight = "700";
    }
    const size = (original.getAttribute("data-fs") || original.style.fontSize || "").trim();
    if (/^(?:[89]|[1-3]\d|4[0-8])(?:\.\d+)?px$|^(?:[6-9]|[12]\d|3[0-6])(?:\.\d+)?pt$/.test(size)) {
      clean.style.fontSize = size;
      clean.setAttribute("data-fs", size);
    }
    if (original.style.fontWeight === "bold" || Number(original.style.fontWeight) >= 600)
      clean.style.fontWeight = original.style.fontWeight;
    if (original.style.fontStyle === "italic") clean.style.fontStyle = "italic";
    const decoration = original.style.textDecorationLine || original.style.textDecoration;
    if (/^(?:underline|line-through)(?: (?:underline|line-through))*$/.test(decoration))
      clean.style.textDecorationLine = decoration;
    if (/^(left|right|center|justify)$/.test(original.style.textAlign))
      clean.style.textAlign = original.style.textAlign;
    const tabIndent = original.getAttribute("data-tab-indent");
    if (
      /^(p|div|li|h[1-6])$/.test(tag) &&
      tabIndent &&
      /^\d{1,2}(?:\.\d{1,6})?$/.test(tabIndent) &&
      Number(tabIndent) <= 64
    ) {
      clean.setAttribute("data-tab-indent", tabIndent);
      clean.style.paddingLeft = `${tabIndent}em`;
      clean.style.textIndent = `-${tabIndent}em`;
    }
    if (/^[a-zA-Z0-9 ,"'-]+$/.test(original.style.fontFamily))
      clean.style.fontFamily = original.style.fontFamily;
    const color = original.style.color;
    if (/^(?:#[a-f0-9]{3,8}|[a-z]+|rgba?\([\d.,%\s]+\)|hsla?\([\d.,%\s]+\))$/i.test(color))
      clean.style.color = color;
    if (tag === "ol") {
      const type =
        original.getAttribute("type") ||
        (original.getAttribute("data-list") === "alpha" ? "a" : "1");
      if (/^[1aAiI]$/.test(type)) clean.setAttribute("type", type);
      clean.setAttribute("data-list", type === "a" ? "alpha" : "decimal");
      clean.style.listStyleType =
        {
          1: "decimal",
          a: "lower-alpha",
          A: "upper-alpha",
          i: "lower-roman",
          I: "upper-roman",
        }[type] || "decimal";
      const start = original.getAttribute("start");
      if (start && /^\d{1,5}$/.test(start)) clean.setAttribute("start", start);
    }
    const listStyle = original.style.listStyleType;
    if (
      /^(disc|circle|square|decimal|lower-alpha|upper-alpha|lower-roman|upper-roman)$/.test(
        listStyle,
      )
    )
      clean.style.listStyleType = listStyle;
    return [clean];
  }
  const container = outDoc.createElement("div");
  Array.from(doc.body.childNodes)
    .flatMap(sanitize)
    .forEach((node) => container.appendChild(node));
  return richTextToPlainText(container.innerHTML).trim() ? container.innerHTML : "";
}
function normalizeResponsibilitiesHtml(raw) {
  if (!raw || !raw.trim()) return "";
  if (HTML_TAG_RE.test(raw)) return sanitizeResponsibilitiesHtml(raw);
  const lines = raw.split(/\r?\n/);
  const parts = [];
  let activeList = null;
  const closeList = () => {
    if (!activeList) return;
    parts.push(activeList === "bullet" ? "</ul>" : "</ol>");
    activeList = null;
  };
  for (const line of lines) {
    const trimmed = line.trim();
    const bulletMatch = /^(?:[\u2022\-*])\s*(.*)$/.exec(trimmed);
    const decimalMatch = /^\d+[.)]\s+(.*)$/.exec(trimmed);
    const alphaMatch = /^[a-z][.)]\s+(.*)$/i.exec(trimmed);
    if (bulletMatch) {
      if (activeList !== "bullet") {
        closeList();
        parts.push("<ul>");
        activeList = "bullet";
      }
      parts.push(`<li>${escapeHtml(bulletMatch[1])}</li>`);
    } else if (decimalMatch) {
      if (activeList !== "decimal") {
        closeList();
        parts.push('<ol type="1" data-list="decimal">');
        activeList = "decimal";
      }
      parts.push(`<li>${escapeHtml(decimalMatch[1])}</li>`);
    } else if (alphaMatch) {
      if (activeList !== "alpha") {
        closeList();
        parts.push('<ol type="a" data-list="alpha">');
        activeList = "alpha";
      }
      parts.push(`<li>${escapeHtml(alphaMatch[1])}</li>`);
    } else {
      closeList();
      parts.push(trimmed ? `<div>${escapeHtml(line)}</div>` : "<div><br></div>");
    }
  }
  closeList();
  return sanitizeResponsibilitiesHtml(parts.join(""));
}
function RichResponsibilities({ html, fallback = "Not provided", alignYearColumns = false }) {
  const sanitized = normalizeResponsibilitiesHtml(html || "");
  const normalized = alignYearColumns ? alignRichTextYearColumns(sanitized) : sanitized;
  if (!normalized) return /* @__PURE__ */ jsx("span", { children: fallback });
  return /* @__PURE__ */ jsx("div", {
    className: "resp-rich-content",
    dangerouslySetInnerHTML: { __html: normalized },
  });
}
// src/job-portal/SearchableSelect.tsx
function normalizeOptions(options) {
  return alphabeticalOptions(
    options.map((opt) =>
      typeof opt === "string"
        ? {
            label: opt,
            value: opt,
          }
        : opt,
    ),
    (opt) => opt.label,
  );
}
function SearchableSelect({
  value,
  onChange,
  options,
  name,
  label,
  placeholder = "Select or type",
  required = false,
  disabled = false,
  allowEmptyOption,
  customLabel,
  allowCustom = true,
  className = "",
  inputClassName = "",
  customValidity,
  ariaInvalid,
  autoComplete = "off",
  grouped,
  portalMenu = false,
  selectionLabel,
  renderOption,
  menuMinWidth = 0,
}) {
  const normalizedBase = useMemo(() => normalizeOptions(options), [options]);
  const labelForValue = (val) => {
    if (!val) return "";
    const match = normalizedBase.find((opt) => opt.value === val);
    return selectionLabel ? selectionLabel(val) : match ? match.label : val;
  };
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(() => labelForValue(value));
  const [searching, setSearching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [activeGroup, setActiveGroup] = useState(null);
  const root = useRef(null);
  const inputRef = useRef(null);
  const menuId = useId();
  const menuRef = useRef(null);
  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
    maxHeight: 230,
  });
  useLayoutEffect(() => {
    if (!open || !portalMenu) return;
    const reposition = () => {
      const rect = root.current?.getBoundingClientRect();
      if (!rect) return;
      const below = window.innerHeight - rect.bottom - 14;
      const maxHeight = Math.min(230, Math.max(100, below >= 150 ? below : rect.top - 14));
      const width = Math.min(Math.max(rect.width, menuMinWidth), window.innerWidth - 16);
      setMenuPosition({
        left: Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)),
        top: below >= 150 ? rect.bottom + 6 : Math.max(8, rect.top - maxHeight - 6),
        width,
        maxHeight,
      });
    };
    reposition();
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [open, portalMenu, menuMinWidth]);
  const renderMenu = (menu) =>
    portalMenu && typeof document !== "undefined" ? createPortal(menu, document.body) : menu;
  useEffect(() => {
    setQuery(labelForValue(value));
  }, [value, normalizedBase]);
  useEffect(() => {
    if (customValidity !== void 0) inputRef.current?.setCustomValidity(customValidity || "");
  }, [customValidity]);
  useEffect(() => {
    function closeOutside(event) {
      if (
        event.target instanceof Node &&
        !root.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        setOpen(false);
        setActiveGroup(null);
        setSearching(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);
  const currentGroup = grouped?.groups.find((g) => g.label === activeGroup) || null;
  const source = useMemo(() => {
    if (currentGroup) return normalizeOptions(currentGroup.options);
    return normalizedBase;
  }, [currentGroup, normalizedBase]);
  const trimmedQuery = query.trim();
  const filtered = useMemo(() => {
    if (!searching || !trimmedQuery) return source;
    return source.filter(
      (opt) =>
        matchesOption(opt.label, trimmedQuery) ||
        Boolean(
          selectionLabel &&
          /^\+?\d+$/.test(trimmedQuery) &&
          selectionLabel(opt.value).replace(/^\+/, "").startsWith(trimmedQuery.replace(/^\+/, "")),
        ),
    );
  }, [searching, trimmedQuery, source]);
  const showEmptyOption =
    Boolean(allowEmptyOption) &&
    (!searching || !trimmedQuery || matchesOption(allowEmptyOption, trimmedQuery));
  const exactMatch = source.find(
    (opt) =>
      opt.label.toLowerCase() === trimmedQuery.toLowerCase() ||
      opt.value.toLowerCase() === trimmedQuery.toLowerCase(),
  );
  const canUseCustom = allowCustom && Boolean(trimmedQuery) && !exactMatch;
  const fallbackCustomKind = customLabel || label.toLowerCase();
  const effectivePlaceholder = placeholder.replace(/^Select or type(?:\s+|$)/i, "Search ").trim();
  function choose(option) {
    onChange(option.value);
    setQuery(selectionLabel ? selectionLabel(option.value) : option.label);
    setOpen(false);
    setActiveGroup(null);
    setSearching(false);
    setActiveIndex(-1);
  }
  function clearSelection() {
    onChange("");
    setQuery("");
    setOpen(false);
    setActiveGroup(null);
    setSearching(false);
    setActiveIndex(-1);
  }
  useEffect(() => {
    if (open && activeIndex >= 0)
      menuRef.current
        ?.querySelector(`[data-ss-idx="${activeIndex}"]`)
        ?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);
  const selectableItems = [];
  if (showEmptyOption) selectableItems.push({ kind: "empty" });
  for (const opt of filtered)
    selectableItems.push({
      kind: "opt",
      opt,
    });
  return /* @__PURE__ */ jsxs("div", {
    className: `searchable-select dashboard-searchable-select${className ? ` ${className}` : ""}`,
    ref: root,
    children: [
      /* @__PURE__ */ jsx("input", {
        ref: inputRef,
        type: "text",
        name,
        "aria-label": label,
        "aria-expanded": open,
        "aria-controls": menuId,
        "aria-invalid": ariaInvalid || void 0,
        className: inputClassName || void 0,
        autoComplete,
        value: query,
        placeholder: effectivePlaceholder,
        required,
        disabled,
        onFocus: () => {
          if (disabled) return;
          setOpen(true);
          if (selectionLabel) {
            setQuery("");
            setSearching(false);
          } else setSearching(Boolean(query.trim()));
          setActiveIndex(-1);
        },
        onChange: (event) => {
          const next = event.target.value;
          setQuery(next);
          setSearching(true);
          setActiveIndex(-1);
          if (!disabled) setOpen(true);
          if (!next.trim()) {
            onChange("");
            return;
          }
          const matched = normalizedBase.find(
            (opt) =>
              opt.label.toLowerCase() === next.trim().toLowerCase() ||
              opt.value.toLowerCase() === next.trim().toLowerCase(),
          );
          if (matched) onChange(matched.value);
          else if (allowCustom) onChange(next);
        },
        onBlur: () => {
          if (selectionLabel) {
            setQuery(labelForValue(value));
            return;
          }
          if (!allowCustom) {
            const matched = normalizedBase.find(
              (opt) =>
                opt.label.toLowerCase() === query.trim().toLowerCase() ||
                opt.value.toLowerCase() === query.trim().toLowerCase(),
            );
            if (matched) {
              if (value !== matched.value) onChange(matched.value);
              setQuery(labelForValue(matched.value));
            } else setQuery(labelForValue(value));
          }
        },
        onKeyDown: (event) => {
          if (event.key === "Escape") {
            setOpen(false);
            if (selectionLabel) setQuery(labelForValue(value));
            setActiveGroup(null);
            setSearching(false);
            setActiveIndex(-1);
          } else if (event.key === "ArrowDown") {
            event.preventDefault();
            if (!open) setOpen(true);
            setActiveIndex((cur) => Math.min(cur + 1, selectableItems.length - 1));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) setOpen(true);
            setActiveIndex((cur) => (cur < 0 ? selectableItems.length - 1 : Math.max(cur - 1, 0)));
          } else if (event.key === "Enter") {
            if (open && activeIndex >= 0 && selectableItems[activeIndex]) {
              event.preventDefault();
              const target = selectableItems[activeIndex];
              if (target.kind === "empty") clearSelection();
              else choose(target.opt);
            } else if (exactMatch) {
              event.preventDefault();
              choose(exactMatch);
            } else if (allowCustom && canUseCustom) {
              event.preventDefault();
              choose({
                label: trimmedQuery,
                value: trimmedQuery,
              });
            }
          }
        },
      }),
      /* @__PURE__ */ jsx("button", {
        type: "button",
        className: "searchable-select-toggle",
        "aria-label": `Open ${label}`,
        disabled,
        onMouseDown: (e) => e.preventDefault(),
        onClick: () => {
          if (disabled) return;
          const nextOpen = !open;
          if (nextOpen) inputRef.current?.focus({ preventScroll: true });
          if (selectionLabel) {
            setQuery(nextOpen ? "" : labelForValue(value));
            setSearching(false);
          } else setSearching(Boolean(query.trim()));
          setActiveGroup(null);
          setActiveIndex(-1);
          setOpen(nextOpen);
        },
        children: /* @__PURE__ */ jsx("svg", {
          "aria-hidden": "true",
          viewBox: "0 0 12 8",
          children: /* @__PURE__ */ jsx("path", { d: "m2 2 4 4 4-4" }),
        }),
      }),
      open &&
        !disabled &&
        renderMenu(
          /* @__PURE__ */ jsx("div", {
            ref: menuRef,
            className: `searchable-select-menu${portalMenu ? " is-viewport-menu" : ""}`,
            id: menuId,
            style: portalMenu
              ? {
                  position: "fixed",
                  ...menuPosition,
                  zIndex: 1e4,
                }
              : void 0,
            children:
              grouped && !activeGroup && (!searching || !trimmedQuery)
                ? /* @__PURE__ */ jsx("div", {
                    className: "searchable-select-groups",
                    children: alphabeticalOptions(grouped.groups, (group) => group.label).map(
                      (grp) =>
                        /* @__PURE__ */ jsxs(
                          "button",
                          {
                            type: "button",
                            onClick: () => {
                              setActiveGroup(grp.label);
                              setActiveIndex(-1);
                            },
                            children: [
                              grp.label,
                              " ",
                              /* @__PURE__ */ jsx("svg", {
                                viewBox: "0 0 8 12",
                                "aria-hidden": "true",
                                children: /* @__PURE__ */ jsx("path", { d: "m2 2 4 4-4 4" }),
                              }),
                            ],
                          },
                          grp.label,
                        ),
                    ),
                  })
                : /* @__PURE__ */ jsxs(Fragment, {
                    children: [
                      grouped &&
                        activeGroup &&
                        /* @__PURE__ */ jsxs("button", {
                          type: "button",
                          className: "searchable-select-back",
                          onClick: () => {
                            setActiveGroup(null);
                            setActiveIndex(-1);
                          },
                          children: ["‹ ", activeGroup],
                        }),
                      /* @__PURE__ */ jsxs("div", {
                        className: "searchable-select-list",
                        children: [
                          selectableItems.map((item, idx) => {
                            if (item.kind === "empty")
                              return /* @__PURE__ */ jsx(
                                "button",
                                {
                                  type: "button",
                                  "data-ss-idx": idx,
                                  className:
                                    `${!value ? "is-selected" : ""}${activeIndex === idx ? " is-active-opt" : ""}`.trim(),
                                  onMouseDown: (event) => event.preventDefault(),
                                  onClick: clearSelection,
                                  children: allowEmptyOption,
                                },
                                "__empty__",
                              );
                            const { opt } = item;
                            return /* @__PURE__ */ jsx(
                              "button",
                              {
                                type: "button",
                                "data-ss-idx": idx,
                                className:
                                  `${value === opt.value ? "is-selected" : ""}${activeIndex === idx ? " is-active-opt" : ""}`.trim(),
                                onMouseDown: (event) => event.preventDefault(),
                                onClick: () => choose(opt),
                                children: renderOption ? renderOption(opt) : opt.label,
                              },
                              opt.value,
                            );
                          }),
                          !filtered.length &&
                            /* @__PURE__ */ jsx("p", {
                              children: `No matching ${activeGroup ? activeGroup.toLowerCase() : fallbackCustomKind} found`,
                            }),
                        ],
                      }),
                    ],
                  }),
          }),
        ),
    ],
  });
}
// src/job-portal/EmployerJobPost.tsx
function formatJobDeadline(isoDate) {
  const clean = (isoDate || "").trim();
  if (!clean) return "Not specified";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean);
  if (!match) return clean;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return clean;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}
// src/job-portal/applications.ts
var APPLICATION_STATUSES = ["Applied", "Viewed", "Shortlisted", "Interviewed", "Hired", "Rejected"];
var STORAGE_KEY = "hrwala-applications";
var CANDIDATE_DRAFT_KEY = "hrwala-candidate-draft";
function formatProfileMonth(value) {
  if (!/^\d{4}-\d{2}$/.test(value)) return "";
  const [year, month] = value.split("-").map(Number);
  if (month < 1 || month > 12) return "";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}
function experiencePeriod(from, to) {
  if (!/^\d{4}-\d{2}$/.test(from) || !/^\d{4}-\d{2}$/.test(to) || to < from) return "";
  const [startYear, startMonth] = from.split("-").map(Number);
  const [endYear, endMonth] = to.split("-").map(Number);
  const months = (endYear - startYear) * 12 + endMonth - startMonth;
  const years = Math.floor(months / 12);
  const remainder = months % 12;
  return [
    years ? `${years} ${years === 1 ? "year" : "years"}` : "",
    remainder || !years ? `${remainder} ${remainder === 1 ? "month" : "months"}` : "",
  ]
    .filter(Boolean)
    .join(", ");
}
function safeParseArray(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry) => Boolean(entry && typeof entry === "object"));
  } catch {
    return [];
  }
}
function inferEducationLevel(academics) {
  const joined = academics
    .map((row) => row[0] || "")
    .join(" ")
    .toLowerCase();
  if (/phd|doctor|postdoc/.test(joined)) return "PhD";
  if (/master|ms\b|m\.s|mba|ma\b|msc|mphil|mcom|med|llm|mcs/.test(joined)) return "Master's";
  if (/bachelor|bs\b|b\.s|ba\b|bsc|bba|bcom|be\b|beng|llb|mbbs|pharm/.test(joined))
    return "Bachelor's";
  if (/intermediate|hssc|a levels|fsc|fa\b|ics|icom|diploma|dae/.test(joined))
    return "Intermediate";
  if (/matric|ssc|o levels/.test(joined)) return "Matric";
  return "";
}
function parseExperienceYears(professions, experiencesRaw) {
  const text = professions.map((row) => row[2] || "").join(" ");
  const yearMatch = /(\d+(?:\.\d+)?)\s*year/i.exec(text);
  if (yearMatch) return Number(yearMatch[1]) || 0;
  let totalMonths = 0;
  for (const exp of experiencesRaw)
    if (
      /^\d{4}-\d{2}$/.test(exp.from || "") &&
      /^\d{4}-\d{2}$/.test(exp.to || "") &&
      exp.to >= exp.from
    ) {
      const [sy, sm] = exp.from.split("-").map(Number);
      const [ey, em] = exp.to.split("-").map(Number);
      totalMonths += (ey - sy) * 12 + (em - sm);
    }
  return Math.round((totalMonths / 12) * 10) / 10;
}
function buildSelfCandidateSnapshot() {
  let rawObj = {};
  try {
    const parsed = JSON.parse(localStorage.getItem(CANDIDATE_DRAFT_KEY) || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) rawObj = parsed;
  } catch {
    rawObj = {};
  }
  const draft = normalizePersonalDetails(rawObj);
  const academicsRaw = safeParseArray(draft.academics);
  const academics = academicsRaw.length
    ? academicsRaw.map((row) => [
        row.degree || "",
        row.fieldOfStudy || "",
        row.institution || "",
        row.completionYear || row.completionTo || row.completionFrom || "",
      ])
    : draft.degree || draft.fieldOfStudy || draft.institution
      ? [
          [
            draft.degree || "",
            draft.fieldOfStudy || "",
            draft.institution || "",
            draft.graduationYear || "",
          ],
        ]
      : [];
  const certifications = safeParseArray(draft.certifications).map((row) => [
    row.degree || "",
    row.fieldOfStudy || "",
    row.institution || "",
    row.completionYear || row.completionTo || row.completionFrom || "",
  ]);
  const profRaw = safeParseArray(draft.professionEntries);
  const professions = profRaw.length
    ? profRaw
        .filter((row) => Object.values(row).some((val) => typeof val === "string" && val.trim()))
        .map((row) => [row.profession || "", row.sector || "", row.experience || ""])
    : draft.profession
      ? [[draft.profession, "", ""]]
      : [];
  const expRaw = safeParseArray(draft.experiences);
  const experiences = expRaw.length
    ? expRaw
        .filter((row) => Object.values(row).some((val) => typeof val === "string" && val.trim()))
        .map((row) => [
          row.designation || "",
          row.organization || "",
          row.city || "",
          formatProfileMonth(row.from || ""),
          formatProfileMonth(row.to || ""),
          experiencePeriod(row.from || "", row.to || ""),
          row.expertise || "",
          row.country || "",
        ])
    : draft.role || draft.company
      ? [[draft.role || "", draft.company || "", "", "", "", ""]]
      : [];
  const expertiseRaw = safeParseArray(draft.expertiseEntries);
  const expertise = expertiseRaw.length
    ? expertiseRaw.map((row) => [row.responsibility || "", row.details || ""])
    : draft.expertise
      ? [[draft.expertise, ""]]
      : [];
  const skillRaw = safeParseArray(draft.skillEntries);
  const skills = skillRaw.length
    ? skillRaw.map((row) => [
        row.skill || "",
        row.tools || "",
        row.level || "",
        row.practiced || "",
        row.company || "",
      ])
    : draft.skills
      ? [[draft.skills, "", "", ""]]
      : [];
  const name = draft.fullName?.trim() || "HRwala Candidate";
  const email = draft.email?.trim() || "";
  const city = draft.city?.trim() || "Lahore";
  const headline =
    experiences[0]?.[0]?.trim() ||
    professions[0]?.[0]?.trim() ||
    skills[0]?.[0]?.trim() ||
    "Candidate";
  const sector = professions[0]?.[1]?.trim() || "Design";
  const educationLevel = inferEducationLevel(academics);
  return {
    name,
    email,
    city,
    headline,
    snapshot: {
      draft,
      photoUrl: "",
      academics,
      certifications,
      professions,
      experiences,
      expertise,
      skills,
      sector,
      experienceYears: parseExperienceYears(professions, expRaw),
      educationLevel,
      license: "",
    },
  };
}
async function loadSelfCandidatePhoto() {
  try {
    const raw = JSON.parse(localStorage.getItem(CANDIDATE_DRAFT_KEY) || "{}");
    const email = typeof raw?.email === "string" ? raw.email.trim() : "";
    if (!email) return "";
    const blob = await loadProfilePhoto(email);
    return blob ? await profilePhotoUrl(blob) : "";
  } catch {
    return "";
  }
}
function normalizeStatus(raw) {
  if (typeof raw === "string" && APPLICATION_STATUSES.includes(raw)) return raw;
  return "Applied";
}
function readApplications() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed)
      ? parsed
          .filter(
            (item) =>
              item && item.candidateSource !== "sample" && !String(item.jobId).startsWith("seed-"),
          )
          .map((item) => ({
            ...item,
            status: normalizeStatus(item.status),
          }))
      : [];
  } catch {
    return [];
  }
}
function writeApplications(apps) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
  } catch {}
  window.dispatchEvent(new CustomEvent("hrwala-applications-updated"));
}
// src/job-portal/application-cv-file.ts
/** Keep application attachment type and storage extension consistent. */
async function applicationCvFormat(file) {
  if (!file.size || file.size > 4194304) throw new Error("Choose a CV up to 4 MB.");
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (/\.pdf$/i.test(file.name) && new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-")
    return {
      extension: "pdf",
      contentType: "application/pdf",
    };
  if (
    /\.docx$/i.test(file.name) &&
    bytes[0] === 80 &&
    bytes[1] === 75 &&
    bytes[2] === 3 &&
    bytes[3] === 4
  )
    return {
      extension: "docx",
      contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
  if (
    /\.doc$/i.test(file.name) &&
    [208, 207, 17, 224, 161, 177, 26, 225].every((byte, i) => bytes[i] === byte)
  )
    return {
      extension: "doc",
      contentType: "application/msword",
    };
  throw new Error("Please choose a valid PDF or Word CV (.pdf, .docx, .doc).");
}
// src/job-portal/submit-application.ts
async function submitJobApplication(job, kind, cv) {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) throw new Error("Please log in to your candidate account before applying.");
  if (resolveUserRole(user) === "employer")
    throw new Error("Please use a candidate account to apply for jobs.");
  const self = buildSelfCandidateSnapshot();
  if (self.email.toLowerCase() !== user.email?.toLowerCase())
    throw new Error("Please complete your candidate profile using your signed-in email.");
  if (self.snapshot.draft.profileComplete !== "true")
    throw new Error("Please complete your profile in My Portal before sending it.");
  if (kind === "cv" && !cv) throw new Error("Choose a CV to send.");
  const cvFormat = kind === "cv" && cv ? await applicationCvFormat(cv) : null;
  const [{ data: existing, error: lookupError }, photoUrl] = await Promise.all([
    supabase
      .from("hrwala_job_applications")
      .select("id")
      .eq("job_id", job.id)
      .eq("candidate_id", user.id)
      .maybeSingle(),
    loadSelfCandidatePhoto(),
  ]);
  if (lookupError) throw new Error("Unable to check your application. Please try again.");
  if (existing) throw new Error("You have already applied for this job.");
  const id = crypto.randomUUID();
  const snapshot = {
    ...self.snapshot,
    photoUrl,
  };
  const application = {
    id,
    jobId: job.id,
    jobSnapshot: job,
    jobTitle: job.jobTitle,
    jobCategory: job.industry,
    companyName: job.companyName,
    jobLocation: [job.country, job.location].filter(Boolean).join(" · "),
    appliedDate: new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(/* @__PURE__ */ new Date()),
    status: "Applied",
    candidateSource: "self",
    candidateName: self.name,
    candidateEmail: self.email,
    candidateCity: self.city,
    candidateHeadline: self.headline,
    avatarUrl: photoUrl,
    profile: snapshot,
    submissionKind: kind,
    remote: true,
  };
  let cvPath;
  if (kind === "cv" && cv && cvFormat) {
    cvPath = `${user.id}/${id}/cv.${cvFormat.extension}`;
    const { error } = await supabase.storage.from("hrwala-application-cvs").upload(cvPath, cv, {
      contentType: cvFormat.contentType,
      upsert: false,
    });
    if (error) {
      const detail = error.message?.trim();
      if (/mime|type|bucket|size|limit/i.test(detail || ""))
        throw new Error(
          "The CV storage rejected this file. Please upload a valid PDF or Word CV up to 4 MB.",
        );
      throw new Error(
        detail
          ? `Your CV could not be uploaded: ${detail}`
          : "Your CV could not be uploaded. Please try again.",
      );
    }
  }
  const { error } = await supabase.from("hrwala_job_applications").insert({
    id,
    job_id: job.id,
    candidate_id: user.id,
    kind,
    payload: application,
    cv_path: cvPath || null,
  });
  if (error) {
    if (cvPath) await supabase.storage.from("hrwala-application-cvs").remove([cvPath]);
    throw new Error(
      error.code === "23505"
        ? "You have already applied for this job."
        : "Your application could not be sent. Please check that this job is still open and try again.",
    );
  }
  writeApplications([
    {
      ...application,
      cvPath,
    },
    ...readApplications().filter((a) => a.id !== id),
  ]);
  window.dispatchEvent(new CustomEvent("hrwala-jobs-updated"));
}
// src/job-portal/company-overview.ts
var closing =
  "For business enquiries and further information, please use the company contact details provided on this profile.";
function professionalCompanyOverview(profile, targetWords = 100) {
  const original = (profile.overview || "").trim();
  const plain = original
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const generated = plain.includes(closing);
  if (generated || plain.split(/\s+/).length >= 35) return original;
  const name = profile.companyName?.trim();
  if (!name) return original;
  const location = [profile.city?.trim(), profile.country?.trim()].filter(Boolean).join(", ");
  const intro = `${name}${profile.sector?.trim() ? ` operates in the ${profile.sector.trim().toLowerCase()} sector` : " is a company"}${location ? ` based in ${location}` : ""}.`;
  const redundant =
    plain.toLowerCase().includes(name.toLowerCase()) &&
    /our company|is a company|is our company/i.test(plain);
  const sentences = [intro];
  if (plain && !generated && !redundant) sentences.push(plain.replace(/[.!?]*$/, "."));
  const facts = [
    profile.address?.trim()
      ? `The company's listed address is ${profile.address.trim()}. The location map on this page can help visitors find the address and plan their route.`
      : "",
    profile.website?.trim()
      ? `Further information is available on the company's website, ${profile.website.trim()}. Visitors can open the website directly from the business details section.`
      : "",
    profile.email?.trim()
      ? `For written enquiries, contact the company at ${profile.email.trim()}.`
      : "",
    profile.contact?.trim()
      ? `The company can also be reached by telephone on ${profile.contact.trim()}.`
      : "",
    profile.whatsapp?.trim()
      ? `WhatsApp enquiries can be directed to ${profile.whatsapp.trim()} using the contact link on this page.`
      : "",
  ].filter(Boolean);
  for (const fact of facts)
    if (
      (
        sentences.join(" ") +
        " " +
        fact +
        " For business enquiries and further information, please use the company contact details provided on this profile."
      ).split(/\s+/).length <= targetWords
    )
      sentences.push(fact);
  sentences.push(closing);
  return sentences.join(" ");
}
// src/job-portal/ProfilePhotoPreview.tsx
function ProfilePhotoPreview({ src, name, className = "candidate-profile-photo" }) {
  const source = useRef(null);
  const dialog = useRef(null);
  const enlarged = useRef(null);
  const [open, setOpen] = useState(false);
  const closing = useRef(false);
  const animation = useRef(null);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function sourceTransform() {
    const from = source.current?.getBoundingClientRect();
    const to = enlarged.current?.getBoundingClientRect();
    if (!from || !to) return "none";
    return `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) scale(${from.width / to.width}, ${from.height / to.height})`;
  }
  useEffect(() => {
    if (!open || !dialog.current || !enlarged.current) return;
    closing.current = false;
    dialog.current.showModal();
    animation.current = enlarged.current.animate(
      [
        {
          transform: sourceTransform(),
          borderRadius: "50%",
        },
        {
          transform: "none",
          borderRadius: "18px",
        },
      ],
      {
        duration: reduced() ? 0 : 300,
        easing: "cubic-bezier(.2,.8,.2,1)",
      },
    );
    return () => {
      animation.current?.cancel();
    };
  }, [open]);
  async function close() {
    if (closing.current) return;
    closing.current = true;
    animation.current?.cancel();
    const image = enlarged.current;
    if (image) {
      animation.current = image.animate(
        [
          {
            transform: "none",
            borderRadius: "18px",
          },
          {
            transform: sourceTransform(),
            borderRadius: "50%",
          },
        ],
        {
          duration: reduced() ? 0 : 260,
          easing: "cubic-bezier(.4,0,.2,1)",
          fill: "forwards",
        },
      );
      try {
        await animation.current.finished;
      } catch {}
    }
    dialog.current?.close();
    setOpen(false);
    source.current?.focus({ preventScroll: true });
  }
  return /* @__PURE__ */ jsxs(Fragment, {
    children: [
      /* @__PURE__ */ jsx("img", {
        ref: source,
        className: `${className} candidate-profile-photo-trigger`,
        src,
        alt: `${name} profile`,
        role: "button",
        tabIndex: 0,
        "aria-label": `Enlarge ${name}'s profile photo`,
        "aria-haspopup": "dialog",
        onClick: () => setOpen(true),
        onKeyDown: (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setOpen(true);
          }
        },
      }),
      open &&
        createPortal(
          /* @__PURE__ */ jsxs("dialog", {
            ref: dialog,
            className: "profile-photo-preview",
            "aria-label": `${name}'s profile photo`,
            onCancel: (event) => {
              event.preventDefault();
              event.stopPropagation();
              close();
            },
            onClick: (event) => {
              event.stopPropagation();
              if (event.target === event.currentTarget) close();
            },
            onKeyDown: (event) => event.stopPropagation(),
            children: [
              /* @__PURE__ */ jsx("img", {
                ref: enlarged,
                className: "profile-photo-preview-image",
                src,
                alt: `${name} profile`,
              }),
              /* @__PURE__ */ jsx("button", {
                type: "button",
                className: "profile-photo-preview-close",
                "aria-label": "Close photo",
                onClick: () => void close(),
                autoFocus: true,
                children: "×",
              }),
            ],
          }),
          document.body,
        ),
    ],
  });
}
// src/job-portal/EmployerProfile.tsx
var shown = (value) => value?.trim() || "Not provided";
function websiteHref(raw) {
  const value = raw?.trim() || "";
  if (!value) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:/i.test(value)) return "";
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}
function displayWebsite(raw) {
  return (raw?.trim() || "").replace(/^https?:\/\//i, "");
}
function mapsHref(address, city, country) {
  const parts = [address?.trim(), city?.trim(), country?.trim()].filter(Boolean);
  if (!parts.length) return "";
  const query = parts.join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
function EmployerProfile({ profile, logoUrl, bannerUrl, onEdit, onAdjustBanner }) {
  const overviewRef = useRef(null);
  const mapRef = useRef(null);
  const [overviewWords, setOverviewWords] = useState(100);
  useEffect(() => {
    const measure = () => {
      const width = overviewRef.current?.clientWidth || 400;
      const words = Math.max(55, Math.min(160, Math.floor((width - 38) / 38) * Math.floor(8)));
      setOverviewWords((previous) => (previous === words ? previous : words));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    if (overviewRef.current) observer.observe(overviewRef.current);
    if (mapRef.current) observer.observe(mapRef.current);
    return () => observer.disconnect();
  }, []);
  const name = shown(profile.companyName);
  const hasNtn = Boolean(profile.ntn?.trim());
  const initials =
    profile.companyName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "HR";
  const subtitle =
    [
      profile.sector?.trim(),
      [profile.city?.trim(), profile.country?.trim()].filter(Boolean).join(", "),
    ]
      .filter(Boolean)
      .join("  ·  ") || "Company profile";
  const siteUrl = websiteHref(profile.website);
  const googleMapsUrl = mapsHref(profile.address, profile.city, profile.country);
  const mapsLabel =
    profile.address?.trim() ||
    [profile.city?.trim(), profile.country?.trim()].filter(Boolean).join(", ");
  const phone = formatInternationalPhone(
    profile.contact || "",
    profile.contactCountry || profile.country || "PK",
  );
  const whatsapp = formatInternationalPhone(
    profile.whatsapp || "",
    profile.whatsappCountry || profile.country || "PK",
  );
  const mapQuery = [profile.address, profile.city, profile.country].filter(Boolean).join(", ");
  const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;
  return /* @__PURE__ */ jsxs("section", {
    className: "employer-profile-view",
    "aria-label": "Company Profile",
    "data-node-id": "830:1299",
    children: [
      /* @__PURE__ */ jsxs("div", {
        className: "employer-cover",
        children: [
          bannerUrl
            ? /* @__PURE__ */ jsx("img", {
                className: "employer-cover-image",
                src: bannerUrl,
                alt: `${name} banner`,
              })
            : null,
          onAdjustBanner
            ? /* @__PURE__ */ jsx("button", {
                type: "button",
                className: "employer-adjust-banner-btn",
                onClick: onAdjustBanner,
                children: bannerUrl ? "Adjust Banner" : "Add Banner",
              })
            : null,
        ],
      }),
      /* @__PURE__ */ jsxs("header", {
        className: "employer-identity",
        children: [
          /* @__PURE__ */ jsx("div", {
            className: "employer-logo-circle",
            children: logoUrl
              ? /* @__PURE__ */ jsx(ProfilePhotoPreview, {
                  src: logoUrl,
                  name,
                  className: "employer-profile-logo",
                })
              : /* @__PURE__ */ jsx("span", {
                  className: "employer-logo-initials",
                  "aria-label": "Company logo not provided",
                  children: initials,
                }),
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "employer-identity-text",
            children: [
              /* @__PURE__ */ jsxs("h1", {
                children: [
                  /* @__PURE__ */ jsx("span", { children: name }),
                  hasNtn &&
                    /* @__PURE__ */ jsx("span", {
                      className: "employer-ntn-badge",
                      role: "img",
                      "aria-label": "NTN verified",
                      title: "NTN verified",
                      children: /* @__PURE__ */ jsxs("svg", {
                        viewBox: "0 0 24 24",
                        fill: "none",
                        "aria-hidden": "true",
                        children: [
                          /* @__PURE__ */ jsx("polygon", {
                            points:
                              "12.00,1.60 14.37,3.16 17.20,2.99 18.47,5.53 21.01,6.80 20.84,9.63 22.40,12.00 20.84,14.37 21.01,17.20 18.47,18.47 17.20,21.01 14.37,20.84 12.00,22.40 9.63,20.84 6.80,21.01 5.53,18.47 2.99,17.20 3.16,14.37 1.60,12.00 3.16,9.63 2.99,6.80 5.53,5.53 6.80,2.99 9.63,3.16",
                            fill: "currentColor",
                            stroke: "currentColor",
                            strokeWidth: "1",
                            strokeLinejoin: "round",
                          }),
                          /* @__PURE__ */ jsx("path", {
                            d: "m7.4 12.1 3.05 3.05 6.15-6.3",
                            stroke: "#fff",
                            strokeWidth: "2.3",
                            strokeLinecap: "round",
                            strokeLinejoin: "round",
                          }),
                        ],
                      }),
                    }),
                ],
              }),
              /* @__PURE__ */ jsx("p", { children: subtitle }),
            ],
          }),
          onEdit &&
            /* @__PURE__ */ jsx("button", {
              type: "button",
              className: "employer-edit-btn",
              onClick: onEdit,
              children: "Edit Profile",
            }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className: "employer-identity-divider",
        "aria-hidden": "true",
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "employer-cards-grid",
        children: [
          /* @__PURE__ */ jsxs("article", {
            className: "employer-info-card",
            children: [
              /* @__PURE__ */ jsx("h2", { children: "Business details" }),
              /* @__PURE__ */ jsxs("dl", {
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "employer-info-row",
                    children: [
                      /* @__PURE__ */ jsx("dt", { children: "Sector" }),
                      /* @__PURE__ */ jsx("dd", { children: shown(profile.sector) }),
                    ],
                  }),
                  /* @__PURE__ */ jsxs("div", {
                    className: "employer-info-row",
                    children: [
                      /* @__PURE__ */ jsx("dt", { children: "Website" }),
                      /* @__PURE__ */ jsx("dd", {
                        children: siteUrl
                          ? /* @__PURE__ */ jsx("a", {
                              href: siteUrl,
                              target: "_blank",
                              rel: "noopener noreferrer",
                              children: displayWebsite(profile.website),
                            })
                          : "Not provided",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsxs("div", {
                    className: "employer-info-row",
                    children: [
                      /* @__PURE__ */ jsx("dt", { children: "NTN" }),
                      /* @__PURE__ */ jsx("dd", { children: shown(profile.ntn) }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("article", {
            className: "employer-info-card",
            children: [
              /* @__PURE__ */ jsx("h2", { children: "Contact" }),
              /* @__PURE__ */ jsxs("dl", {
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "employer-info-row is-compact",
                    children: [
                      /* @__PURE__ */ jsx("dt", { children: "Email" }),
                      /* @__PURE__ */ jsx("dd", {
                        children: profile.email
                          ? /* @__PURE__ */ jsx("a", {
                              href: `mailto:${profile.email.trim()}`,
                              children: profile.email,
                            })
                          : "Not provided",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsxs("div", {
                    className: "employer-info-row is-compact",
                    children: [
                      /* @__PURE__ */ jsx("dt", { children: "Contact" }),
                      /* @__PURE__ */ jsxs("dd", {
                        children: [
                          "              ",
                          phone
                            ? /* @__PURE__ */ jsx("a", {
                                href: `tel:${phone.replace(/\s/g, "")}`,
                                children: phone,
                              })
                            : "Not provided",
                        ],
                      }),
                    ],
                  }),
                  whatsapp &&
                    /* @__PURE__ */ jsxs("div", {
                      className: "employer-info-row is-compact",
                      children: [
                        /* @__PURE__ */ jsx("dt", { children: "WhatsApp" }),
                        /* @__PURE__ */ jsx("dd", {
                          children: /* @__PURE__ */ jsx("a", {
                            href: `https://wa.me/${whatsapp.replace(/\D/g, "")}`,
                            target: "_blank",
                            rel: "noopener noreferrer",
                            children: whatsapp,
                          }),
                        }),
                      ],
                    }),
                  /* @__PURE__ */ jsxs("div", {
                    className: "employer-info-row is-compact",
                    children: [
                      /* @__PURE__ */ jsx("dt", { children: "Address" }),
                      /* @__PURE__ */ jsx("dd", { children: shown(profile.address) }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("article", {
            ref: overviewRef,
            className: "employer-info-card employer-about-card",
            children: [
              /* @__PURE__ */ jsx("h2", { children: "About Company" }),
              /* @__PURE__ */ jsx("div", {
                className: "employer-overview-body",
                children: /* @__PURE__ */ jsx(RichResponsibilities, {
                  html: professionalCompanyOverview(profile, overviewWords),
                }),
              }),
            ],
          }),
          googleMapsUrl &&
            /* @__PURE__ */ jsxs("article", {
              ref: mapRef,
              className: "employer-info-card employer-map-card",
              children: [
                /* @__PURE__ */ jsx("h2", { children: "Location" }),
                /* @__PURE__ */ jsx("iframe", {
                  title: `${name} location: ${mapsLabel}`,
                  src: mapEmbed,
                  loading: "lazy",
                  referrerPolicy: "strict-origin-when-cross-origin",
                  allowFullScreen: true,
                }),
                /* @__PURE__ */ jsx("a", {
                  className: "employer-map-directions",
                  href: googleMapsUrl,
                  target: "_blank",
                  rel: "noopener noreferrer",
                  children: "Open in Google Maps",
                }),
              ],
            }),
        ],
      }),
    ],
  });
}
// src/job-portal/live-employers.ts
async function loadAppliedCompanyProfile(jobId, fallback) {
  const { data, error } = await supabase.rpc("hrwala_applied_company_profile", { p_job_id: jobId });
  const rpcData = !error && data ? data : null;
  if (rpcData?.profile?.companyName) {
    let logoUrl = rpcData.logoUrl || "";
    if (!logoUrl) {
      const directory = await listEmployerProfiles().catch(() => []);
      const targetName = rpcData.profile.companyName.trim().toLowerCase();
      logoUrl =
        directory.find(
          (entry) => entry.logoUrl && entry.companyName.trim().toLowerCase() === targetName,
        )?.logoUrl || "";
    }
    return {
      profile: rpcData.profile,
      logoUrl,
      bannerUrl: rpcData.bannerUrl || "",
    };
  }
  const fallbackName = (fallback?.companyName || "").trim();
  if (fallbackName) {
    const directory = await listEmployerProfiles().catch(() => []);
    const targetName = fallbackName.toLowerCase();
    const logoUrl =
      directory.find(
        (entry) => entry.logoUrl && entry.companyName.trim().toLowerCase() === targetName,
      )?.logoUrl || "";
    return {
      profile: {
        companyName: fallbackName,
        contact: "",
        email: "",
        city: (fallback?.city || "").trim(),
        ntn: "",
        sector: (fallback?.sector || "").trim(),
        address: "",
        website: "",
        overview: "",
      },
      logoUrl,
      bannerUrl: "",
    };
  }
  throw new Error(
    "Company profile is unavailable. You can view it after applying for this company's job.",
  );
}
async function listEmployerProfiles() {
  const { data, error } = await supabase
    .from("hrwala_employer_logos")
    .select("id,company_name,logo_data");
  if (error) return [];
  return (data || [])
    .map((row) => ({
      id: row.id,
      companyName: String(row.company_name || ""),
      email: "",
      logoUrl: String(row.logo_data || ""),
    }))
    .filter((profile) => profile.companyName);
}
// src/job-portal/AppliedCompanyProfile.tsx
function AppliedCompanyProfile({ jobId, fallback, onClose, backLabel = "Back to applied jobs" }) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setProfile(null);
    setError("");
    loadAppliedCompanyProfile(jobId, fallback)
      .then((result) => {
        if (active) setProfile(result);
      })
      .catch((reason) => {
        if (active)
          setError(reason instanceof Error ? reason.message : "Unable to load company profile.");
      });
    return () => {
      active = false;
    };
  }, [jobId, fallback?.companyName, fallback?.city, fallback?.sector, attempt]);
  return /* @__PURE__ */ jsxs("section", {
    className: "candidate-company",
    "aria-label": "Company profile",
    children: [
      /* @__PURE__ */ jsx("div", {
        className: "candidate-company-topbar",
        children: /* @__PURE__ */ jsxs("button", {
          type: "button",
          className: "candidate-company-back",
          onClick: onClose,
          autoFocus: true,
          children: [
            /* @__PURE__ */ jsx("span", {
              "aria-hidden": "true",
              children: "←",
            }),
            /* @__PURE__ */ jsx("span", { children: backLabel }),
          ],
        }),
      }),
      error
        ? /* @__PURE__ */ jsxs("div", {
            className: "candidate-company-error",
            role: "alert",
            children: [
              /* @__PURE__ */ jsx("p", { children: error }),
              /* @__PURE__ */ jsx("button", {
                type: "button",
                className: "candidate-company-retry",
                onClick: () => setAttempt((value) => value + 1),
                children: "Try again",
              }),
            ],
          })
        : profile
          ? /* @__PURE__ */ jsx(EmployerProfile, { ...profile })
          : /* @__PURE__ */ jsxs("div", {
              className: "candidate-company-loading",
              role: "status",
              "aria-busy": "true",
              children: [
                /* @__PURE__ */ jsx("span", { className: "candidate-company-skel-cover" }),
                /* @__PURE__ */ jsxs("div", {
                  className: "candidate-company-skel-body",
                  children: [
                    /* @__PURE__ */ jsx("span", { className: "candidate-company-skel-avatar" }),
                    /* @__PURE__ */ jsxs("div", {
                      className: "candidate-company-skel-lines",
                      children: [/* @__PURE__ */ jsx("span", {}), /* @__PURE__ */ jsx("span", {})],
                    }),
                  ],
                }),
                /* @__PURE__ */ jsx("p", { children: "Loading company profile..." }),
              ],
            }),
    ],
  });
}
// src/job-portal/ApplicationCelebration.tsx
function ApplicationCelebration({ onComplete }) {
  const complete = useRef(onComplete);
  complete.current = onComplete;
  const overlay = useRef(null);
  useEffect(() => {
    overlay.current?.focus({ preventScroll: true });
    const timer = window.setTimeout(() => complete.current(), 2800);
    return () => window.clearTimeout(timer);
  }, []);
  return /* @__PURE__ */ jsxs("div", {
    className: "application-celebration",
    ref: overlay,
    tabIndex: -1,
    "aria-label": "Application submitted successfully",
    children: [
      /* @__PURE__ */ jsx("div", {
        className: "application-confetti",
        "aria-hidden": "true",
        children: Array.from({ length: 32 }, (_, index) => {
          const angle = (index * Math.PI * 2) / 32;
          const radius = 120 + (index % 4) * 28;
          return /* @__PURE__ */ jsx(
            "i",
            {
              style: {
                "--x": `${Math.cos(angle) * radius}px`,
                "--y": `${Math.sin(angle) * radius}px`,
                "--rotation": `${index * 47}deg`,
                "--delay": `${(index % 4) * 45}ms`,
                "--color": ["#0144ab", "#f6ac04", "#16a36b", "#76a9ef"][index % 4],
              },
            },
            index,
          );
        }),
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "application-confirmed",
        role: "status",
        "aria-live": "polite",
        children: [
          /* @__PURE__ */ jsxs("svg", {
            viewBox: "0 0 100 100",
            fill: "none",
            "aria-hidden": "true",
            children: [
              /* @__PURE__ */ jsx("circle", {
                className: "application-confirmed-fill",
                cx: "50",
                cy: "50",
                r: "44",
              }),
              /* @__PURE__ */ jsx("circle", {
                className: "application-confirmed-ring",
                cx: "50",
                cy: "50",
                r: "44",
              }),
              /* @__PURE__ */ jsx("path", {
                className: "application-confirmed-tick",
                d: "m29 50 14 14 28-29",
              }),
            ],
          }),
          /* @__PURE__ */ jsx("p", { children: "Applied successfully" }),
        ],
      }),
    ],
  });
}
// src/job-portal/JobPreviewSheet.tsx
var assets$1 = "/assets/job-listings/";
function ApplicationIcon({ cv = false }) {
  return /* @__PURE__ */ jsx("div", {
    className: "job-application-icon-wrap",
    "aria-hidden": "true",
    children: /* @__PURE__ */ jsx("svg", {
      className: "job-application-icon",
      width: "32",
      height: "32",
      viewBox: "0 0 36 36",
      fill: "none",
      children: cv
        ? /* @__PURE__ */ jsxs(Fragment, {
            children: [
              /* @__PURE__ */ jsx("path", {
                d: "M11 6h10l6 6v18a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z",
                fill: "#fff",
                stroke: "#0144ab",
                strokeWidth: "1.9",
                strokeLinejoin: "round",
              }),
              /* @__PURE__ */ jsx("path", {
                d: "M21 6v6h6",
                stroke: "#0144ab",
                strokeWidth: "1.9",
                strokeLinecap: "round",
                strokeLinejoin: "round",
              }),
              /* @__PURE__ */ jsx("path", {
                d: "M13 18h10M13 22.5h10M13 27h6",
                stroke: "#0144ab",
                strokeWidth: "1.8",
                strokeLinecap: "round",
              }),
              /* @__PURE__ */ jsx("path", {
                d: "M7 12v17a4 4 0 0 0 4 4h11",
                stroke: "#f6ac04",
                strokeWidth: "1.9",
                strokeLinecap: "round",
              }),
            ],
          })
        : /* @__PURE__ */ jsxs(Fragment, {
            children: [
              /* @__PURE__ */ jsx("rect", {
                x: "4",
                y: "7",
                width: "28",
                height: "22",
                rx: "4",
                fill: "#fff",
                stroke: "#0144ab",
                strokeWidth: "1.9",
              }),
              /* @__PURE__ */ jsx("circle", {
                cx: "13",
                cy: "15.5",
                r: "3.2",
                stroke: "#0144ab",
                strokeWidth: "1.8",
              }),
              /* @__PURE__ */ jsx("path", {
                d: "M8.5 24.5c.8-4.8 8.2-4.8 9 0",
                stroke: "#0144ab",
                strokeWidth: "1.8",
                strokeLinecap: "round",
              }),
              /* @__PURE__ */ jsx("path", {
                d: "M20.5 14h6.5M20.5 18.5h6.5M20.5 23h4.5",
                stroke: "#0144ab",
                strokeWidth: "1.8",
                strokeLinecap: "round",
              }),
              /* @__PURE__ */ jsx("path", {
                d: "m24.5 25.5 2.2 2.2 4.3-4.7",
                stroke: "#f6ac04",
                strokeWidth: "2.2",
                strokeLinecap: "round",
                strokeLinejoin: "round",
              }),
            ],
          }),
    }),
  });
}
function CheckIcon({ size = 12 }) {
  return /* @__PURE__ */ jsx("svg", {
    width: size,
    height: size,
    viewBox: "0 0 16 16",
    fill: "none",
    "aria-hidden": "true",
    children: /* @__PURE__ */ jsx("path", {
      d: "m3.5 8.5 3 3 6-7",
      stroke: "currentColor",
      strokeWidth: "2.4",
      strokeLinecap: "round",
      strokeLinejoin: "round",
    }),
  });
}
function formatExperienceLabel(experience) {
  const trimmed = experience?.trim() || "";
  if (!trimmed) return "";
  return /experience/i.test(trimmed) ? trimmed : `Experience: ${trimmed}`;
}
function JobCopy({ text }) {
  if (/<(?:p|div|ul|ol|li|strong|b|span|h[1-6])(?:\s|>)/i.test(text))
    return /* @__PURE__ */ jsx(RichResponsibilities, { html: text });
  const blocks = [];
  for (const line of text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)) {
    const bullet = /^(?:[-*\u2022\u25cf]\s+|\d+[.)]\s+)/.test(line);
    const value = bullet ? line.replace(/^(?:[-*\u2022\u25cf]\s+|\d+[.)]\s+)/, "") : line;
    const previous = blocks.at(-1);
    if (bullet && previous?.bullet) previous.lines.push(value);
    else
      blocks.push({
        bullet,
        lines: [value],
      });
  }
  return /* @__PURE__ */ jsx(Fragment, {
    children: blocks.map((block, index) =>
      block.bullet
        ? /* @__PURE__ */ jsx(
            "ul",
            {
              children: block.lines.map((line, i) =>
                /* @__PURE__ */ jsx("li", { children: line }, i),
              ),
            },
            index,
          )
        : /* @__PURE__ */ jsx("p", { children: block.lines[0] }, index),
    ),
  });
}
function JobPreviewSheet({ job, onClose }) {
  const record = job.record;
  const [companyOpen, setCompanyOpen] = useState(false);
  const [closing, setClosing] = useState(false),
    [applyOpen, setApplyOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [success, setSuccess] = useState(false),
    [remainingVacancies, setRemainingVacancies] = useState(() =>
      Math.max(0, Number(record?.vacancies || 1) || 1),
    );
  const [cvs, setCvs] = useState([]),
    [cv, setCv] = useState(),
    [saved, setSaved] = useState(false),
    [isEmployer, setIsEmployer] = useState(() => readLocalSignedInRole() === "employer");
  const [attachCv, setAttachCv] = useState(false);
  const [cvLoading, setCvLoading] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [shareAppsOpen, setShareAppsOpen] = useState(false);
  const content = useRef(null);
  const shareWrap = useRef(null);
  const copyTimer = useRef(void 0);
  const sheet = useRef(null),
    apply = useRef(null),
    closeTimer = useRef(void 0);
  function close() {
    if (busy) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, 230);
  }
  function getJobShareUrl() {
    return new URL(`/jobs?job=${encodeURIComponent(job.id)}`, window.location.origin).toString();
  }
  async function copyJobLink() {
    const url = getJobShareUrl();
    setShareAppsOpen(false);
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
      else {
        const temporary = document.createElement("textarea");
        temporary.value = url;
        temporary.style.position = "fixed";
        temporary.style.opacity = "0";
        document.body.appendChild(temporary);
        temporary.select();
        const copied = document.execCommand("copy");
        temporary.remove();
        if (!copied) throw new Error("Copy unavailable");
      }
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      setShareMessage("Link copied");
      copyTimer.current = window.setTimeout(() => setShareMessage(""), 2400);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      setShareMessage("Could not copy link");
      copyTimer.current = window.setTimeout(() => setShareMessage(""), 2400);
    }
  }
  async function openShareApps() {
    const url = getJobShareUrl();
    const shareTitle = job.company ? `${job.title} — ${job.company}` : job.title;
    const shareText = `Job opening on HRwala: ${job.title}${job.company ? ` at ${job.company}` : ""}`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function")
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url,
        });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    setShareAppsOpen((current) => !current);
  }
  useEffect(() => {
    const previous = document.activeElement;
    const root = document.getElementById("root");
    const wasInert = root?.inert;
    if (root) root.inert = true;
    const viewport = document.documentElement;
    const overflow = viewport.style.overflow;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    viewport.style.overflow = "hidden";
    sheet.current?.querySelector("button")?.focus({ preventScroll: true });
    const key = (e) => {
      if (success && e.key === "Tab") {
        e.preventDefault();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        if (!busy) {
          if (success) close();
          else if (companyOpen) setCompanyOpen(false);
          else if (applyOpen) setApplyOpen(false);
          else close();
        }
      }
      if (e.key === "Tab") {
        const container = applyOpen ? apply.current : sheet.current;
        const items = Array.from(
          container?.querySelectorAll(
            "button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled)",
          ) || [],
        ).filter((x) => x.getClientRects().length);
        const first = items[0],
          last = items.at(-1);
        if (!first) return;
        if (
          e.shiftKey &&
          (document.activeElement === first || !container?.contains(document.activeElement))
        ) {
          e.preventDefault();
          last?.focus();
        } else if (
          !e.shiftKey &&
          (document.activeElement === last || !container?.contains(document.activeElement))
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      viewport.style.overflow = overflow;
      window.scrollTo({
        left: scrollX,
        top: scrollY,
        behavior: "instant",
      });
      if (root) root.inert = !!wasInert;
      previous?.focus({ preventScroll: true });
    };
  }, [applyOpen, busy, companyOpen, success]);
  useEffect(
    () => () => {
      window.clearTimeout(closeTimer.current);
      window.clearTimeout(copyTimer.current);
    },
    [],
  );
  useEffect(() => {
    if (!shareAppsOpen) return;
    const onPointerDown = (e) => {
      if (e.target instanceof Node && !shareWrap.current?.contains(e.target))
        setShareAppsOpen(false);
    };
    const onEscape = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        e.preventDefault();
        setShareAppsOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onEscape, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onEscape, true);
    };
  }, [shareAppsOpen]);
  useEffect(() => {
    if (applyOpen) apply.current?.querySelector("button")?.focus();
  }, [applyOpen]);
  useEffect(() => {
    recordInterest(job.title);
  }, [job.id]);
  async function beginApply() {
    setMessage("");
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const user = session?.user;
    if ((user && resolveUserRole(user) === "employer") || readLocalSignedInRole() === "employer") {
      setIsEmployer(true);
      setMessage("Employer accounts cannot apply for jobs. Please switch to a candidate account.");
      return;
    }
    if (!user) {
      sessionStorage.setItem("hrwala-return-job", job.id);
      sessionStorage.setItem("hrwala-return-url", `/jobs?job=${encodeURIComponent(job.id)}`);
      window.location.assign("/login?intent=find");
      return;
    }
    setCvs([]);
    setCv(void 0);
    setAttachCv(false);
    setApplyOpen(true);
    setCvLoading(true);
    try {
      const files = await readCandidateCvChoices(user.email || "");
      setCvs(files);
      setCv(files[0]);
    } catch {
    } finally {
      setCvLoading(false);
    }
  }
  async function send(kind) {
    if (!record || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const attachment = kind === "cv" && cv ? await resolveCandidateCv(cv) : void 0;
      await submitJobApplication(record, kind, attachment);
      setRemainingVacancies((current) => Math.max(0, current - 1));
      setSuccess(true);
      setMessage("Application sent successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to send your application.");
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Please log in to save this job.");
      return;
    }
    const key = `hrwala-saved-jobs:${user.id}`;
    let jobs = [];
    try {
      jobs = JSON.parse(localStorage.getItem(key) || "[]");
    } catch {}
    const next = jobs.some((j) => j.id === job.id)
      ? jobs.filter((j) => j.id !== job.id)
      : [job, ...jobs];
    localStorage.setItem(key, JSON.stringify(next));
    setSaved(next.some((j) => j.id === job.id));
    window.dispatchEvent(new CustomEvent("hrwala-saved-jobs-updated"));
  }
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        if (resolveUserRole(user) === "employer") setIsEmployer(true);
        try {
          setSaved(
            JSON.parse(localStorage.getItem(`hrwala-saved-jobs:${user.id}`) || "[]").some(
              (j) => j.id === job.id,
            ),
          );
        } catch {}
      }
    });
  }, [job.id]);
  return createPortal(
    /* @__PURE__ */ jsxs("div", {
      className: `job-sheet-backdrop${closing ? " is-closing" : ""}`,
      onClick: (e) => {
        if (e.target === e.currentTarget) close();
      },
      children: [
        /* @__PURE__ */ jsx("div", {
          ref: sheet,
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": companyOpen ? void 0 : "job-preview-title",
          "aria-label": companyOpen ? "Company profile" : void 0,
          className: "job-preview-sheet",
          children: /* @__PURE__ */ jsx("div", {
            ref: content,
            className: "job-preview-content",
            "aria-hidden": applyOpen || void 0,
            inert: applyOpen || void 0,
            children: companyOpen
              ? /* @__PURE__ */ jsx(AppliedCompanyProfile, {
                  jobId: job.id,
                  onClose: () => setCompanyOpen(false),
                  backLabel: "Back to job",
                })
              : /* @__PURE__ */ jsxs(Fragment, {
                  children: [
                    /* @__PURE__ */ jsxs("button", {
                      type: "button",
                      className: "job-back",
                      onClick: close,
                      children: [
                        /* @__PURE__ */ jsx("img", {
                          src: `${assets$1}back.svg`,
                          alt: "",
                        }),
                        "Back to jobs",
                      ],
                    }),
                    /* @__PURE__ */ jsxs("section", {
                      className: "job-summary",
                      children: [
                        /* @__PURE__ */ jsxs("div", {
                          children: [
                            /* @__PURE__ */ jsx("div", {
                              className: "job-preview-title-row",
                              children: /* @__PURE__ */ jsx("h1", {
                                id: "job-preview-title",
                                children: job.title,
                              }),
                            }),
                            (job.company || job.city) &&
                              /* @__PURE__ */ jsxs("p", {
                                className: "job-summary-identity",
                                children: [
                                  job.company &&
                                    /* @__PURE__ */ jsx("span", {
                                      className: "job-summary-company",
                                      children: job.company,
                                    }),
                                  job.company &&
                                    job.city &&
                                    /* @__PURE__ */ jsx("span", {
                                      className: "job-summary-separator",
                                      "aria-hidden": "true",
                                      children: "·",
                                    }),
                                  job.city && /* @__PURE__ */ jsx("span", { children: job.city }),
                                ],
                              }),
                            /* @__PURE__ */ jsxs("div", {
                              className: "job-share-row",
                              ref: shareWrap,
                              onBlur: (e) => {
                                if (!e.currentTarget.contains(e.relatedTarget))
                                  setShareAppsOpen(false);
                              },
                              children: [
                                /* @__PURE__ */ jsx("button", {
                                  type: "button",
                                  className: `job-copy-link-btn${shareMessage === "Link copied" ? " is-copied" : ""}`,
                                  onClick: () => void copyJobLink(),
                                  children:
                                    shareMessage === "Link copied" ? "Link copied" : "Copy Link",
                                }),
                                /* @__PURE__ */ jsx("button", {
                                  type: "button",
                                  className: "job-share-icon-btn",
                                  onClick: () => void openShareApps(),
                                  "aria-label": `Share ${job.title}`,
                                  title: "Share this job",
                                  "aria-expanded": shareAppsOpen || void 0,
                                  children: /* @__PURE__ */ jsxs("svg", {
                                    viewBox: "0 0 24 24",
                                    "aria-hidden": "true",
                                    children: [
                                      /* @__PURE__ */ jsx("circle", {
                                        cx: "18",
                                        cy: "5",
                                        r: "3",
                                      }),
                                      /* @__PURE__ */ jsx("circle", {
                                        cx: "6",
                                        cy: "12",
                                        r: "3",
                                      }),
                                      /* @__PURE__ */ jsx("circle", {
                                        cx: "18",
                                        cy: "19",
                                        r: "3",
                                      }),
                                      /* @__PURE__ */ jsx("path", {
                                        d: "m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2",
                                      }),
                                    ],
                                  }),
                                }),
                                shareAppsOpen &&
                                  (() => {
                                    const shareUrl =
                                      typeof window !== "undefined" ? getJobShareUrl() : "";
                                    const shareText = `Job opening on HRwala: ${job.title}${job.company ? ` at ${job.company}` : ""}`;
                                    const encUrl = encodeURIComponent(shareUrl);
                                    const encText = encodeURIComponent(`${shareText} ${shareUrl}`);
                                    return /* @__PURE__ */ jsxs("div", {
                                      className: "job-share-apps-menu",
                                      role: "menu",
                                      "aria-label": "Share job via",
                                      children: [
                                        /* @__PURE__ */ jsx("a", {
                                          role: "menuitem",
                                          href: `https://wa.me/?text=${encText}`,
                                          target: "_blank",
                                          rel: "noopener noreferrer",
                                          onClick: () => setShareAppsOpen(false),
                                          children: "WhatsApp",
                                        }),
                                        /* @__PURE__ */ jsx("a", {
                                          role: "menuitem",
                                          href: `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`,
                                          target: "_blank",
                                          rel: "noopener noreferrer",
                                          onClick: () => setShareAppsOpen(false),
                                          children: "LinkedIn",
                                        }),
                                        /* @__PURE__ */ jsx("a", {
                                          role: "menuitem",
                                          href: `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`,
                                          target: "_blank",
                                          rel: "noopener noreferrer",
                                          onClick: () => setShareAppsOpen(false),
                                          children: "Facebook",
                                        }),
                                        /* @__PURE__ */ jsx("a", {
                                          role: "menuitem",
                                          href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encUrl}`,
                                          target: "_blank",
                                          rel: "noopener noreferrer",
                                          onClick: () => setShareAppsOpen(false),
                                          children: "X (Twitter)",
                                        }),
                                        /* @__PURE__ */ jsx("a", {
                                          role: "menuitem",
                                          href: `mailto:?subject=${encodeURIComponent(job.title)}&body=${encText}`,
                                          onClick: () => setShareAppsOpen(false),
                                          children: "Email",
                                        }),
                                      ],
                                    });
                                  })(),
                              ],
                            }),
                          ],
                        }),
                        /* @__PURE__ */ jsxs("div", {
                          className: "job-summary-action",
                          children: [
                            /* @__PURE__ */ jsx("strong", {
                              children: salaryLabel(record?.salaryRange) || "Salary not disclosed",
                            }),
                            /* @__PURE__ */ jsx("p", {
                              children: record?.timeline
                                ? `Apply by ${formatJobDeadline(record.timeline)}`
                                : "Applications open",
                            }),
                            /* @__PURE__ */ jsxs("div", {
                              children: [
                                /* @__PURE__ */ jsx("button", {
                                  type: "button",
                                  className: "jobs-primary",
                                  onClick: () => void beginApply(),
                                  disabled: !record || isEmployer || record.status === "Closed",
                                  title: isEmployer
                                    ? "Employer accounts cannot apply for jobs"
                                    : void 0,
                                  children:
                                    record?.status === "Closed"
                                      ? "Applications closed"
                                      : "Apply now",
                                }),
                                /* @__PURE__ */ jsxs("button", {
                                  type: "button",
                                  className: "jobs-save",
                                  onClick: () => void save(),
                                  "aria-pressed": saved,
                                  children: [
                                    /* @__PURE__ */ jsx("img", {
                                      src: `${assets$1}save.svg`,
                                      alt: "",
                                    }),
                                    saved ? "Saved" : "Save job",
                                  ],
                                }),
                              ],
                            }),
                          ],
                        }),
                      ],
                    }),
                    /* @__PURE__ */ jsxs("div", {
                      className: "job-preview-columns",
                      children: [
                        /* @__PURE__ */ jsxs("div", {
                          className: "job-role-copy",
                          children: [
                            /* @__PURE__ */ jsxs("section", {
                              children: [
                                /* @__PURE__ */ jsx("h2", { children: "About the role" }),
                                /* @__PURE__ */ jsx(JobCopy, {
                                  text:
                                    job.description ||
                                    record?.roleSpecs ||
                                    "No description provided.",
                                }),
                              ],
                            }),
                            job.description?.trim() &&
                              record?.roleSpecs?.trim() &&
                              record.roleSpecs.replace(/\s+/g, " ").trim() !==
                                job.description.replace(/\s+/g, " ").trim() &&
                              /* @__PURE__ */ jsxs("section", {
                                children: [
                                  /* @__PURE__ */ jsx("h2", { children: "What you’ll do" }),
                                  /* @__PURE__ */ jsx(JobCopy, { text: record.roleSpecs }),
                                ],
                              }),
                            /* @__PURE__ */ jsxs("section", {
                              children: [
                                /* @__PURE__ */ jsx("h2", { children: "What you’ll need" }),
                                /* @__PURE__ */ jsx("ul", {
                                  children: [
                                    formatExperienceLabel(job.experience),
                                    record?.education,
                                    record?.certification,
                                    record?.skills,
                                    record?.technicalSkills,
                                    record?.licenseRegistration,
                                  ]
                                    .filter(Boolean)
                                    .map((v, i) => /* @__PURE__ */ jsx("li", { children: v }, i)),
                                }),
                              ],
                            }),
                            record?.benefits &&
                              /* @__PURE__ */ jsxs("section", {
                                children: [
                                  /* @__PURE__ */ jsx("h2", { children: "Benefits" }),
                                  /* @__PURE__ */ jsx(JobCopy, { text: record.benefits }),
                                ],
                              }),
                          ],
                        }),
                        /* @__PURE__ */ jsxs("aside", {
                          className: "job-details",
                          children: [
                            /* @__PURE__ */ jsxs("div", {
                              className: "job-details-heading",
                              children: [
                                /* @__PURE__ */ jsx("h2", { children: "Job details" }),
                                /* @__PURE__ */ jsxs("span", {
                                  children: [
                                    remainingVacancies,
                                    " open ",
                                    remainingVacancies === 1 ? "position" : "positions",
                                  ],
                                }),
                              ],
                            }),
                            /* @__PURE__ */ jsx("dl", {
                              children: [
                                ...[
                                  ["Company", job.company],
                                  ["Location", job.city],
                                  ["Job type", jobTypeLabel(job.type)],
                                  [
                                    "Work mode",
                                    record?.workMode ||
                                      (job.remote ? "Remote" : jobWorkMode(job.type, job.city)),
                                  ],
                                  [
                                    "Experience",
                                    job.experience?.replace(/^experience\s*:\s*/i, ""),
                                  ],
                                ].filter(([, value]) => Boolean(value)),
                                ["Department", job.role],
                                ["Industry", job.sector],
                                ["Job level", record?.jobLevel],
                                ["Age range", record?.ageRange || "Open to all ages"],
                                ["Reports to", record?.reportingTo || "Not specified"],
                                ...(record?.maritalStatus
                                  ? [["Marital Status", record.maritalStatus]]
                                  : []),
                                ...(record?.customFields || [])
                                  .filter((field) => field.name && field.value)
                                  .map((field) => [field.name, field.value]),
                              ].map(([label, value]) =>
                                /* @__PURE__ */ jsxs(
                                  "div",
                                  {
                                    className: label === "Reports to" ? "job-detail-wide" : void 0,
                                    children: [
                                      /* @__PURE__ */ jsx("dt", { children: label }),
                                      /* @__PURE__ */ jsx("dd", {
                                        children: value || "Not specified",
                                      }),
                                    ],
                                  },
                                  label,
                                ),
                              ),
                            }),
                          ],
                        }),
                      ],
                    }),
                    message &&
                      !applyOpen &&
                      /* @__PURE__ */ jsx("p", {
                        role: "status",
                        children: message,
                      }),
                  ],
                }),
          }),
        }),
        applyOpen &&
          !success &&
          /* @__PURE__ */ jsx("div", {
            className: "job-apply-backdrop",
            children: /* @__PURE__ */ jsxs("div", {
              ref: apply,
              className: "job-apply-dialog",
              role: "dialog",
              "aria-modal": "true",
              "aria-labelledby": "apply-title",
              children: [
                /* @__PURE__ */ jsxs("div", {
                  className: "job-apply-header",
                  children: [
                    /* @__PURE__ */ jsxs("div", {
                      className: "job-apply-heading",
                      children: [
                        /* @__PURE__ */ jsx("h2", {
                          id: "apply-title",
                          children: "Apply for this job",
                        }),
                        /* @__PURE__ */ jsxs("p", {
                          className: "job-apply-subtitle",
                          children: [
                            /* @__PURE__ */ jsx("span", {
                              className: "job-apply-role",
                              children: job.title,
                            }),
                            /* @__PURE__ */ jsx("span", {
                              className: "job-apply-dot",
                              "aria-hidden": "true",
                              children: "·",
                            }),
                            /* @__PURE__ */ jsx("span", {
                              className: "job-apply-company",
                              children: job.company,
                            }),
                            job.city
                              ? /* @__PURE__ */ jsxs(Fragment, {
                                  children: [
                                    /* @__PURE__ */ jsx("span", {
                                      className: "job-apply-dot",
                                      "aria-hidden": "true",
                                      children: "·",
                                    }),
                                    /* @__PURE__ */ jsx("span", { children: job.city }),
                                  ],
                                })
                              : null,
                          ],
                        }),
                      ],
                    }),
                    /* @__PURE__ */ jsx("button", {
                      type: "button",
                      className: "job-apply-close",
                      onClick: () => setApplyOpen(false),
                      disabled: busy,
                      "aria-label": "Close application options",
                      children: /* @__PURE__ */ jsx("svg", {
                        width: "16",
                        height: "16",
                        viewBox: "0 0 16 16",
                        fill: "none",
                        "aria-hidden": "true",
                        children: /* @__PURE__ */ jsx("path", {
                          d: "M4 4l8 8M12 4l-8 8",
                          stroke: "currentColor",
                          strokeWidth: "1.9",
                          strokeLinecap: "round",
                        }),
                      }),
                    }),
                  ],
                }),
                /* @__PURE__ */ jsxs(Fragment, {
                  children: [
                    /* @__PURE__ */ jsxs("div", {
                      className: "job-application-options",
                      children: [
                        /* @__PURE__ */ jsxs("div", {
                          className: "job-send-profile",
                          children: [
                            /* @__PURE__ */ jsx("span", {
                              className: "job-choice-check",
                              "aria-label": "Profile always included",
                              children: /* @__PURE__ */ jsx(CheckIcon, {}),
                            }),
                            /* @__PURE__ */ jsx(ApplicationIcon, {}),
                            /* @__PURE__ */ jsx("strong", { children: "Apply with my profile" }),
                            /* @__PURE__ */ jsx("small", {
                              children:
                                "Your complete HRWala profile is included with every application.",
                            }),
                            /* @__PURE__ */ jsxs("div", {
                              className: "job-profile-included-pill",
                              children: [
                                /* @__PURE__ */ jsx(CheckIcon, { size: 13 }),
                                /* @__PURE__ */ jsx("span", { children: "Always included" }),
                              ],
                            }),
                          ],
                        }),
                        /* @__PURE__ */ jsxs("div", {
                          className: `job-send-cv${attachCv ? " is-selected" : ""}`,
                          role: "checkbox",
                          "aria-checked": attachCv,
                          "aria-label": "Attach a CV",
                          "aria-disabled": busy,
                          tabIndex: busy ? -1 : 0,
                          onClick: (event) => {
                            if (!busy && !event.target.closest("select,label,input"))
                              setAttachCv((value) => !value);
                          },
                          onKeyDown: (event) => {
                            if (
                              !busy &&
                              event.target === event.currentTarget &&
                              ["Enter", " "].includes(event.key)
                            ) {
                              event.preventDefault();
                              setAttachCv((value) => !value);
                            }
                          },
                          children: [
                            /* @__PURE__ */ jsx("span", {
                              className: "job-choice-check",
                              "aria-hidden": "true",
                              children: attachCv ? /* @__PURE__ */ jsx(CheckIcon, {}) : null,
                            }),
                            /* @__PURE__ */ jsx(ApplicationIcon, { cv: true }),
                            /* @__PURE__ */ jsx("strong", { children: "Attach a CV" }),
                            /* @__PURE__ */ jsx("p", {
                              children: "Send your CV along with your profile.",
                            }),
                            /* @__PURE__ */ jsxs("div", {
                              className: "job-cv-select-wrap",
                              children: [
                                /* @__PURE__ */ jsxs("svg", {
                                  className: "job-cv-select-icon",
                                  width: "15",
                                  height: "15",
                                  viewBox: "0 0 16 16",
                                  fill: "none",
                                  "aria-hidden": "true",
                                  children: [
                                    /* @__PURE__ */ jsx("path", {
                                      d: "M4.5 2h4.8l3.2 3.2V13.5a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z",
                                      stroke: "currentColor",
                                      strokeWidth: "1.4",
                                      strokeLinejoin: "round",
                                    }),
                                    /* @__PURE__ */ jsx("path", {
                                      d: "M9.2 2v3.3h3.3",
                                      stroke: "currentColor",
                                      strokeWidth: "1.4",
                                      strokeLinecap: "round",
                                      strokeLinejoin: "round",
                                    }),
                                  ],
                                }),
                                /* @__PURE__ */ jsxs("select", {
                                  "aria-label": "Choose saved CV",
                                  disabled: busy || cvLoading,
                                  value: cvs.indexOf(cv),
                                  onClick: () => {
                                    if (!busy) setAttachCv(true);
                                  },
                                  onChange: (e) => {
                                    setCv(cvs[Number(e.target.value)]);
                                    setAttachCv(true);
                                  },
                                  children: [
                                    !cvs.length &&
                                      /* @__PURE__ */ jsx("option", {
                                        value: -1,
                                        children: cvLoading
                                          ? "Loading saved CVs..."
                                          : "No saved CVs",
                                      }),
                                    [...cvs.entries()]
                                      .sort(([, a], [, b]) => compareOptionLabels(a.name, b.name))
                                      .map(([i, file]) =>
                                        /* @__PURE__ */ jsx(
                                          "option",
                                          {
                                            value: i,
                                            children: file.name,
                                          },
                                          i,
                                        ),
                                      ),
                                    cvs.length === 1 &&
                                      /* @__PURE__ */ jsx("option", {
                                        disabled: true,
                                        children: "No more saved CVs",
                                      }),
                                  ],
                                }),
                                /* @__PURE__ */ jsx("svg", {
                                  className: "job-cv-select-chevron",
                                  width: "14",
                                  height: "14",
                                  viewBox: "0 0 16 16",
                                  fill: "none",
                                  "aria-hidden": "true",
                                  children: /* @__PURE__ */ jsx("path", {
                                    d: "m4.5 6.2 3.5 3.6 3.5-3.6",
                                    stroke: "currentColor",
                                    strokeWidth: "1.6",
                                    strokeLinecap: "round",
                                    strokeLinejoin: "round",
                                  }),
                                }),
                              ],
                            }),
                            /* @__PURE__ */ jsxs("label", {
                              className: "job-cv-upload",
                              children: [
                                /* @__PURE__ */ jsxs("svg", {
                                  width: "14",
                                  height: "14",
                                  viewBox: "0 0 16 16",
                                  fill: "none",
                                  "aria-hidden": "true",
                                  children: [
                                    /* @__PURE__ */ jsx("path", {
                                      d: "M8 10.5V3m0 0L5.2 5.8M8 3l2.8 2.8",
                                      stroke: "currentColor",
                                      strokeWidth: "1.6",
                                      strokeLinecap: "round",
                                      strokeLinejoin: "round",
                                    }),
                                    /* @__PURE__ */ jsx("path", {
                                      d: "M3 10.8v1.5A1.2 1.2 0 0 0 4.2 13.5h7.6a1.2 1.2 0 0 0 1.2-1.2v-1.5",
                                      stroke: "currentColor",
                                      strokeWidth: "1.5",
                                      strokeLinecap: "round",
                                    }),
                                  ],
                                }),
                                /* @__PURE__ */ jsx("span", {
                                  className: "job-cv-upload-text",
                                  children: "Upload a CV",
                                }),
                                /* @__PURE__ */ jsx("span", {
                                  className: "job-cv-upload-meta",
                                  children: "PDF · Max 4 MB",
                                }),
                                /* @__PURE__ */ jsx("input", {
                                  type: "file",
                                  accept:
                                    ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                                  disabled: busy || cvLoading,
                                  onChange: (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      const choice = {
                                        name: file.name,
                                        file,
                                      };
                                      setCvs((files) => [...files, choice]);
                                      setCv(choice);
                                      setAttachCv(true);
                                    }
                                  },
                                }),
                              ],
                            }),
                          ],
                        }),
                      ],
                    }),
                    message &&
                      /* @__PURE__ */ jsx("p", {
                        className: "job-apply-alert",
                        role: "alert",
                        children: message,
                      }),
                    /* @__PURE__ */ jsxs("div", {
                      className: "job-apply-footer",
                      children: [
                        /* @__PURE__ */ jsx("button", {
                          type: "button",
                          className: "job-apply-secondary",
                          disabled: busy,
                          onClick: () => setApplyOpen(false),
                          children: "Cancel",
                        }),
                        /* @__PURE__ */ jsx("button", {
                          type: "button",
                          className: "jobs-primary job-application-confirm",
                          disabled: busy || (attachCv && !cv),
                          onClick: () => void send(attachCv ? "cv" : "profile"),
                          children: busy ? "Applying..." : "Confirm",
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          }),
        success && /* @__PURE__ */ jsx(ApplicationCelebration, { onComplete: close }),
      ],
    }),
    document.body,
  );
}
// src/job-portal/JobDetailPage.tsx
function JobDetailPage({ path, initialJob = readPrerenderJob() }) {
  const [job, setJob] = useState(initialJob),
    [loading, setLoading] = useState(!initialJob),
    [error, setError] = useState(false),
    [apply, setApply] = useState(
      () => typeof window !== "undefined" && window.location.hash === "#apply",
    );
  async function beginApply() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      sessionStorage.setItem("hrwala-return-job", job?.id || jobIdFromPath(path));
      sessionStorage.setItem("hrwala-return-url", `${job ? jobPath(job) : path}#apply`);
      window.location.assign("/login?intent=find");
      return;
    }
    setApply(true);
  }
  useEffect(() => {
    let active = true;
    supabase
      .from("hrwala_jobs")
      .select("*")
      .eq("id", jobIdFromPath(path))
      .eq("status", "Open")
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        setLoading(false);
        setError(Boolean(error));
        if (data && (!data.payload.timeline || data.payload.timeline >= localToday()))
          setJob({
            ...data.payload,
            id: data.id,
            postedAt: data.created_at,
            status: data.status,
          });
        else if (!error) setJob(null);
      });
    return () => {
      active = false;
    };
  }, [path]);
  useEffect(() => {
    if (!job) return;
    document.title = `${cleanJobTitle(job.jobTitle)} at ${job.companyName} | HRwala`;
    const description = `${cleanJobTitle(job.jobTitle)} at ${job.companyName}, ${job.location}. ${job.jobType}. ${job.salaryRange || "View requirements and apply on HRwala."}`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    for (const property of ["og:title", "twitter:title"])
      document
        .querySelector(`meta[property="${property}"],meta[name="${property}"]`)
        ?.setAttribute("content", document.title);
    for (const property of ["og:description", "twitter:description"])
      document
        .querySelector(`meta[property="${property}"],meta[name="${property}"]`)
        ?.setAttribute("content", description);
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", `https://www.hrwala.net${jobPath(job)}`);
    document.querySelector('meta[name="robots"]')?.setAttribute("content", "index, follow");
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(jobSchema(job));
    document.head.appendChild(script);
    return () => script.remove();
  }, [job]);
  return /* @__PURE__ */ jsxs("div", {
    className: "job-portal-page",
    children: [
      /* @__PURE__ */ jsx(PublicPageHeader, {}),
      /* @__PURE__ */ jsxs("main", {
        className: "public-content-page",
        children: [
          /* @__PURE__ */ jsx("a", {
            href: "/jobs",
            children: "All jobs",
          }),
          loading
            ? /* @__PURE__ */ jsx("p", {
                role: "status",
                children: "Loading job...",
              })
            : error
              ? /* @__PURE__ */ jsx("p", {
                  role: "alert",
                  children: "Unable to load this job. Please try again.",
                })
              : !job
                ? /* @__PURE__ */ jsxs("article", {
                    children: [
                      /* @__PURE__ */ jsx("h1", { children: "Job unavailable" }),
                      /* @__PURE__ */ jsx("p", {
                        children: "This job is closed, expired or no longer available.",
                      }),
                    ],
                  })
                : /* @__PURE__ */ jsxs("article", {
                    children: [
                      /* @__PURE__ */ jsx("h1", { children: cleanJobTitle(job.jobTitle) }),
                      /* @__PURE__ */ jsxs("p", {
                        children: [
                          job.companyName,
                          " | ",
                          [job.country, job.location].filter(Boolean).join(" · "),
                          " | ",
                          jobTypeLabel(job.jobType),
                        ],
                      }),
                      /* @__PURE__ */ jsx("p", {
                        children: job.salaryRange || "Salary not disclosed",
                      }),
                      /* @__PURE__ */ jsxs("p", {
                        children: [
                          "Posted: ",
                          new Date(job.postedAt).toLocaleDateString("en-GB"),
                          job.timeline && ` | Apply by: ${job.timeline}`,
                        ],
                      }),
                      /* @__PURE__ */ jsx("button", {
                        className: "job-detail-apply",
                        onClick: () => void beginApply(),
                        children: "Apply for this job",
                      }),
                      [
                        ["Role specifications", job.roleSpecs],
                        ["Experience", job.experienceYears],
                        ["Education", job.education],
                        ["Skills", job.skills],
                        ["Expertise", job.technicalSkills],
                        ["Marital Status", job.maritalStatus || ""],
                        ["Benefits", job.benefits],
                        ["Certification", job.certification],
                        ["Job level", job.jobLevel],
                      ]
                        .filter(([, value]) => value)
                        .map(([title, value]) =>
                          /* @__PURE__ */ jsxs(
                            "section",
                            {
                              children: [
                                /* @__PURE__ */ jsx("h2", { children: title }),
                                title === "Role specifications"
                                  ? /* @__PURE__ */ jsx(RichResponsibilities, { html: value })
                                  : /* @__PURE__ */ jsx("p", {
                                      style: { whiteSpace: "pre-wrap" },
                                      children: value,
                                    }),
                              ],
                            },
                            title,
                          ),
                        ),
                    ],
                  }),
        ],
      }),
      apply &&
        job &&
        /* @__PURE__ */ jsx(JobPreviewSheet, {
          job: jobFromRecord(job),
          onClose: () => setApply(false),
        }),
    ],
  });
}
// src/job-portal/public-content.ts
var publicPages = [
  {
    path: "/about",
    title: "About HRwala",
    description:
      "HRwala connects candidates and employers in Pakistan with recruitment tools and HR services.",
    sections: [
      {
        heading: "People, careers and workplaces",
        text: "HRwala.net brings job search, employer hiring tools and HR services together. Candidates can build a profile, upload a CV and apply for opportunities. Employers can post jobs, review applications and communicate with applicants.",
      },
      {
        heading: "Explore our services",
        text: "Visit Discover for HR software, recruitment support, certifications and our team. For questions about an opportunity, contact the employer through your application conversation.",
      },
    ],
  },
  {
    path: "/contact",
    title: "Contact HRwala",
    description: "Contact the HRwala team for account help, recruitment and HR service enquiries.",
    sections: [
      {
        heading: "Talk to our team",
        text: "Visit 9B-Commerical, Bahria Town, Lahore. Email hello@hrwala.net or contact +92 305 5243737 for account support, employer enquiries and HR services. Include the job title or a description of the problem. Never send passwords or verification codes.",
      },
      {
        heading: "Job and account concerns",
        text: "If a vacancy appears misleading or a message asks for payment or sensitive information, report the job and employer name to hello@hrwala.net. Avoid sending identity documents until you have checked who is requesting them.",
      },
    ],
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy",
    description: "How HRwala uses account, profile, CV and application information.",
    sections: [
      {
        heading: "Information you provide",
        text: "HRwala processes the email address and account details you enter, profile information, photos, uploaded CVs, employer profiles, job posts, applications and messages. Provide only information needed for your job search or hiring activity.",
      },
      {
        heading: "How information is used and shared",
        text: "Information supports account access, email verification, profiles, job publishing, applications and conversations. When you send your profile or CV to an employer, that employer receives the submitted information. Your selected profile visibility and contact settings control the options available in your account. Hosting, authentication and storage providers process data to operate these features.",
      },
      {
        heading: "Your choices",
        text: "You can edit profile information and privacy preferences in your dashboard. Use Account & Privacy to manage your account, or email hello@hrwala.net about access, correction or deletion. Records may need to be retained to resolve disputes or meet applicable obligations. Do not share your password or email verification code.",
      },
      {
        heading: "Messaging Safety & Restricted Contact Sharing",
        text: "To protect candidates and employers from off-platform spam, harassment, identity theft, and fake recruitment fees, HRwala automatically checks job-application messages for restricted personal details. Sharing or requesting phone numbers, WhatsApp numbers, personal email addresses, external social or chat links, CNIC numbers, OTP or verification codes, and fee or wallet transfers is automatically masked and blurred for both parties with a policy violation notice. Keep recruitment communication inside your HRwala Messages tab.",
      },
      {
        heading: "Browser storage and questions",
        text: "The site uses browser storage for login sessions, remembered preferences and drafts. Clearing browser storage can remove locally saved drafts and uploads. Contact hello@hrwala.net with privacy questions. This policy should be reviewed whenever data collection or third-party integrations change.",
      },
    ],
  },
  {
    path: "/terms",
    title: "Terms & Conditions",
    description: "Terms and policies for using HRwala job search, hiring and messaging features.",
    sections: [
      {
        heading: "Using HRwala",
        text: "Use an email address you control and provide accurate information. Keep your account credentials private. Use the platform for lawful job search, recruitment and professional communication.",
      },
      {
        heading: "Messaging & Anti-Off-Platform Contact Policy",
        text: "Employers and employees must communicate through HRwala Messages during application screening. Sharing or requesting WhatsApp numbers, personal phone numbers, personal email addresses, external chat or social media handles, CNIC numbers, account passwords, OTP verification codes, or job/registration fees inside conversations is strictly against HRwala policies. Messages that violate this rule are automatically blurred on both sides and flagged with a policy violation warning. Repeated attempts to bypass platform policies may result in messaging restrictions or account suspension.",
      },
      {
        heading: "Jobs, applications and communication",
        text: "Employers are responsible for the accuracy of their vacancies and hiring communications. Candidates are responsible for the information they submit. Do not post misleading jobs, impersonate others, distribute harmful files, send spam or request verification codes. Review opportunities independently; a listing does not guarantee employment.",
      },
      {
        heading: "Platform access",
        text: "Features can change as the service develops. Report suspected abuse or account issues to hello@hrwala.net. HRwala may restrict misuse of the platform. These terms do not replace any employment agreement between a candidate and an employer.",
      },
    ],
  },
  {
    path: "/blog",
    title: "Career Guides",
    description: "Practical CV and interview guides for job seekers in Pakistan.",
    sections: [
      {
        heading: "Build your next opportunity",
        text: "Read our practical guides to writing a clear CV and preparing for an interview. Start with a job description, identify the employer's requirements and present relevant evidence from your own work.",
      },
    ],
  },
  {
    path: "/blog/write-a-cv-pakistan",
    title: "How to Write a Clear CV for Jobs in Pakistan",
    description:
      "A practical guide to CV structure, skills, experience and a readable job application.",
    sections: [
      {
        heading: "Start with the essentials",
        text: "Add your name, a working email, phone number and city. Include a short summary tailored to the role. Avoid unnecessary identity numbers, financial details and unrelated personal information.",
      },
      {
        heading: "Show relevant experience",
        text: "List your most recent role first. Include the employer, designation and dates, then describe what you did and the result. Use numbers only when you can support them. For an early-career application, include projects, internships or volunteering that show the required skills.",
      },
      {
        heading: "Make education and skills easy to scan",
        text: "State your qualification, institution and completion year accurately. Group relevant skills together and describe tools you have actually used. Check spelling and dates, use consistent headings and export a readable PDF.",
      },
      {
        heading: "Tailor each application",
        text: "Compare your CV with the job requirements. Put the most relevant evidence near the top, use an informative file name and check the final PDF on a phone before sending it. On HRwala, choose Send CV when you want the employer to receive your uploaded document.",
      },
    ],
  },
  {
    path: "/blog/prepare-for-job-interview",
    title: "How to Prepare for a Job Interview",
    description:
      "Prepare examples, questions and practical arrangements before your next interview.",
    sections: [
      {
        heading: "Understand the opportunity",
        text: "Read the job description and research the employer using its official channels. Write down the main responsibilities and prepare a short explanation of how your experience matches them.",
      },
      {
        heading: "Prepare specific examples",
        text: "Choose examples of a problem you solved, teamwork and a skill relevant to the role. Explain the situation, your responsibility, the action you took and what happened. Be honest about what you learned and what you would improve.",
      },
      {
        heading: "Plan the conversation",
        text: "Prepare questions about the work, team, expectations and hiring process. For an online interview, test your audio, connection and camera. For an in-person interview, confirm the location and time in advance.",
      },
      {
        heading: "Follow up professionally",
        text: "Confirm agreed next steps and respond clearly to requests. Keep a record of the role and the people you spoke with. Do not pay an unknown recruiter or share private codes in response to an interview invitation.",
      },
    ],
  },
];
var cityPages = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Hyderabad",
  "Hunza",
  "Gilgit",
  "Skardu",
  "Muzaffarabad",
  "Sukkur",
  "Saudi Arabia",
  "Bahrain",
  "Qatar",
  "UAE",
  "Malaysia",
  "Afghanistan",
  "Remote",
].map((city) => ({
  path: `/jobs/${city.toLowerCase().replace(/\s+/g, "-")}`,
  city,
  title: city === "Remote" ? "Remote Jobs in Pakistan" : `Jobs in ${city}`,
}));
var sectorPages = [
  {
    slug: "it",
    sector: "Information Technology",
    title: "IT Jobs",
  },
  {
    slug: "hospitality",
    sector: "Hospitality",
    title: "Hospitality Jobs",
  },
  {
    slug: "banking",
    sector: "Banking",
    title: "Banking Jobs",
  },
  {
    slug: "sales",
    sector: "Sales",
    title: "Sales Jobs",
  },
  {
    slug: "real-estate",
    sector: "Real Estate",
    title: "Real Estate Jobs",
  },
  {
    slug: "healthcare",
    sector: "Healthcare",
    title: "Healthcare Jobs",
  },
  {
    slug: "accounting",
    sector: "Accounting",
    title: "Accounting Jobs",
  },
  {
    slug: "retail",
    sector: "Retail",
    title: "Retail Jobs",
  },
  ...[
    "Business Development",
    "Manufacturing",
    "Recruitment",
    "Services",
    "Education",
    "Insurance",
    "N.G.O.",
    "Travel",
    "Call Center",
    "Construction",
    "BPO",
    "Consultants",
    "Electronics",
  ].map((sector) => ({
    slug: sector
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),
    sector,
    title: `${sector} Jobs`,
  })),
].map((page) => ({
  ...page,
  path: `/jobs/${page.slug}`,
}));
// src/job-portal/JobLandingPage.tsx
function JobLandingPage({ path, initialJobs = readPrerenderJobs() }) {
  const city = cityPages.find((page) => page.path === path);
  const sector = sectorPages.find((page) => page.path === path);
  const [jobs, setJobs] = useState(initialJobs);
  useEffect(() => {
    const controller = new AbortController();
    listPublicJobs(controller.signal)
      .then(setJobs)
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const matching = useMemo(
    () =>
      jobs.filter((job) => {
        if (city)
          return city.city === "Remote"
            ? Boolean(job.remote)
            : [job.city, job.record?.country || ""].some((value) =>
                value.toLowerCase().includes(city.city.toLowerCase()),
              );
        if (sector)
          return [job.sector, job.role, job.title].some(
            (value) =>
              value.toLowerCase().includes(sector.sector.toLowerCase()) ||
              (sector.slug === "it" && /\b(it|software|technology)\b/i.test(value)),
          );
        return false;
      }),
    [jobs, city, sector],
  );
  const title = city?.title || sector?.title || "Jobs";
  return /* @__PURE__ */ jsxs("div", {
    className: "job-portal-page",
    children: [
      /* @__PURE__ */ jsx(PublicPageHeader, {}),
      /* @__PURE__ */ jsxs("main", {
        className: "public-content-page",
        children: [
          /* @__PURE__ */ jsxs("nav", {
            "aria-label": "Breadcrumb",
            children: [
              /* @__PURE__ */ jsx("a", {
                href: "/",
                children: "Home",
              }),
              " / ",
              /* @__PURE__ */ jsx("a", {
                href: "/jobs",
                children: "Jobs",
              }),
              " / ",
              title,
            ],
          }),
          /* @__PURE__ */ jsxs("article", {
            children: [
              /* @__PURE__ */ jsx("h1", { children: title }),
              /* @__PURE__ */ jsxs("p", {
                children: [
                  "Explore current ",
                  title.toLowerCase(),
                  " on HRwala.net. Compare each role's requirements, salary and deadline before applying.",
                ],
              }),
              /* @__PURE__ */ jsx("h2", { children: "Open positions" }),
              matching.length
                ? /* @__PURE__ */ jsx("ul", {
                    children: matching.map((job) =>
                      /* @__PURE__ */ jsxs(
                        "li",
                        {
                          children: [
                            /* @__PURE__ */ jsx("a", {
                              href: job.record ? jobPath(job.record) : "/jobs",
                              children: cleanJobTitle(job.title),
                            }),
                            " at ",
                            job.company,
                            " — ",
                            job.city,
                          ],
                        },
                        job.id,
                      ),
                    ),
                  })
                : /* @__PURE__ */ jsxs("p", {
                    children: [
                      "No open positions here right now. ",
                      /* @__PURE__ */ jsx("a", {
                        href: "/jobs",
                        children: "Browse all jobs",
                      }),
                      ".",
                    ],
                  }),
            ],
          }),
          /* @__PURE__ */ jsx("nav", {
            className: "public-content-links",
            "aria-label": "Browse more jobs",
            children: [...cityPages.slice(0, 5), ...sectorPages]
              .filter((page) => page.path !== path)
              .map((page) =>
                /* @__PURE__ */ jsx(
                  "a",
                  {
                    href: page.path,
                    children: page.title,
                  },
                  page.path,
                ),
              ),
          }),
        ],
      }),
    ],
  });
}
// src/ProfileVideoPlayer.tsx
function ProfileVideoPlayer({ src, className = "", label = "Profile video" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const previewRef = useRef(null);
  const videoRef = useRef(null);
  const triggerRef = useRef(null);
  const closeRef = useRef(null);
  const playPreview = () => {
    const preview = previewRef.current;
    if (!preview) return;
    preview.muted = true;
    preview.defaultMuted = true;
    preview.play().catch(() => {});
  };
  useEffect(() => {
    playPreview();
    const resume = () => {
      if (!document.hidden && !isOpen) playPreview();
    };
    document.addEventListener("visibilitychange", resume);
    return () => {
      document.removeEventListener("visibilitychange", resume);
    };
  }, [isOpen]);
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
      if (event.key === "Tab") {
        const first = closeRef.current;
        const last = videoRef.current;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen]);
  return /* @__PURE__ */ jsxs(Fragment, {
    children: [
      /* @__PURE__ */ jsxs("div", {
        className: `hr-video-preview ${className}`,
        onMouseEnter: () => {
          if (!isOpen) playPreview();
        },
        children: [
          /* @__PURE__ */ jsx("video", {
            ref: previewRef,
            src,
            autoPlay: true,
            muted: true,
            loop: true,
            playsInline: true,
            preload: "auto",
            "aria-hidden": "true",
            tabIndex: -1,
            onLoadedData: playPreview,
            onCanPlay: () => {
              if (!isOpen) playPreview();
            },
            onError: () => setPreviewError(true),
          }),
          /* @__PURE__ */ jsx("button", {
            ref: triggerRef,
            type: "button",
            className: "hr-video-trigger",
            "aria-label": "Play video in larger player",
            "aria-haspopup": "dialog",
            onClick: () => {
              previewRef.current?.pause();
              setIsOpen(true);
            },
            children: /* @__PURE__ */ jsx("span", {
              className: "hr-video-play",
              children: "Play video",
            }),
          }),
          previewError &&
            /* @__PURE__ */ jsx("span", {
              className: "hr-video-error",
              children: "Video load nahi hui — MP4 file ka path check karein.",
            }),
        ],
      }),
      isOpen &&
        createPortal(
          /* @__PURE__ */ jsx("div", {
            className: "hr-video-backdrop",
            onClick: (event) => {
              if (event.target === event.currentTarget) setIsOpen(false);
            },
            children: /* @__PURE__ */ jsxs("section", {
              className: "hr-video-dialog",
              role: "dialog",
              "aria-modal": "true",
              "aria-label": label,
              children: [
                /* @__PURE__ */ jsxs("div", {
                  className: "hr-video-actions",
                  children: [
                    /* @__PURE__ */ jsx("button", {
                      ref: closeRef,
                      type: "button",
                      className: "hr-video-close",
                      onClick: () => setIsOpen(false),
                      children: "Close ✕",
                    }),
                    /* @__PURE__ */ jsx("button", {
                      type: "button",
                      className: "hr-video-close",
                      "aria-label": muted ? "Turn sound on" : "Turn sound off",
                      "aria-pressed": muted,
                      onClick: () => setMuted((value) => !value),
                      children: muted ? "Volume off" : "Volume on",
                    }),
                  ],
                }),
                /* @__PURE__ */ jsx("video", {
                  ref: videoRef,
                  src,
                  autoPlay: true,
                  muted,
                  controls: false,
                  disablePictureInPicture: true,
                  disableRemotePlayback: true,
                  onContextMenu: (event) => event.preventDefault(),
                  loop: true,
                  playsInline: true,
                  preload: "auto",
                  tabIndex: 0,
                }),
              ],
            }),
          }),
          document.body,
        ),
    ],
  });
}
// src/DesignPage.tsx
var assetPathPrefix = "/assets";
var videoProject5 = `${assetPathPrefix}/Video Project 5.mp4`;
var imgConferenceTableMeetingByCityWindows21 = `${assetPathPrefix}/22ce9.png`;
var imgWomanInPeachOnGrayBackdrop1 = `${assetPathPrefix}/Smiling bearded man in black suit.png`;
var imgWomanPortraitsInCyanRings1 = `${assetPathPrefix}/Professional portrait with blue gradient ring.png`;
var imgHrWalaFullWhiteGold1 = `${assetPathPrefix}/0b611.png`;
var imgWomanPresentingHrDashboardInsideBlueRing1 = `${assetPathPrefix}/Professional HR Dashboard Presentation.png`;
var imgManInBlueSuitRedPatternedTie1 = `${assetPathPrefix}/Young executive in charcoal navy.png`;
var imgManInBlueSuitRedPatternedTie2 = `${assetPathPrefix}/9cc71.png`;
var imgManInBlueSuitRedPatternedTie3 = `${assetPathPrefix}/6db67.png`;
var imgManInBlueSuitRedPatternedTie4 = `${assetPathPrefix}/34e75.png`;
var imgManInBlueSuitRedPatternedTie5 = `${assetPathPrefix}/2f0f8.png`;
var imgManInBlueSuitRedPatternedTie6 = `${assetPathPrefix}/0fef5.png`;
var imgManInBlueSuitRedPatternedTie7 = `${assetPathPrefix}/40251.png`;
var imgManInBlueSuitRedPatternedTie8 = `${assetPathPrefix}/e9d46.png`;
var imgManInBlueSuitRedPatternedTie9 = `${assetPathPrefix}/5f647.png`;
var imgManInBlueSuitRedPatternedTie10 = `${assetPathPrefix}/f8ce2.png`;
var imgManInBlueSuitRedPatternedTie11 = `${assetPathPrefix}/5fdb1.png`;
var imgArchVillasGoldLogoOnCrimsonBackground2 = `${assetPathPrefix}/aa9aa.png`;
var imgBestWesternLogoOnBlueGradient6 = `${assetPathPrefix}/78d42.png`;
var imgBestWesternLogoOnBlueGradient7 = `${assetPathPrefix}/ff0a1.png`;
var imgBestWesternLogoOnBlueGradient8 = `${assetPathPrefix}/d1f1e.png`;
var imgBestWesternLogoOnBlueGradient9 = `${assetPathPrefix}/f6a67.png`;
var imgBestWesternLogoOnBlueGradient10 = `${assetPathPrefix}/991c8.png`;
var imgBestWesternLogoOnBlueGradient17 = `${assetPathPrefix}/e3016.png`;
var imgBestWesternLogoOnBlueGradient18 = `${assetPathPrefix}/90d1a.png`;
var imgBestWesternLogoOnBlueGradient19 = `${assetPathPrefix}/3bdd7.png`;
var imgBestWesternLogoOnBlueGradient20 = `${assetPathPrefix}/46890.png`;
var imgBestWesternLogoOnBlueGradient21 = `${assetPathPrefix}/d6b72.png`;
var imgBestWesternLogoOnBlueGradient22 = `${assetPathPrefix}/1ab0e.png`;
var imgBestWesternLogoOnBlueGradient1 = `${assetPathPrefix}/2cf12.png`;
var imgBestWesternLogoOnBlueGradient2 = `${assetPathPrefix}/b640a.png`;
var imgBestWesternLogoOnBlueGradient3 = `${assetPathPrefix}/f6e60.png`;
var imgBestWesternLogoOnBlueGradient4 = `${assetPathPrefix}/9a51f.png`;
var imgBestWesternLogoOnBlueGradient5 = `${assetPathPrefix}/d4915.png`;
var featuredPartnerLogos = [
  imgArchVillasGoldLogoOnCrimsonBackground2,
  imgBestWesternLogoOnBlueGradient1,
  imgBestWesternLogoOnBlueGradient2,
  imgBestWesternLogoOnBlueGradient3,
  imgBestWesternLogoOnBlueGradient4,
  imgBestWesternLogoOnBlueGradient5,
  imgBestWesternLogoOnBlueGradient6,
  imgBestWesternLogoOnBlueGradient7,
  imgBestWesternLogoOnBlueGradient8,
  imgBestWesternLogoOnBlueGradient9,
  imgBestWesternLogoOnBlueGradient10,
  imgBestWesternLogoOnBlueGradient17,
  imgBestWesternLogoOnBlueGradient18,
  imgBestWesternLogoOnBlueGradient19,
  imgBestWesternLogoOnBlueGradient21,
  imgBestWesternLogoOnBlueGradient22,
  `${assetPathPrefix}/Hoverizon Tech Solutions logo.png`,
];
var partnerSites = {
  [imgBestWesternLogoOnBlueGradient5]: {
    name: "Four Points by Sheraton",
    url: "https://www.marriott.com/brands/four-points-by-sheraton.mi",
  },
  [imgBestWesternLogoOnBlueGradient7]: {
    name: "Khoj Resorts",
    url: "https://www.khojresorts.com/",
  },
  [imgBestWesternLogoOnBlueGradient10]: {
    name: "Radisson Blu",
    url: "https://www.radissonhotels.com/en-us/brand/radisson-blu",
  },
  [imgBestWesternLogoOnBlueGradient17]: {
    name: "Ramada",
    url: "https://www.wyndhamhotels.com/ramada",
  },
  [imgBestWesternLogoOnBlueGradient22]: {
    name: "Riphah International University",
    url: "https://riphah.edu.pk/",
  },
  [`${assetPathPrefix}/Hoverizon Tech Solutions logo.png`]: {
    name: "Hoverizon Tech Solutions",
    url: "https://hoverizontechsolutions.com/",
  },
};
function PartnerLogo({ logo, duplicate }) {
  const partner = partnerSites[logo];
  return partner
    ? /* @__PURE__ */ jsx("a", {
        href: partner.url,
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": `Visit ${partner.name}`,
        tabIndex: duplicate ? -1 : void 0,
        children: /* @__PURE__ */ jsx("img", {
          src: logo,
          alt: "",
          "aria-hidden": "true",
          draggable: "false",
        }),
      })
    : /* @__PURE__ */ jsx("img", {
        src: logo,
        alt: "",
        "aria-hidden": "true",
        draggable: "false",
      });
}
var imgFormalPortraitOnGray1 = `${assetPathPrefix}/Young executive in charcoal navy.png`;
var imgStraightOnPortraitInCharcoalSuit = `${assetPathPrefix}/Straight-on portrait in charcoal suit.png`;
var imgCompleteHrCertificateWithBlueGoldBorders1 = `${assetPathPrefix}/362ad.png`;
var imgCertifiedHrBusinessPartnerCertificate2 = `${assetPathPrefix}/02481.png`;
var imgReadyToServeHrCredentialBadge11 = `${assetPathPrefix}/7cf1c.png`;
var imgSkilledProfessionalHrCredentialBadge21 = `${assetPathPrefix}/ac16d.png`;
var imgFeaturedAssociateCredentialBadge31 = `${assetPathPrefix}/cedc8.png`;
var imgBlueAndGoldLDCertificate1 = `${assetPathPrefix}/e5bfb.png`;
var imgMrFarrukhTeam1 = `${assetPathPrefix}/9da31.png`;
var imgRectangle12 = `${assetPathPrefix}/5b0f9.svg`;
var imgRectangle35 = `${assetPathPrefix}/dbdb5.svg`;
var imgLine1 = `${assetPathPrefix}/f931d.svg`;
var imgGroup20 = `${assetPathPrefix}/e10b0.svg`;
var imgLine2 = `${assetPathPrefix}/77310.svg`;
var imgGroup21 = `${assetPathPrefix}/6dfbc.svg`;
var imgLine3 = `${assetPathPrefix}/6f7e3.svg`;
var imgLine4 = `${assetPathPrefix}/73ca4.svg`;
var imgLine5 = `${assetPathPrefix}/02010.svg`;
var imgRectangle2 = `${assetPathPrefix}/1c206.svg`;
var imgLine45 = `${assetPathPrefix}/4c823.svg`;
var imgLine46 = `${assetPathPrefix}/9c1d3.svg`;
var imgLine47 = `${assetPathPrefix}/c4ac2.svg`;
var imgLine48 = `${assetPathPrefix}/3cd6f.svg`;
var imgLine49 = `${assetPathPrefix}/1f2ee.svg`;
var imgLine50 = `${assetPathPrefix}/ac9f3.svg`;
var imgLine51 = `${assetPathPrefix}/c3c1e.svg`;
var imgRectangle3 = `${assetPathPrefix}/64ead.svg`;
var imgLine6 = `${assetPathPrefix}/9a9e7.svg`;
var imgLine7 = `${assetPathPrefix}/0e1d0.svg`;
var imgLine8 = `${assetPathPrefix}/6232f.svg`;
var imgLine9 = `${assetPathPrefix}/adeba.svg`;
var imgGroup46 = `${assetPathPrefix}/0df5e.svg`;
var imgVector = `${assetPathPrefix}/b2689.svg`;
var imgVector1 = `${assetPathPrefix}/52db4.svg`;
var imgVector2 = `${assetPathPrefix}/c1819.svg`;
var imgGroup1 = `${assetPathPrefix}/596bb.svg`;
var imgGroup86 = `${assetPathPrefix}/2ae3d.svg`;
var imgEllipse17 = `${assetPathPrefix}/fb31c.svg`;
var imgEllipse28 = `${assetPathPrefix}/e4895.svg`;
var imgLine39 = `${assetPathPrefix}/f902a.svg`;
var imgLine52 = `${assetPathPrefix}/b0af0.svg`;
var imgLine55 = `${assetPathPrefix}/81670.svg`;
var imgLine10 = `${assetPathPrefix}/0046a.svg`;
var imgLine11 = `${assetPathPrefix}/07fad.svg`;
var imgLine12 = `${assetPathPrefix}/157c9.svg`;
var imgLine13 = `${assetPathPrefix}/a92d2.svg`;
var imgLine14 = `${assetPathPrefix}/2d96f.svg`;
var imgLine15 = `${assetPathPrefix}/c2634.svg`;
var imgLine16 = `${assetPathPrefix}/1ee62.svg`;
var imgLine17 = `${assetPathPrefix}/c0586.svg`;
var imgLine18 = `${assetPathPrefix}/d600b.svg`;
var imgLine19 = `${assetPathPrefix}/49ebe.svg`;
var imgLine20 = `${assetPathPrefix}/f3e16.svg`;
var imgLine21 = `${assetPathPrefix}/66f65.svg`;
var imgLine22 = `${assetPathPrefix}/e2133.svg`;
var imgLine23 = `${assetPathPrefix}/bce2b.svg`;
var imgLine24 = `${assetPathPrefix}/53c78.svg`;
var imgLine25 = `${assetPathPrefix}/64bf8.svg`;
var heroSlides = [
  {
    heading: "Job Portal",
    bullets: ["Find Talent", "Find Opportunity", "Meet Here"],
    description: [
      "Verified jobs and qualified candidates.",
      "Where employers and careers connect.",
    ],
  },
  {
    heading: "HRwala Software",
    bullets: ["Simplify HR", "Automate Payroll", "Empower People"],
    description: ["One system for every employee record.", "Less paperwork, more progress."],
  },
  {
    heading: "HR All-in-One",
    bullets: ["Hire Smarter", "Manage Better", "Grow Faster"],
    description: ["Recruitment, payroll and HR in one place.", "Everything your people need."],
  },
  {
    heading: "Brand Standards",
    bullets: ["Service Industry", "Serving People", "One Partner"],
    description: ["From hotels to hospitals to retail.", "HR built around your brand standards."],
  },
  {
    heading: "HR Certification",
    bullets: ["Get Certified", "Get Noticed", "Get Hired"],
    description: [
      "Recognized credentials for working professionals.",
      "Your next career step starts here.",
    ],
  },
  {
    heading: "Your Advisor",
    bullets: ["Expert HR Advice", "Compliant Workplaces", "Confident Leaders"],
    description: ["Strategy, policies and labor law support.", "Build an organization that lasts."],
  },
  {
    heading: "Head Hunting",
    bullets: ["Right People", "Right Roles", "Real Growth"],
    description: ["Executive search and talent acquisition.", "Your next great hire starts here."],
  },
  {
    heading: "Hospitality Talent",
    bullets: ["Hoteliers", "Star Performers", "Get Connected"],
    description: [
      "A dedicated people platform for hospitality.",
      "Connecting people with hoteliers.",
    ],
  },
];
function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let holdTimer;
    let fadeTimer;
    const scheduleNext = () => {
      holdTimer = window.setTimeout(() => {
        setVisible(false);
        fadeTimer = window.setTimeout(() => {
          setActiveIndex((index) => (index + 1) % heroSlides.length);
          setVisible(true);
          scheduleNext();
        }, 450);
      }, 3550);
    };
    scheduleNext();
    return () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(fadeTimer);
    };
  }, []);
  const slide = heroSlides[activeIndex];
  return /* @__PURE__ */ jsxs(Fragment, {
    children: [
      /* @__PURE__ */ jsxs("div", {
        className: `hero-carousel-copy${visible ? "" : " is-hidden"}`,
        "aria-hidden": !visible,
        children: [
          /* @__PURE__ */ jsx("h2", {
            className: "hero-carousel-heading",
            children: slide.heading,
          }),
          /* @__PURE__ */ jsx("ul", {
            className: "hero-carousel-bullets",
            children: slide.bullets.map((bullet) =>
              /* @__PURE__ */ jsx("li", { children: bullet }, bullet),
            ),
          }),
          /* @__PURE__ */ jsxs("p", {
            className: "hero-carousel-description",
            children: [slide.description[0], /* @__PURE__ */ jsx("br", {}), slide.description[1]],
          }),
        ],
      }),
      /* @__PURE__ */ jsx("button", {
        className: "hero-carousel-cta",
        type: "button",
        onClick: () => window.location.assign("https://www.hrwala.net/job-portal"),
        children: "Job Portal",
      }),
    ],
  });
}
var faqItems = [
  {
    question: "How can HRWala.net help me find a job?",
    answer:
      "Explore current opportunities through our job portal, build your profile and connect with employers looking for your skills.",
  },
  {
    question: "Can employers use HRWala.net for recruitment?",
    answer:
      "Yes. Employers can share vacancies and connect with candidates through the HRWala job portal.",
  },
  {
    question: "What HR services does HRWala.net offer?",
    answer:
      "We provide HR consulting, practical workplace guidance, HR systems support and services tailored to your organization.",
  },
  {
    question: "How can I get information about professional certifications?",
    answer:
      "Contact our team using the form and select Certifications. We can share current program and enrollment information.",
  },
];
function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState(0);
  return /* @__PURE__ */ jsx("section", {
    className: "faq-accordion",
    "aria-label": "Frequently asked questions",
    children: faqItems.map((item, index) => {
      const isOpen = openIndex === index;
      const answerId = `faq-answer-${index}`;
      return /* @__PURE__ */ jsxs(
        "article",
        {
          className: "faq-accordion-item",
          children: [
            /* @__PURE__ */ jsx("h3", {
              className: "faq-accordion-heading",
              children: /* @__PURE__ */ jsxs("button", {
                className: "faq-accordion-trigger",
                type: "button",
                "aria-expanded": isOpen,
                "aria-controls": answerId,
                onClick: () => setOpenIndex(isOpen ? null : index),
                children: [
                  /* @__PURE__ */ jsx("span", { children: item.question }),
                  /* @__PURE__ */ jsx("span", {
                    className: "faq-accordion-icon",
                    "aria-hidden": "true",
                    children: isOpen ? "−" : "+",
                  }),
                ],
              }),
            }),
            /* @__PURE__ */ jsx("div", {
              className: `faq-accordion-answer-wrap${isOpen ? " is-open" : ""}`,
              id: answerId,
              "aria-hidden": !isOpen,
              children: /* @__PURE__ */ jsx("div", {
                className: "faq-accordion-answer",
                children: item.answer,
              }),
            }),
          ],
        },
        item.question,
      );
    }),
  });
}
function ContactForm() {
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  return /* @__PURE__ */ jsxs("section", {
    className: "contact-form-panel",
    "aria-labelledby": "contact-form-title",
    children: [
      /* @__PURE__ */ jsx("h2", {
        className: "contact-form-title",
        id: "contact-form-title",
        children: "Get in Touch",
      }),
      /* @__PURE__ */ jsx("p", {
        className: "contact-form-intro",
        children: "Tell us how we can assist you.",
      }),
      /* @__PURE__ */ jsxs("form", {
        className: "contact-form",
        onSubmit: async (event) => {
          event.preventDefault();
          if (sending) return;
          const form = event.currentTarget;
          const formData = new FormData(form);
          setSending(true);
          setStatus("");
          try {
            const { error } = await supabase.from("inquiries").insert({
              name: String(formData.get("name") ?? "").trim(),
              email: String(formData.get("email") ?? "").trim(),
              phone: String(formData.get("phone") ?? "").trim() || null,
              inquiry: String(formData.get("inquiry") ?? ""),
              message: String(formData.get("message") ?? "").trim(),
            });
            if (error) throw error;
            form.reset();
            setStatus("Thank you! Your inquiry has been submitted successfully.");
          } catch (error) {
            console.error("Contact form submission failed:", error);
            setStatus("Unable to submit your inquiry. Please try again.");
          } finally {
            setSending(false);
          }
        },
        children: [
          /* @__PURE__ */ jsxs("label", {
            className: "contact-form-field",
            children: [
              /* @__PURE__ */ jsx("span", { children: "Full Name" }),
              /* @__PURE__ */ jsx("input", {
                autoComplete: "name",
                name: "name",
                placeholder: "Enter your name",
                maxLength: 150,
                required: true,
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("label", {
            className: "contact-form-field",
            children: [
              /* @__PURE__ */ jsx("span", { children: "Email" }),
              /* @__PURE__ */ jsx("input", {
                autoComplete: "email",
                name: "email",
                placeholder: "example@gmail.com",
                maxLength: 254,
                required: true,
                type: "email",
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("label", {
            className: "contact-form-field",
            children: [
              /* @__PURE__ */ jsx("span", { children: "Phone Number" }),
              /* @__PURE__ */ jsx("input", {
                type: "tel",
                name: "phone",
                autoComplete: "tel",
                placeholder: "Phone number with country code",
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("label", {
            className: "contact-form-field",
            children: [
              /* @__PURE__ */ jsx("span", { children: "How Can We Help?" }),
              /* @__PURE__ */ jsxs("select", {
                defaultValue: "General Inquiry",
                name: "inquiry",
                children: [
                  /* @__PURE__ */ jsx("option", { children: "Certifications" }),
                  /* @__PURE__ */ jsx("option", { children: "Employer Recruitment" }),
                  /* @__PURE__ */ jsx("option", { children: "General Inquiry" }),
                  /* @__PURE__ */ jsx("option", { children: "HR Services" }),
                  /* @__PURE__ */ jsx("option", { children: "Job Seeker Support" }),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("label", {
            className: "contact-form-field contact-form-message",
            children: [
              /* @__PURE__ */ jsx("span", { children: "Your Message" }),
              /* @__PURE__ */ jsx("textarea", {
                name: "message",
                placeholder: "Tell us more about your inquiry...",
                maxLength: 5e3,
                required: true,
              }),
            ],
          }),
          /* @__PURE__ */ jsx("button", {
            className: "contact-form-submit",
            type: "submit",
            disabled: sending,
            children: sending ? "Submitting..." : "Submit",
          }),
          /* @__PURE__ */ jsx("p", {
            className: "contact-form-status",
            role: "status",
            children: status,
          }),
        ],
      }),
    ],
  });
}
function NewsletterForm() {
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  return /* @__PURE__ */ jsxs(Fragment, {
    children: [
      /* @__PURE__ */ jsxs("form", {
        className: "newsletter-form",
        onSubmit: async (event) => {
          event.preventDefault();
          if (sending) return;
          const form = event.currentTarget;
          const formData = new FormData(form);
          const email = String(formData.get("email") ?? "")
            .trim()
            .toLowerCase();
          setSending(true);
          setStatus("");
          try {
            const { error } = await supabase.from("newsletter_subscribers").insert({ email });
            if (error) {
              if (error.code === "23505") {
                setStatus("This email is already subscribed.");
                return;
              }
              throw error;
            }
            form.reset();
            setStatus("Thank you for subscribing!");
          } catch (error) {
            console.error("Newsletter subscription failed:", error);
            setStatus("Unable to subscribe. Please try again.");
          } finally {
            setSending(false);
          }
        },
        children: [
          /* @__PURE__ */ jsx("input", {
            autoComplete: "email",
            "aria-label": "Email address for newsletter",
            name: "email",
            placeholder: "Enter your email",
            maxLength: 254,
            required: true,
            type: "email",
          }),
          /* @__PURE__ */ jsx("button", {
            type: "submit",
            disabled: sending,
            children: sending ? "Subscribing..." : "Subscribe",
          }),
        ],
      }),
      /* @__PURE__ */ jsx("p", {
        className: "newsletter-status",
        role: "status",
        children: status,
      }),
    ],
  });
}
function VideoProject5() {
  return /* @__PURE__ */ jsx(ProfileVideoPlayer, {
    src: videoProject5,
    label: "30 second HR video",
    className: "absolute h-[172.057px] left-[1060.71px] rounded-[16.94px] top-[844px] w-[301.6px]",
  });
}
function BrandSteps() {
  const ref = useRef(null);
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const rings = Array.from(element.querySelectorAll(".brand-timeline-ring"));
    const lines = Array.from(element.querySelectorAll(".brand-timeline-line"));
    const clamp = (value) => Math.max(0, Math.min(1, value));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const progress = reducedMotion.matches
        ? 1
        : clamp((window.innerHeight * 0.85 - rect.top) / Math.max(rect.height, 1));
      [0, 0.36, 0.72].forEach((start, index) => {
        rings[index]?.style.setProperty(
          "--ring-progress",
          String(clamp((progress - start) / 0.16)),
        );
      });
      [0.2, 0.56].forEach((start, index) => {
        lines[index]?.style.setProperty(
          "--line-progress",
          String(clamp((progress - start) / 0.16)),
        );
      });
      setPhase(
        progress >= 0.88
          ? 8
          : progress >= 0.72
            ? 7
            : progress >= 0.56
              ? 6
              : progress >= 0.52
                ? 5
                : progress >= 0.36
                  ? 4
                  : progress >= 0.2
                    ? 3
                    : progress >= 0.16
                      ? 2
                      : progress > 0
                        ? 1
                        : 0,
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return /* @__PURE__ */ jsx("div", {
    ref,
    className: "brand-timeline",
    children: [
      {
        title: "Assess the Guest Experience",
        description: "Map each guest touchpoint and identify gaps in service.",
      },
      {
        title: "Define the Brand Standards",
        description: "Create a hospitality blueprint for every guest touchpoint.",
      },
      {
        title: "Implement and Sustain the Standards",
        description: "Train staff, redesign the guest journey, and audit service for consistency.",
      },
    ].map((step, index) => {
      const circleReady = phase >= index * 3 + 1;
      const textReady = phase >= index * 3 + 2;
      const lineReady = phase >= index * 3 + 3;
      return /* @__PURE__ */ jsxs(
        "div",
        {
          className: "brand-timeline-row",
          style: { top: index * 134.59 },
          children: [
            /* @__PURE__ */ jsx("svg", {
              className: `brand-timeline-ring ${circleReady ? "is-drawn" : ""}`,
              viewBox: "0 0 70 70",
              "aria-hidden": "true",
              children: /* @__PURE__ */ jsx("circle", {
                cx: "35",
                cy: "35",
                r: "34",
                pathLength: "1",
              }),
            }),
            /* @__PURE__ */ jsx("span", {
              className: `brand-timeline-number ${textReady ? "is-shown" : ""}`,
              children: String(index + 1).padStart(2, "0"),
            }),
            /* @__PURE__ */ jsxs("div", {
              className: `brand-timeline-text ${textReady ? "is-shown" : ""}`,
              children: [
                /* @__PURE__ */ jsxs("p", {
                  className: "brand-timeline-label",
                  children: ["Step ", index + 1],
                }),
                /* @__PURE__ */ jsx("h3", { children: step.title }),
                /* @__PURE__ */ jsx("p", {
                  className: "brand-timeline-description",
                  children: step.description,
                }),
              ],
            }),
            index < 2 &&
              /* @__PURE__ */ jsx("div", {
                className: `brand-timeline-line ${lineReady ? "is-drawn" : ""}`,
                "aria-hidden": "true",
              }),
          ],
        },
        step.title,
      );
    }),
  });
}
function Desktop1({ className }) {
  useEffect(() => {
    const page = document.getElementById("home");
    if (!page) return;
    const changes = Array.from(page.querySelectorAll("*")).flatMap((element) => {
      const css = getComputedStyle(element);
      const top = Number.parseFloat(css.top);
      if (
        css.position !== "absolute" ||
        css.display === "contents" ||
        element.offsetParent !== page ||
        !Number.isFinite(top) ||
        top < 4450
      )
        return [];
      return [
        {
          element,
          originalTop: element.style.getPropertyValue("top"),
          priority: element.style.getPropertyPriority("top"),
          newTop: top - 110,
        },
      ];
    });
    changes.forEach(({ element, newTop }) => {
      element.style.setProperty("top", `${newTop}px`);
    });
    return () => {
      changes.forEach(({ element, originalTop, priority }) => {
        if (originalTop) element.style.setProperty("top", originalTop, priority);
        else element.style.removeProperty("top");
      });
    };
  }, []);
  useEffect(() => {
    const page = document.getElementById("home");
    if (
      !page ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const items = [];
    const addItem = (selector, delay, isBox = false) => {
      const element = page.querySelector(selector);
      if (!element) return;
      items.push({
        element,
        trigger: isBox ? (element.firstElementChild ?? element) : element,
        delay,
      });
    };
    addItem('[data-node-id="69:3"]', 0);
    [
      '[data-node-id="440:14062"]',
      '[data-node-id="440:14068"]',
      '[data-name="Straight-on portrait in charcoal suit"]',
      ".hr-video-preview",
    ].forEach((selector, index) => {
      addItem(selector, index * 70);
    });
    [
      ".service-card-group--people",
      ".service-card-group--standards",
      ".service-card-group--opportunity",
      ".service-card-group--systems",
    ].forEach((selector, index) => {
      addItem(selector, 80 + index * 70, true);
    });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          items
            .find(({ trigger }) => trigger === entry.target)
            ?.element.classList.add("offer-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.95,
        rootMargin: "0px",
      },
    );
    items.forEach(({ element, trigger, delay }) => {
      element.style.setProperty("--offer-delay", `${delay}ms`);
      element.classList.add("offer-reveal");
      observer.observe(trigger);
    });
    return () => {
      observer.disconnect();
      items.forEach(({ element }) => {
        element.classList.remove("offer-reveal", "offer-visible");
        element.style.removeProperty("--offer-delay");
      });
    };
  }, []);
  useEffect(() => {
    const page = document.getElementById("home");
    if (
      !page ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const find = (id) => page.querySelector(`[data-node-id="${id}"]`);
    const prepared = [
      {
        ids: ["242:251"],
        trigger: "242:251",
      },
      {
        ids: ["245:284", "245:286", "247:335"],
        trigger: "247:335",
        delay: 0,
      },
      {
        ids: ["247:341", "247:342", "247:343"],
        trigger: "247:343",
        delay: 100,
      },
      {
        ids: ["247:347", "247:348", "247:349"],
        trigger: "247:349",
        delay: 200,
      },
      {
        ids: ["247:356", "509:723"],
        trigger: "247:356",
      },
      {
        ids: ["509:726"],
        trigger: "509:726",
        zoom: true,
      },
      {
        ids: ["509:730"],
        trigger: "509:730",
        zoom: true,
        delay: 100,
      },
      {
        ids: ["509:732"],
        trigger: "509:732",
        zoom: true,
        delay: 200,
      },
      {
        ids: ["256:2", "509:721"],
        trigger: "256:2",
      },
      {
        ids: ["501:711"],
        trigger: "501:711",
        zoom: true,
      },
      {
        ids: ["502:713"],
        trigger: "502:713",
        zoom: true,
        delay: 100,
      },
      {
        ids: ["502:715"],
        trigger: "502:715",
        zoom: true,
        delay: 200,
      },
    ].map((group) => ({
      ...group,
      target: find(group.trigger),
      elements: group.ids.map(find).filter((element) => !!element),
    }));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          prepared
            .find(({ target }) => target === entry.target)
            ?.elements.forEach((element) => {
              element.classList.add("academy-visible");
            });
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.15,
        rootMargin: "0px",
      },
    );
    prepared.forEach(({ target, elements, zoom, delay = 0 }) => {
      if (!target) return;
      elements.forEach((element) => {
        element.style.setProperty("--academy-opacity", getComputedStyle(element).opacity);
        element.style.setProperty("--academy-delay", `${delay}ms`);
        element.classList.add("academy-reveal", zoom ? "academy-zoom" : "academy-up");
      });
      observer.observe(target);
    });
    return () => {
      observer.disconnect();
      prepared.forEach(({ elements }) => {
        elements.forEach((element) => {
          element.classList.remove(
            "academy-reveal",
            "academy-up",
            "academy-zoom",
            "academy-visible",
          );
          element.style.removeProperty("--academy-opacity");
          element.style.removeProperty("--academy-delay");
        });
      });
    };
  }, []);
  useEffect(() => {
    const page = document.getElementById("home");
    if (
      !page ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const selector = [
      ".service-card-group",
      ".industry-card-group",
      ".portal-zoom",
      ...[
        "228:103",
        "228:111",
        "228:119",
        "228:127",
        "228:137",
        "228:145",
        "228:153",
        "228:161",
        "228:203",
        "228:211",
        "228:219",
        "228:227",
      ].map((id) => `[data-node-id="${id}"]`),
    ].join(",");
    const cards = Array.from(page.querySelectorAll(selector));
    const targets = /* @__PURE__ */ new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          targets.get(entry.target)?.classList.add("card-zoom-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.5,
        rootMargin: "0px",
      },
    );
    cards.forEach((card, index) => {
      const currentScale = Number.parseFloat(getComputedStyle(card).scale);
      card.style.setProperty(
        "--card-rest-scale",
        String(Number.isFinite(currentScale) ? currentScale : 1),
      );
      card.style.setProperty("--card-zoom-delay", `${(index % 4) * 70}ms`);
      card.classList.add("site-card-zoom");
      const target = card.firstElementChild ?? card;
      targets.set(target, card);
      observer.observe(target);
    });
    return () => {
      observer.disconnect();
      cards.forEach((card) => {
        card.classList.remove("site-card-zoom", "card-zoom-visible");
        card.style.removeProperty("--card-rest-scale");
        card.style.removeProperty("--card-zoom-delay");
      });
    };
  }, []);
  useEffect(() => {
    const page = document.getElementById("home");
    if (
      !page ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const find = (id) => page.querySelector(`[data-node-id="${id}"]`);
    const ids = [
      ["437:13757", "262:37"],
      ["437:13857", "437:13860"],
      ["437:13879", "437:13882"],
      ["437:13901", "437:13904"],
      ["437:13923", "437:13926"],
      ["437:13934", "437:13937"],
      ["437:13945", "437:13948"],
      ["437:13956", "437:13959"],
      ["442:14070", "442:14073"],
      ["437:14011", "437:14014"],
      ["437:14022", "437:14025"],
    ];
    const cards = [];
    ids.forEach(([wrapperId, backgroundId]) => {
      const wrapper = find(wrapperId);
      const trigger = find(backgroundId);
      if (wrapper && trigger)
        cards.push({
          wrapper,
          trigger,
          shell: true,
        });
    });
    page.querySelectorAll(".hussain-team-card").forEach((card) => {
      cards.push({
        wrapper: card,
        trigger: card,
        shell: false,
      });
    });
    cards.forEach(({ wrapper, shell }) => {
      if (shell) wrapper.classList.add("team-zoom-shell");
    });
    cards.forEach(({ wrapper, trigger, shell }) => {
      const origin = shell
        ? `${trigger.offsetLeft + trigger.offsetWidth / 2}px ${trigger.offsetTop + trigger.offsetHeight / 2}px`
        : "50% 50%";
      wrapper.style.setProperty("--team-zoom-origin", origin);
      wrapper.classList.add("team-scroll-zoom");
    });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.5) return;
          cards
            .find(({ trigger }) => trigger === entry.target)
            ?.wrapper.classList.add("team-scroll-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.5,
        rootMargin: "0px",
      },
    );
    cards.forEach(({ trigger }) => observer.observe(trigger));
    return () => {
      observer.disconnect();
      cards.forEach(({ wrapper }) => {
        wrapper.classList.remove("team-zoom-shell", "team-scroll-zoom", "team-scroll-visible");
        wrapper.style.removeProperty("--team-zoom-origin");
      });
    };
  }, []);
  return /* @__PURE__ */ jsxs("div", {
    className:
      className ||
      "border-[0.941px] border-black border-solid h-[7330px] overflow-x-clip overflow-y-visible relative w-[1440px]",
    id: "home",
    "data-node-id": "3:6",
    "data-name": "Desktop - 1",
    children: [
      /* @__PURE__ */ jsx("div", {
        "aria-hidden": true,
        className: "absolute bg-white inset-0 pointer-events-none",
      }),
      /* @__PURE__ */ jsx("h1", {
        className: "sr-only",
        children: "About HRwala — HR Software, Recruitment & Certifications in Pakistan",
      }),
      /* @__PURE__ */ jsxs("article", {
        className: "hussain-team-card absolute left-[1043px] top-[5841px]",
        "aria-label": "Hussain Raza",
        children: [
          /* @__PURE__ */ jsx("a", {
            className: "hussain-card-link",
            href: "https://www.linkedin.com/in/hussain-raza-508611336",
            target: "_blank",
            rel: "noopener noreferrer",
            "aria-label": "Hussain Raza ki LinkedIn profile",
          }),
          /* @__PURE__ */ jsx("div", {
            className: "hussain-card-lines",
            "aria-hidden": "true",
            children: /* @__PURE__ */ jsx("svg", {
              width: "56.471",
              height: "34",
              viewBox: "0 0 56.471 34",
              fill: "none",
              children: /* @__PURE__ */ jsx("path", {
                d: "M0 1H56.471 M0 17H56.471 M0 33H56.471",
                stroke: "black",
                strokeWidth: "1.8",
              }),
            }),
          }),
          /* @__PURE__ */ jsx("img", {
            className: "hussain-card-photo",
            src: `${assetPathPrefix}/Young executive in silver glasses.png`,
            alt: "Hussain Raza",
          }),
          /* @__PURE__ */ jsx("h3", { children: "Hussain Raza" }),
          /* @__PURE__ */ jsx("p", {
            className: "hussain-card-role",
            children: "Web & Application Developer",
          }),
          /* @__PURE__ */ jsx("p", {
            className: "hussain-card-description",
            children:
              "Web & Application Developer with 3 years of experience in digital solutions. Founder of Hoverizon Tech Solutions, helping businesses strengthen their digital presence.",
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("article", {
        className: "hussain-team-card new-team-card new-team-abdul",
        "aria-label": "Abdul Rauf",
        children: [
          /* @__PURE__ */ jsx("div", {
            className: "hussain-card-lines",
            "aria-hidden": "true",
            children: /* @__PURE__ */ jsx("svg", {
              width: "56.471",
              height: "34",
              viewBox: "0 0 56.471 34",
              fill: "none",
              children: /* @__PURE__ */ jsx("path", {
                d: "M0 1H56.471 M0 17H56.471 M0 33H56.471",
                stroke: "black",
                strokeWidth: "1.8",
              }),
            }),
          }),
          /* @__PURE__ */ jsx("img", {
            className: "hussain-card-photo",
            src: `${assetPathPrefix}/abdul-rauf-gray-suit.png`,
            alt: "Abdul Rauf",
          }),
          /* @__PURE__ */ jsx("h3", { children: "Abdul Rauf" }),
          /* @__PURE__ */ jsx("p", {
            className: "hussain-card-role",
            children: "Graphic Designer & Video Editor",
          }),
          /* @__PURE__ */ jsx("p", {
            className: "hussain-card-description",
            children:
              "Graphic Designer and Video Editor with 3+ years of experience in visual storytelling. Co-Founder of Hoverizon Tech Solutions, shaping HRwala’s design and brand identity.",
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("article", {
        className: "hussain-team-card new-team-card new-team-tanzeela",
        "aria-label": "Tanzeela",
        children: [
          /* @__PURE__ */ jsx("div", {
            className: "hussain-card-lines",
            "aria-hidden": "true",
            children: /* @__PURE__ */ jsx("svg", {
              width: "56.471",
              height: "34",
              viewBox: "0 0 56.471 34",
              fill: "none",
              children: /* @__PURE__ */ jsx("path", {
                d: "M0 1H56.471 M0 17H56.471 M0 33H56.471",
                stroke: "black",
                strokeWidth: "1.8",
              }),
            }),
          }),
          /* @__PURE__ */ jsx("img", {
            className: "hussain-card-photo",
            src: `${assetPathPrefix}/tanzeela.png`,
            alt: "Tanzeela",
          }),
          /* @__PURE__ */ jsx("h3", { children: "Tanzeela" }),
          /* @__PURE__ */ jsx("p", {
            className: "hussain-card-role",
            children: "Digital Marketing Strategist",
          }),
          /* @__PURE__ */ jsx("p", {
            className: "hussain-card-description",
            children:
              "Digital Marketing Strategist with 3+ years of experience in growth and brand campaigns. CEO of Hoverizon Tech Solutions, driving HRwala’s digital presence and outreach.",
          }),
        ],
      }),
      /* @__PURE__ */ jsx("button", {
        className: "design-action-button",
        style: {
          left: 82.29,
          top: 1605.65,
          width: 157.176,
          height: 39.529,
        },
        type: "button",
        "aria-label": "Explore Job Portal",
        onClick: () => window.location.assign("https://www.hrwala.net/job-portal"),
      }),
      /* @__PURE__ */ jsx("button", {
        className: "design-action-button",
        style: {
          left: 105,
          top: 1902,
          width: 157.176,
          height: 39.529,
        },
        type: "button",
        "aria-label": "Find Your Dream Job",
        onClick: () => window.location.assign("https://www.hrwala.net/job-portal"),
      }),
      /* @__PURE__ */ jsx("button", {
        className: "design-action-button",
        style: {
          left: 824,
          top: 1902,
          width: 138,
          height: 39.529,
        },
        type: "button",
        "aria-label": "Start Hiring",
        onClick: () => window.location.assign("https://www.hrwala.net/login"),
      }),
      /* @__PURE__ */ jsx("button", {
        className: "design-action-button",
        style: {
          left: 89.76,
          top: 3273.59,
          width: 193.613,
          height: 45.176,
        },
        type: "button",
        "aria-label": "Explore the Platform",
        onClick: () => window.location.assign("https://www.hrwala.net/login"),
      }),
      /* @__PURE__ */ jsx("div", {
        className: "absolute h-[756px] left-[26.06px] top-[1252.71px] w-[1386px]",
        "data-node-id": "207:31",
        children: /* @__PURE__ */ jsx("img", {
          alt: "",
          "aria-hidden": "true",
          className: "absolute block inset-0 max-w-none size-full",
          src: imgRectangle12,
        }),
      }),
      /* @__PURE__ */ jsx("div", {
        className: "absolute h-[591px] left-[17.06px] top-[6853.06px] w-[1385px]",
        "data-node-id": "432:13544",
        children: /* @__PURE__ */ jsx("img", {
          alt: "",
          "aria-hidden": "true",
          className: "absolute block inset-0 max-w-none size-full",
          src: imgRectangle35,
        }),
      }),
      /* @__PURE__ */ jsx("p", {
        className:
          "[word-break:break-word] absolute font-['Poppins:Medium'] h-[85px] leading-[19.765px] left-[63.06px] not-italic text-[#757575] text-[15.059px] text-justify top-[7002.76px] tracking-[-0.3012px] w-[509px]",
        "data-node-id": "513:712",
        children: `Whether you're exploring new career opportunities, looking for the right talent, or interested in our HR solutions, we're here to assist you. Connect with our team to discuss your goals, explore our services, and find the right support for your career or business.`,
      }),
      /* @__PURE__ */ jsxs("p", {
        className:
          "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[42.353px] leading-[0] left-[83.76px] not-italic text-[0px] text-black top-[calc(50%-2895.82px)] tracking-[-0.7529px] w-[426.353px]",
        "data-node-id": "69:3",
        children: [
          /* @__PURE__ */ jsx("span", {
            className: "leading-[normal] text-[#f6ac04] text-[37.647px]",
            children: `A' La Carte:`,
          }),
          /* @__PURE__ */ jsx("span", {
            className: "leading-[normal] text-[37.647px]",
            children: ` `,
          }),
          /* @__PURE__ */ jsx("span", {
            className: "leading-[normal] text-[#0144ab] text-[37.647px]",
            children: "We Offer",
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "absolute contents left-[97.88px] top-[248.47px]",
        "data-node-id": "88:4",
        children: [
          /* @__PURE__ */ jsx("div", {
            className:
              "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-center leading-[0] left-[124px] not-italic text-[15px] text-black text-center top-[259.41px] tracking-[-0.5271px] whitespace-nowrap",
            "data-node-id": "33:85",
            children: /* @__PURE__ */ jsx("p", {
              className: "leading-[normal]",
              children: "People @ Top",
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[98.82px] top-[258.82px] w-[16.941px]",
            "data-node-id": "33:87",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-0.47px_-2.78%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine1,
              }),
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className:
          "absolute h-[349.18px] left-[746.06px] rounded-[16.94px] top-[1295.06px] w-[620.435px]",
        "data-node-id": "413:611",
        "data-name": "Conference Table Meeting by City Windows-2 1",
        children: /* @__PURE__ */ jsx("img", {
          alt: "HR team meeting around a conference table",
          className:
            "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
          src: imgConferenceTableMeetingByCityWindows21,
        }),
      }),
      /* @__PURE__ */ jsxs("div", {
        className:
          "[word-break:break-word] absolute font-['Poppins:Medium'] h-[237.176px] leading-[0] left-[87px] not-italic text-[#757575] text-[0px] text-justify top-[1351.53px] tracking-[-0.2635px] w-[580.706px] whitespace-pre-wrap",
        "data-node-id": "171:5",
        children: [
          /* @__PURE__ */ jsx("p", {
            className: "leading-[19.765px] mb-0 text-[13.176px]",
            children:
              "Every career move shapes a future. Every hiring decision shapes a business. Whether you are taking your next career step or building your team, find support for every stage. HRwala.net connects professionals with opportunities and employers with talent—making it easier to showcase skills, explore roles and manage hiring in one place.",
          }),
          /* @__PURE__ */ jsx("p", {
            className: "leading-[19.765px] mb-0 text-[13.176px]",
            children: "​",
          }),
          /* @__PURE__ */ jsxs("p", {
            className: "mb-0 text-[13.176px]",
            children: [
              /* @__PURE__ */ jsx("span", {
                className:
                  "[word-break:break-word] font-['Poppins:ExtraBold'] leading-[19.765px] not-italic text-black",
                children: "For candidates:",
              }),
              /* @__PURE__ */ jsx("span", {
                className: "leading-[19.765px]",
                children: ` Build a profile that reflects your skills, experience and ambitions. Explore relevant roles, create your CV and apply with ease, while keeping your applications, interview schedules and employer conversations organised in one place.`,
              }),
            ],
          }),
          /* @__PURE__ */ jsx("p", {
            className: "leading-[19.765px] mb-0 text-[13.176px]",
            children: "​",
          }),
          /* @__PURE__ */ jsxs("p", {
            className: "text-[13.176px]",
            children: [
              /* @__PURE__ */ jsx("span", {
                className:
                  "[word-break:break-word] font-['Poppins:ExtraBold'] leading-[19.765px] not-italic text-black",
                children: "For employers:",
              }),
              /* @__PURE__ */ jsx("span", {
                className: "leading-[19.765px]",
                children: ` Present your organisation, publish vacancies and connect with candidates who meet your requirements. Review profiles, shortlist applicants, coordinate interviews and manage communication through a central dashboard, giving your team a shared view of every stage of recruitment.`,
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "absolute contents left-[81.06px] top-[1299.06px]",
        "data-node-id": "167:3",
        children: [
          /* @__PURE__ */ jsxs("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[42.353px] leading-[0] left-[86.06px] not-italic text-[0px] text-black top-[calc(50%-2365px)] tracking-[-0.7529px] w-[426.353px]",
            "data-node-id": "109:6",
            children: [
              /* @__PURE__ */ jsx("span", {
                className: "leading-[normal] text-[#f6ac04] text-[37.647px]",
                children: "JOB",
              }),
              /* @__PURE__ */ jsx("span", {
                className: "leading-[normal] text-[37.647px]",
                children: ` `,
              }),
              /* @__PURE__ */ jsx("span", {
                className: "leading-[normal] text-[#0144ab] text-[37.647px]",
                children: "Portal",
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[82px] top-[1716px]",
            "data-node-id": "118:121",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-white h-[244px] left-[82px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[1716px] w-[554px]",
                "data-node-id": "109:10",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[59px] leading-[normal] left-[199px] not-italic text-[#0144ab] text-[53.647px] top-[1729px] tracking-[-1.0729px] w-[358px]",
                "data-node-id": "109:12",
                children: "Dream Job",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[104.323px] leading-[normal] left-[111.47px] not-italic opacity-10 text-[#0144ab] text-[64px] text-justify top-[1722.76px] tracking-[-1.28px] w-[156.512px]",
                "data-node-id": "109:14",
                children: "01",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[10.079px] left-[84.18px] top-[1716px] w-[551.823px]",
                "data-node-id": "118:120",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-14%_-0.26%_-14.01%_-0.26%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgGroup20,
                  }),
                }),
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[104.88px] top-[1833px]",
                "data-node-id": "118:35",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:SemiBold'] h-[15.113px] justify-center leading-[0] left-[calc(50%-538.41px)] not-italic text-[#0144ab] text-[13.176px] text-center top-[1840.56px] tracking-[-0.5271px] w-[112px]",
                    "data-node-id": "118:36",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children: "Smart Job Search",
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-0 left-[104.88px] top-[1840.2px] w-[14.118px]",
                    "data-node-id": "118:37",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-0.47px_-3.33%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine2,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[450px] top-[1833px]",
                "data-node-id": "118:67",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:SemiBold'] h-[15.113px] justify-center leading-[0] left-[calc(50%-181.53px)] not-italic text-[#0144ab] text-[13.176px] text-center top-[1840.56px] tracking-[-0.5271px] w-[135.529px]",
                    "data-node-id": "118:68",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children: "Employee Dashboard",
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-0 left-[450px] top-[1840.2px] w-[14.118px]",
                    "data-node-id": "118:69",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-0.47px_-3.33%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine2,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[104.88px] top-[1867.54px]",
                "data-node-id": "118:58",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:SemiBold'] h-[15.113px] justify-center leading-[0] left-[calc(50%-529.47px)] not-italic text-[#0144ab] text-[13.176px] text-center top-[1875.1px] tracking-[-0.5271px] w-[131.765px]",
                    "data-node-id": "118:59",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children: `Resume & CV Builder`,
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-0 left-[104.88px] top-[1874.74px] w-[14.118px]",
                    "data-node-id": "118:60",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-0.47px_-3.33%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine2,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[450px] top-[1867.54px]",
                "data-node-id": "118:70",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:SemiBold'] h-[15.113px] justify-center leading-[0] left-[calc(50%-185.76px)] not-italic text-[#0144ab] text-[13.176px] text-center top-[1875.1px] tracking-[-0.5271px] w-[123.294px]",
                    "data-node-id": "118:71",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children: "Verified Job Listings",
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-0 left-[450px] top-[1874.74px] w-[14.118px]",
                    "data-node-id": "118:72",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-0.47px_-3.33%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine2,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[105px] top-[1902px]",
                "data-node-id": "413:595",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-[#0144ab] h-[39.529px] left-[105px] rounded-[7.529px] top-[1902px] w-[157.176px]",
                    "data-node-id": "413:596",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Bold'] h-[24.481px] justify-center leading-[0] left-[calc(50%-536.41px)] not-italic text-[15px] text-center text-white top-[calc(50%-1742.76px)] tracking-[-0.2635px] w-[157.176px]",
                    "data-node-id": "413:597",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children: "Find Your Dream Job",
                    }),
                  }),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[802px] top-[1716px]",
            "data-node-id": "118:122",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-white h-[244px] left-[802px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[1716px] w-[554px]",
                "data-node-id": "118:123",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[59px] leading-[normal] left-[940px] not-italic text-[#0144ab] text-[53.647px] top-[1729px] tracking-[-1.0729px] w-[368px]",
                "data-node-id": "118:124",
                children: "Hire People",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[104.323px] leading-[normal] left-[832.12px] not-italic opacity-10 text-[#0144ab] text-[64px] text-justify top-[1722.76px] tracking-[-1.28px] w-[161.247px]",
                "data-node-id": "118:125",
                children: "02",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[10.079px] left-[804px] top-[1716px] w-[552.002px]",
                "data-node-id": "118:126",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-14%_-0.26%_-14.01%_-0.26%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgGroup21,
                  }),
                }),
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[825.33px] top-[1830px]",
                "data-node-id": "118:129",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:SemiBold'] h-[15.113px] justify-center leading-[0] left-[calc(50%+184.36px)] not-italic text-[#0144ab] text-[13.176px] text-center top-[1837.56px] tracking-[-0.5271px] w-[115.389px]",
                    "data-node-id": "118:130",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children: "Quick Job Posting",
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-0 left-[825.33px] top-[1837.2px] w-[14.545px]",
                    "data-node-id": "118:131",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-0.47px_-3.24%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine3,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[1171px] top-[1830px]",
                "data-node-id": "118:132",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:SemiBold'] h-[15.113px] justify-center leading-[0] left-[calc(50%+527.12px)] not-italic text-[#0144ab] text-[13.176px] text-center top-[1837.56px] tracking-[-0.5271px] w-[113.449px]",
                    "data-node-id": "118:133",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children: "Hiring Dashboard",
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-0 left-[1171px] top-[1837.2px] w-[14.545px]",
                    "data-node-id": "118:134",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-0.47px_-3.24%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine3,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[825.33px] top-[1864.54px]",
                "data-node-id": "118:135",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:SemiBold'] h-[15.113px] justify-center leading-[0] left-[calc(50%+193.57px)] not-italic text-[#0144ab] text-[13.176px] text-center top-[1872.1px] tracking-[-0.5271px] w-[135.751px]",
                    "data-node-id": "118:136",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children: "Candidate Database",
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-0 left-[825.33px] top-[1871.74px] w-[14.545px]",
                    "data-node-id": "118:137",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-0.47px_-3.24%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine3,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[1171px] top-[1864.54px]",
                "data-node-id": "118:138",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:SemiBold'] h-[15.113px] justify-center leading-[0] left-[calc(50%+537.3px)] not-italic text-[#0144ab] text-[13.176px] text-center top-[1872.1px] tracking-[-0.5271px] w-[133.812px]",
                    "data-node-id": "118:139",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children: "Application Tracking",
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-0 left-[1171px] top-[1871.74px] w-[14.545px]",
                    "data-node-id": "118:140",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-0.47px_-3.24%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine3,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[824px] top-[1902px]",
                "data-node-id": "413:602",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-[#0144ab] h-[39.529px] left-[824px] rounded-[7.529px] top-[1902px] w-[138px]",
                    "data-node-id": "413:603",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Bold'] h-[24.481px] justify-center leading-[0] left-[calc(50%+173px)] not-italic text-[14px] text-center text-white top-[calc(50%-1742.76px)] tracking-[-0.2836px] w-[138px]",
                    "data-node-id": "413:604",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children: "Start Hiring",
                    }),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "absolute contents left-[81.35px] top-[1604.71px]",
        "data-node-id": "188:18",
        children: [
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-[#0144ab] h-[39.529px] left-[82.29px] rounded-[7.529px] top-[1605.65px] w-[157.176px]",
            "data-node-id": "188:19",
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Bold'] h-[24.481px] justify-center leading-[0] left-[calc(50%-559.12px)] not-italic text-[14px] text-center text-white top-[calc(50%-2039.76px)] tracking-[-0.2635px] w-[157.176px]",
            "data-node-id": "188:20",
            children: /* @__PURE__ */ jsx("p", {
              className: "leading-[normal]",
              children: "Explore Job Portal",
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "service-card-group service-card-group--people",
        "data-node-id": "101:66",
        children: [
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-white h-[180.706px] left-[79.06px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[1035.29px] w-[302.118px]",
            "data-node-id": "88:27",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:Medium'] leading-[normal] left-[98.82px] not-italic text-[12.235px] text-black text-justify top-[1068.24px] tracking-[-0.2447px] whitespace-nowrap",
            "data-node-id": "92:19",
            children: "01 / People",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] leading-[normal] left-[98.82px] not-italic text-[#0144ab] text-[20.706px] top-[1088px] tracking-[-0.4141px] whitespace-nowrap",
            "data-node-id": "88:31",
            children: "HR Consultants",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:Medium'] leading-[normal] left-[98.82px] not-italic text-[#757575] text-[12.235px] text-justify top-[1126.59px] tracking-[-0.2447px] w-[247.529px]",
            "data-node-id": "88:32",
            children:
              "Build stronger teams with expert HR guidance, practical policies and connected HRIS solutions.",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[66.824px] leading-[normal] left-[301.18px] not-italic opacity-10 text-[#0144ab] text-[64px] text-justify top-[1044.71px] tracking-[-1.28px] w-[73.412px]",
            "data-node-id": "92:17",
            children: "01",
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-[4.706px] left-[167.06px] top-[1036.24px] w-[208px]",
            "data-node-id": "92:58",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-29.99%_-0.68%_-30%_-0.68%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine4,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute flex h-[7.438px] items-center justify-center left-[81.88px] top-[1036.24px] w-[83.765px]",
            "data-node-id": "100:65",
            children: /* @__PURE__ */ jsx("div", {
              className: "-scale-y-100 flex-none rotate-180",
              children: /* @__PURE__ */ jsx("div", {
                className: "h-[7.438px] relative w-[83.765px]",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-18.98%_-1.69%_-18.99%_-1.69%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine5,
                  }),
                }),
              }),
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "service-card-group service-card-group--standards",
        "data-node-id": "101:109",
        children: [
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-white h-[180.706px] left-[401.88px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[1035.29px] w-[302.118px]",
            "data-node-id": "101:110",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:Medium'] leading-[normal] left-[421.65px] not-italic text-[12.235px] text-black text-justify top-[1068.24px] tracking-[-0.2447px] whitespace-nowrap",
            "data-node-id": "101:111",
            children: "02 / Oppurtunity",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] leading-[normal] left-[421.65px] not-italic text-[#0144ab] text-[20.706px] top-[1088px] tracking-[-0.4141px] whitespace-nowrap",
            "data-node-id": "101:112",
            children: "Job Portal",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:Medium'] leading-[normal] left-[421.65px] not-italic text-[#757575] text-[12.235px] text-justify top-[1126.59px] tracking-[-0.2447px] w-[247.529px]",
            "data-node-id": "101:113",
            children:
              "A considered space for candidates and employers to find their next great connection.",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[66.824px] leading-[normal] left-[617.41px] not-italic opacity-10 text-[#0144ab] text-[64px] text-justify top-[1043.76px] tracking-[-1.28px] w-[80px]",
            "data-node-id": "101:114",
            children: "02",
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-[4.706px] left-[489.88px] top-[1036.24px] w-[208px]",
            "data-node-id": "101:115",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-29.99%_-0.68%_-30%_-0.68%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine4,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute flex h-[7.438px] items-center justify-center left-[404.71px] top-[1036.24px] w-[83.765px]",
            "data-node-id": "101:116",
            children: /* @__PURE__ */ jsx("div", {
              className: "-scale-y-100 flex-none rotate-180",
              children: /* @__PURE__ */ jsx("div", {
                className: "h-[7.438px] relative w-[83.765px]",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-18.98%_-1.69%_-18.99%_-1.69%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine5,
                  }),
                }),
              }),
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "service-card-group service-card-group--opportunity",
        "data-node-id": "101:125",
        children: [
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-white h-[180.706px] left-[731.29px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[1036.24px] w-[302.118px]",
            "data-node-id": "101:126",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:Medium'] leading-[normal] left-[751.06px] not-italic text-[12.235px] text-black text-justify top-[1069.18px] tracking-[-0.2447px] whitespace-nowrap",
            "data-node-id": "101:127",
            children: "03 / Technology",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] leading-[normal] left-[751.06px] not-italic text-[#0144ab] text-[20.706px] top-[1088.94px] tracking-[-0.4141px] whitespace-nowrap",
            "data-node-id": "101:128",
            children: "HRwala Software",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:Medium'] leading-[normal] left-[751.06px] not-italic text-[#757575] text-[12.235px] text-justify top-[1127.53px] tracking-[-0.2447px] w-[247.529px]",
            "data-node-id": "101:129",
            children:
              "Future HR will be shaped by technology. HRwala Software is a cloud-based HRIS that streamlines HR and lets employees manage their own data.",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[66.824px] leading-[normal] left-[944.94px] not-italic opacity-10 text-[#0144ab] text-[64px] text-justify top-[1044.71px] tracking-[-1.28px] w-[80px]",
            "data-node-id": "101:130",
            children: "03",
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-[4.706px] left-[819.29px] top-[1037.18px] w-[208px]",
            "data-node-id": "101:131",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-29.99%_-0.68%_-30%_-0.68%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine4,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute flex h-[7.438px] items-center justify-center left-[734.12px] top-[1037.18px] w-[83.765px]",
            "data-node-id": "101:132",
            children: /* @__PURE__ */ jsx("div", {
              className: "-scale-y-100 flex-none rotate-180",
              children: /* @__PURE__ */ jsx("div", {
                className: "h-[7.438px] relative w-[83.765px]",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-18.98%_-1.69%_-18.99%_-1.69%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine5,
                  }),
                }),
              }),
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "service-card-group service-card-group--systems",
        "data-node-id": "101:133",
        children: [
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-white h-[180.706px] left-[1057.88px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[1036.24px] w-[302.118px]",
            "data-node-id": "101:134",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:Medium'] leading-[normal] left-[1077.65px] not-italic text-[12.235px] text-black text-justify top-[1069.18px] tracking-[-0.2447px] whitespace-nowrap",
            "data-node-id": "101:135",
            children: "04 / Trends",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] leading-[normal] left-[1077.65px] not-italic text-[#0144ab] text-[20.706px] top-[1088.94px] tracking-[-0.4141px] whitespace-nowrap",
            "data-node-id": "101:136",
            children: "30 Second HR",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:Medium'] leading-[normal] left-[1077.65px] not-italic text-[#757575] text-[12.235px] text-justify top-[1127.53px] tracking-[-0.2447px] w-[247.529px]",
            dir: "auto",
            "data-node-id": "101:137",
            children:
              "Explore HR guidelines and practical tips through short videos, HR TikTok and HR YouTube content.",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[66.824px] leading-[normal] left-[1266.82px] not-italic opacity-10 text-[#0144ab] text-[64px] text-justify top-[1044.71px] tracking-[-1.28px] w-[90.353px]",
            "data-node-id": "101:138",
            children: "04",
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-[4.706px] left-[1145.88px] top-[1037.18px] w-[208px]",
            "data-node-id": "101:139",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-29.99%_-0.68%_-30%_-0.68%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine4,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute flex h-[7.438px] items-center justify-center left-[1060.71px] top-[1037.18px] w-[83.765px]",
            "data-node-id": "101:140",
            children: /* @__PURE__ */ jsx("div", {
              className: "-scale-y-100 flex-none rotate-180",
              children: /* @__PURE__ */ jsx("div", {
                className: "h-[7.438px] relative w-[83.765px]",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-18.98%_-1.69%_-18.99%_-1.69%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine5,
                  }),
                }),
              }),
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className: "absolute h-[172.057px] left-[405px] rounded-[16.94px] top-[844px] w-[301.6px]",
        "data-node-id": "440:14068",
        "data-name": "Woman in peach on gray backdrop 1",
        children: /* @__PURE__ */ jsx("div", {
          className: "absolute inset-0 overflow-hidden pointer-events-none rounded-[16.94px]",
          children: /* @__PURE__ */ jsx("img", {
            alt: "HR leader portrait",
            className: "absolute left-[-13.99%] max-w-none size-[128%] top-[0.05%]",
            src: imgWomanInPeachOnGrayBackdrop1,
          }),
        }),
      }),
      /* @__PURE__ */ jsx("div", {
        className:
          "absolute h-[172.057px] left-[734.12px] rounded-[16.94px] top-[844px] w-[301.6px]",
        "data-name": "Straight-on portrait in charcoal suit",
        children: /* @__PURE__ */ jsx("div", {
          className: "absolute inset-0 overflow-hidden pointer-events-none rounded-[16.94px]",
          children: /* @__PURE__ */ jsx("img", {
            alt: "Executive HR consultant portrait",
            className: "absolute inset-0 size-full object-cover",
            src: imgStraightOnPortraitInCharcoalSuit,
          }),
        }),
      }),
      /* @__PURE__ */ jsx(VideoProject5, {}),
      /* @__PURE__ */ jsxs("div", {
        className: "absolute contents left-[31.06px] top-[114.82px]",
        "data-node-id": "207:33",
        children: [
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-[603.294px] left-[32px] top-[115.76px] w-[1385.412px]",
            "data-node-id": "9:4",
            children: /* @__PURE__ */ jsx("img", {
              alt: "",
              "aria-hidden": "true",
              className: "absolute block inset-0 max-w-none size-full",
              src: imgRectangle2,
            }),
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[94.12px] top-[225px]",
            "data-node-id": "412:1222",
            children: [
              /* @__PURE__ */ jsx(HeroCarousel, {}),
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[98.82px] top-[225px]",
                "data-node-id": "118:38",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-center leading-[0] left-[124px] not-italic text-[15px] text-black text-center top-[235px] tracking-[-0.5271px] whitespace-nowrap",
                    "data-node-id": "118:39",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children: "People @ Top",
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-0 left-[98.82px] top-[234.41px] w-[16.941px]",
                    "data-node-id": "118:40",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-0.47px_-2.78%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine1,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[94.12px] top-[556.29px]",
                "data-node-id": "35:95",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-[#0144ab] h-[41.033px] left-[94.12px] rounded-[7.529px] top-[556.29px] w-[123.469px]",
                    "data-node-id": "35:93",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Bold'] h-[25.251px] leading-[normal] left-[115.76px] not-italic text-[14px] text-white top-[564.76px] tracking-[-0.3012px] w-[92.995px]",
                    "data-node-id": "35:94",
                    children: "Job Portal",
                  }),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[589px] top-[197px]",
            "data-node-id": "412:1205",
            children: [
              /* @__PURE__ */ jsx("p", {
                className:
                  "-translate-x-full [word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[40.73px] leading-[normal] left-[883.41px] not-italic text-[#1d59b5] text-[18.06px] text-right top-[236.91px] tracking-[-1.0836px] w-[189px]",
                "data-node-id": "412:1206",
                children: "Job Portal",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[46px] leading-[normal] left-[1181px] not-italic text-[#9669d9] text-[18.06px] top-[237px] tracking-[-1.0836px] w-[179px]",
                "data-node-id": "412:1207",
                children: "Leadership Training",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "-translate-x-full [word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[45.255px] leading-[normal] left-[844.84px] not-italic text-[#9669d9] text-[18.06px] text-right top-[581.95px] tracking-[-1.0836px] w-[171.5px]",
                "data-node-id": "412:1208",
                children: "Talent Acquisition",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[45px] leading-[normal] left-[1195px] not-italic text-[#9669d9] text-[18.06px] top-[582px] tracking-[-1.0836px] w-[187px]",
                "data-node-id": "412:1209",
                children: "Career Development",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "-translate-x-1/2 [word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[41px] leading-[normal] left-[699px] not-italic text-[#5194d8] text-[18.06px] text-center top-[402px] tracking-[-1.0836px] w-[220px]",
                "data-node-id": "412:1210",
                children: "Future Academy",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[41.189px] leading-[normal] left-[1260.3px] not-italic text-[#5194d8] text-[18.06px] top-[401.83px] tracking-[-1.0836px] w-[134.7px]",
                "data-node-id": "412:1211",
                children: "HR Compliance",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[461.989px] left-[784.95px] top-[197px] w-[480.017px]",
                "data-node-id": "412:1238",
                "data-name": "Woman portraits in cyan rings 1",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "HR professional in HRwala portal ring",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none size-full",
                  src: imgWomanPortraitsInCyanRings1,
                }),
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("p", {
        className:
          "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[50.824px] leading-[0] left-[71.06px] not-italic text-[0px] text-black top-[calc(50%+2954px)] tracking-[-2.2588px] w-[349.176px]",
        "data-node-id": "274:62",
        children: [
          /* @__PURE__ */ jsx("span", {
            className: "leading-[normal] text-[#f6ac04] text-[37.647px]",
            children: "Featured",
          }),
          /* @__PURE__ */ jsx("span", {
            className: "leading-[normal] text-[37.647px]",
            children: ` `,
          }),
          /* @__PURE__ */ jsx("span", {
            className: "leading-[normal] text-[#0144ab] text-[37.647px]",
            children: "Partners",
          }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className: "featured-partners-marquee",
        role: "region",
        "aria-label": "Featured partners",
        children: /* @__PURE__ */ jsx("div", {
          className: "featured-partners-track",
          children: [0, 1].map((setIndex) =>
            /* @__PURE__ */ jsx(
              "div",
              {
                className: "featured-partners-set",
                "aria-hidden": setIndex === 1,
                children: featuredPartnerLogos.map((logo, logoIndex) =>
                  /* @__PURE__ */ jsxs(
                    "div",
                    {
                      className: "featured-partners-item",
                      children: [
                        /* @__PURE__ */ jsx("div", {
                          className: "featured-partners-card",
                          children: /* @__PURE__ */ jsx(PartnerLogo, {
                            logo,
                            duplicate: setIndex === 1,
                          }),
                        }),
                        /* @__PURE__ */ jsxs("div", {
                          className: "featured-partners-connector",
                          "aria-hidden": "true",
                          children: [
                            /* @__PURE__ */ jsx("span", {}),
                            /* @__PURE__ */ jsx("span", {}),
                          ],
                        }),
                      ],
                    },
                    `${setIndex}-${logoIndex}`,
                  ),
                ),
              },
              setIndex,
            ),
          ),
        }),
      }),
      /* @__PURE__ */ jsxs("p", {
        className:
          "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[50.824px] leading-[0] left-[63.71px] not-italic text-[0px] text-black top-[calc(50%+3217.53px)] tracking-[-2.2588px] w-[349.176px]",
        dir: "auto",
        "data-node-id": "274:203",
        children: [
          /* @__PURE__ */ jsx("span", {
            className: "leading-[normal] text-[#f6ac04] text-[37.647px]",
            children: "Got a",
          }),
          /* @__PURE__ */ jsx("span", {
            className: "leading-[normal] text-[37.647px]",
            children: ` `,
          }),
          /* @__PURE__ */ jsx("span", {
            className: "leading-[normal] text-[#0144ab] text-[37.647px]",
            children: "Question?",
          }),
        ],
      }),
      /* @__PURE__ */ jsx("p", {
        className:
          "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[45.176px] leading-[37.647px] left-[63.71px] not-italic text-[#0144ab] text-[37.647px] top-[calc(50%+3290px)] tracking-[-2.2588px] w-[555.294px]",
        dir: "auto",
        "data-node-id": "274:206",
        children: `Let's Connect & Move Forward`,
      }),
      /* @__PURE__ */ jsx("p", {
        className:
          "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[50px] leading-[37.647px] left-[64.35px] not-italic text-[#0144ab] text-[23.529px] top-[calc(50%+3465.35px)] tracking-[-1.4118px] w-[352px]",
        dir: "auto",
        "data-node-id": "289:47",
        children: "Frequently Asked Questions",
      }),
      /* @__PURE__ */ jsx("p", {
        className:
          "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[29px] leading-[19.765px] left-[64.35px] not-italic text-[#f6ac04] text-[15.059px] text-justify top-[7102.41px] tracking-[-0.3012px] w-[240px]",
        "data-node-id": "289:46",
        children: "NEED MORE INFORMATION?",
      }),
      /* @__PURE__ */ jsx(ContactForm, {}),
      /* @__PURE__ */ jsxs("div", {
        className: "absolute contents left-[770.53px] top-[6874.76px]",
        "data-node-id": "289:45",
        children: [
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-[#0144ab] h-[527.059px] left-[771.47px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[6875.71px] w-[482.824px]",
            "data-node-id": "278:5",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:Medium'] h-[28.235px] leading-[19.765px] left-[796.88px] not-italic text-[#eaeaea] text-[15.059px] text-justify top-[6936.88px] tracking-[-0.3012px] w-[226.824px]",
            "data-node-id": "285:23",
            children: "Tell us how we can assist you.",
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:ExtraBold'] h-[38.588px] justify-center leading-[0] left-[796.88px] not-italic text-[18.824px] text-white top-[calc(50%+3260.35px)] tracking-[-0.5647px] w-[420.706px]",
            "data-node-id": "278:9",
            children: /* @__PURE__ */ jsx("p", {
              className: "leading-[normal]",
              dir: "auto",
              children: "Get in Touch",
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:SemiBold'] justify-center leading-[0] left-[825.38px] not-italic text-[12.235px] text-center text-white top-[6979.76px] tracking-[-0.7341px] whitespace-nowrap",
            "data-node-id": "278:10",
            children: /* @__PURE__ */ jsx("p", {
              className: "leading-[normal]",
              children: "Full Name",
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:SemiBold'] justify-center leading-[0] left-[812.88px] not-italic text-[12.235px] text-center text-white top-[7051.29px] tracking-[-0.7341px] whitespace-nowrap",
            "data-node-id": "289:25",
            children: /* @__PURE__ */ jsx("p", {
              className: "leading-[normal]",
              children: "Email",
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:SemiBold'] justify-center leading-[0] left-[836.88px] not-italic text-[12.235px] text-center text-white top-[7200px] tracking-[-0.7341px] whitespace-nowrap",
            "data-node-id": "289:37",
            children: /* @__PURE__ */ jsx("p", {
              className: "leading-[normal]",
              children: "Your Message",
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:SemiBold'] justify-center leading-[0] left-[849.88px] not-italic text-[12.235px] text-center text-white top-[7123.76px] tracking-[-0.7341px] whitespace-nowrap",
            "data-node-id": "289:31",
            children: /* @__PURE__ */ jsx("p", {
              className: "leading-[normal]",
              children: "How Can We Help?",
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-[rgba(154,183,228,0.43)] h-[36.706px] left-[790.29px] rounded-[16.941px] top-[6995.24px] w-[445.176px]",
            "data-node-id": "278:12",
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-[#4376c3] h-[36.706px] left-[790.29px] rounded-[16.941px] top-[7066.76px] w-[445.176px]",
            "data-node-id": "289:26",
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-[#f6ac04] h-[36.706px] left-[790.29px] rounded-[16.941px] top-[7337.82px] w-[445.176px]",
            "data-node-id": "289:40",
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:SemiBold'] justify-center leading-[0] left-[1000.47px] not-italic text-[12.235px] text-center text-white top-[7356.24px] tracking-[-0.7341px] whitespace-nowrap",
            "data-node-id": "289:42",
            children: /* @__PURE__ */ jsx("p", {
              className: "leading-[normal]",
              children: "Submit",
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-[#4376c3] h-[107.294px] left-[790.29px] rounded-[16.941px] top-[7215.47px] w-[445.176px]",
            "data-node-id": "289:38",
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-[#4376c3] h-[36.706px] left-[790.29px] rounded-[16.941px] top-[7139.24px] w-[445.176px]",
            "data-node-id": "289:32",
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-center leading-[0] left-[809.12px] not-italic text-[12.235px] text-white top-[7013.65px] tracking-[-0.7341px] w-[175.059px]",
            "data-node-id": "283:15",
            children: /* @__PURE__ */ jsx("p", {
              className: "leading-[normal]",
              children: "Enter your name",
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-center leading-[0] left-[809.12px] not-italic text-[12.235px] text-white top-[7085.18px] tracking-[-0.7341px] w-[175.059px]",
            "data-node-id": "289:27",
            children: /* @__PURE__ */ jsx("p", {
              className: "leading-[normal]",
              dir: "auto",
              children: "example@gmail.com",
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-center leading-[0] left-[809.12px] not-italic text-[12.235px] text-white top-[7233.88px] tracking-[-0.7341px] w-[175.059px]",
            "data-node-id": "289:39",
            children: /* @__PURE__ */ jsx("p", {
              className: "leading-[normal]",
              dir: "auto",
              children: "Tell us more about your inquiry...",
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-center leading-[0] left-[809.12px] not-italic text-[12.235px] text-white top-[7157.65px] tracking-[-0.7341px] w-[175.059px]",
            "data-node-id": "289:33",
            children: /* @__PURE__ */ jsx("p", {
              className: "leading-[normal]",
              dir: "auto",
              children: "General Inquiry",
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-[5.176px] left-[1199.71px] top-[7157.12px] w-[9.412px]",
            "data-node-id": "289:34",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-6.12%_-3.7%_-13.51%_-3.7%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine45,
              }),
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsx(FAQAccordion, {}),
      /* @__PURE__ */ jsxs("div", {
        className: "absolute contents left-[57.12px] top-[7175.48px]",
        "data-node-id": "289:54",
        children: [
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-white h-[77.431px] left-[58.06px] rounded-[7.529px] top-[7177.47px] w-[479.235px]",
            "data-node-id": "289:48",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:SemiBold'] h-[42.247px] leading-[37.647px] left-[75.99px] not-italic text-[15.059px] text-black top-[7176.42px] tracking-[-0.9035px] w-[348.969px]",
            "data-node-id": "289:50",
            children: "How can HRWala.net help me find a job?",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:Medium'] h-[36.623px] leading-[16px] left-[75.99px] not-italic text-[#757575] text-[10.353px] text-justify top-[7210.95px] tracking-[-0.2071px] w-[424.261px]",
            "data-node-id": "289:51",
            children:
              "Explore job opportunities and connect with potential employers through our job portal.",
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[507.42px] top-[7197.35px] w-[11.951px]",
            "data-node-id": "289:53",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-0.94px_0_0_0]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine46,
              }),
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className: "absolute contents left-[57.12px] top-[7258.14px]",
        "data-node-id": "289:64",
        children: /* @__PURE__ */ jsxs("div", {
          className: "absolute contents left-[58.06px] top-[7259.08px]",
          "data-node-id": "289:55",
          children: [
            /* @__PURE__ */ jsx("div", {
              className:
                "absolute bg-white h-[42.329px] left-[58.06px] rounded-[7.529px] top-[7259.66px] w-[419.593px]",
              "data-node-id": "289:56",
            }),
            /* @__PURE__ */ jsx("div", {
              className:
                "absolute flex h-[10.464px] items-center justify-center left-[456.72px] top-[7275.83px] w-0",
              "data-node-id": "289:61",
              children: /* @__PURE__ */ jsx("div", {
                className: "flex-none rotate-90",
                children: /* @__PURE__ */ jsx("div", {
                  className: "h-0 relative w-[10.464px]",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "absolute inset-[-0.47px_0]",
                    children: /* @__PURE__ */ jsx("img", {
                      alt: "",
                      "aria-hidden": "true",
                      className: "block max-w-none size-full",
                      src: imgLine47,
                    }),
                  }),
                }),
              }),
            }),
            /* @__PURE__ */ jsx("p", {
              className:
                "[word-break:break-word] absolute font-['Poppins:SemiBold'] h-[22.881px] leading-[37.647px] left-[73.75px] not-italic text-[15.059px] text-black top-[7259.08px] tracking-[-0.9035px] w-[305.539px]",
              "data-node-id": "289:57",
              children: "How can HRWala.net help me find a job?",
            }),
            /* @__PURE__ */ jsx("div", {
              className: "absolute h-0 left-[451.49px] top-[7281.51px] w-[10.464px]",
              "data-node-id": "289:59",
              children: /* @__PURE__ */ jsx("div", {
                className: "absolute inset-[-0.94px_0_0_0]",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "block max-w-none size-full",
                  src: imgLine48,
                }),
              }),
            }),
          ],
        }),
      }),
      /* @__PURE__ */ jsx("div", {
        className: "absolute contents left-[57.12px] top-[7258.14px]",
        "data-node-id": "289:65",
        children: /* @__PURE__ */ jsxs("div", {
          className: "absolute contents left-[58.06px] top-[7259.08px]",
          "data-node-id": "289:66",
          children: [
            /* @__PURE__ */ jsx("div", {
              className:
                "absolute bg-white h-[42.329px] left-[58.06px] rounded-[7.529px] top-[7259.66px] w-[479.235px]",
              "data-node-id": "289:67",
            }),
            /* @__PURE__ */ jsx("div", {
              className:
                "absolute flex h-[10.464px] items-center justify-center left-[513.39px] top-[7275.83px] w-0",
              "data-node-id": "289:68",
              children: /* @__PURE__ */ jsx("div", {
                className: "flex-none rotate-90",
                children: /* @__PURE__ */ jsx("div", {
                  className: "h-0 relative w-[10.464px]",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "absolute inset-[-0.47px_0]",
                    children: /* @__PURE__ */ jsx("img", {
                      alt: "",
                      "aria-hidden": "true",
                      className: "block max-w-none size-full",
                      src: imgLine49,
                    }),
                  }),
                }),
              }),
            }),
            /* @__PURE__ */ jsx("p", {
              className:
                "[word-break:break-word] absolute font-['Poppins:SemiBold'] h-[23.02px] leading-[37.647px] left-[75.99px] not-italic text-[15.059px] text-black top-[7259.08px] tracking-[-0.9035px] w-[418.285px]",
              "data-node-id": "289:69",
              children: "Can employers use HRWala.net for recruitment?",
            }),
            /* @__PURE__ */ jsx("div", {
              className: "absolute h-0 left-[507.42px] top-[7281.51px] w-[11.951px]",
              "data-node-id": "289:70",
              children: /* @__PURE__ */ jsx("div", {
                className: "absolute inset-[-0.94px_0_0_0]",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "block max-w-none size-full",
                  src: imgLine46,
                }),
              }),
            }),
          ],
        }),
      }),
      /* @__PURE__ */ jsx("div", {
        className: "absolute contents left-[57.12px] top-[7305.23px]",
        "data-node-id": "289:77",
        children: /* @__PURE__ */ jsxs("div", {
          className: "absolute contents left-[58.06px] top-[7306.17px]",
          "data-node-id": "289:78",
          children: [
            /* @__PURE__ */ jsx("div", {
              className:
                "absolute bg-white h-[42.329px] left-[58.06px] rounded-[7.529px] top-[7306.74px] w-[479.235px]",
              "data-node-id": "289:79",
            }),
            /* @__PURE__ */ jsx("div", {
              className:
                "absolute flex h-[10.464px] items-center justify-center left-[513.39px] top-[7322.91px] w-0",
              "data-node-id": "289:80",
              children: /* @__PURE__ */ jsx("div", {
                className: "flex-none rotate-90",
                children: /* @__PURE__ */ jsx("div", {
                  className: "h-0 relative w-[10.464px]",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "absolute inset-[-0.47px_0]",
                    children: /* @__PURE__ */ jsx("img", {
                      alt: "",
                      "aria-hidden": "true",
                      className: "block max-w-none size-full",
                      src: imgLine49,
                    }),
                  }),
                }),
              }),
            }),
            /* @__PURE__ */ jsx("p", {
              className:
                "[word-break:break-word] absolute font-['Poppins:SemiBold'] h-[23.02px] leading-[37.647px] left-[75.99px] not-italic text-[15.059px] text-black top-[7306.17px] tracking-[-0.9035px] w-[424.261px]",
              "data-node-id": "289:81",
              children: "What HR services does HRWala.net offer?",
            }),
            /* @__PURE__ */ jsx("div", {
              className: "absolute h-0 left-[507.42px] top-[7328.6px] w-[11.951px]",
              "data-node-id": "289:82",
              children: /* @__PURE__ */ jsx("div", {
                className: "absolute inset-[-0.94px_0_0_0]",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "block max-w-none size-full",
                  src: imgLine46,
                }),
              }),
            }),
          ],
        }),
      }),
      /* @__PURE__ */ jsx("div", {
        className: "absolute contents left-[57.12px] top-[7352.32px]",
        "data-node-id": "289:90",
        children: /* @__PURE__ */ jsxs("div", {
          className: "absolute contents left-[58.06px] top-[7353.26px]",
          "data-node-id": "289:91",
          children: [
            /* @__PURE__ */ jsx("div", {
              className:
                "absolute bg-white h-[42.329px] left-[58.06px] rounded-[7.529px] top-[7353.83px] w-[479.235px]",
              "data-node-id": "289:92",
            }),
            /* @__PURE__ */ jsx("div", {
              className:
                "absolute flex h-[10.464px] items-center justify-center left-[513.39px] top-[7370px] w-0",
              "data-node-id": "289:93",
              children: /* @__PURE__ */ jsx("div", {
                className: "flex-none rotate-90",
                children: /* @__PURE__ */ jsx("div", {
                  className: "h-0 relative w-[10.464px]",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "absolute inset-[-0.47px_0]",
                    children: /* @__PURE__ */ jsx("img", {
                      alt: "",
                      "aria-hidden": "true",
                      className: "block max-w-none size-full",
                      src: imgLine49,
                    }),
                  }),
                }),
              }),
            }),
            /* @__PURE__ */ jsx("p", {
              className:
                "[word-break:break-word] absolute font-['Poppins:SemiBold'] h-[23.02px] leading-[37.647px] left-[75.99px] not-italic text-[13.176px] text-black top-[7353.26px] tracking-[-0.7906px] w-[443.382px]",
              "data-node-id": "289:94",
              children: "How can I get information about professional certifications?",
            }),
            /* @__PURE__ */ jsx("div", {
              className: "absolute h-0 left-[507.42px] top-[7375.68px] w-[11.951px]",
              "data-node-id": "289:95",
              children: /* @__PURE__ */ jsx("div", {
                className: "absolute inset-[-0.94px_0_0_0]",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "block max-w-none size-full",
                  src: imgLine46,
                }),
              }),
            }),
          ],
        }),
      }),
      /* @__PURE__ */ jsx("div", {
        className:
          "absolute bg-[#0144ab] h-[251px] left-[22.06px] rounded-[16.941px] top-[7469.06px] w-[1380px]",
        "data-node-id": "296:2",
      }),
      /* @__PURE__ */ jsx("div", {
        className:
          "absolute bg-[#4376c3] h-[33.882px] left-[901.35px] rounded-[16.941px] top-[7559px] w-[278.588px]",
        "data-node-id": "299:37",
      }),
      /* @__PURE__ */ jsxs("p", {
        className:
          "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[50.824px] leading-[0] left-[908.88px] not-italic text-[0px] text-black top-[calc(50%+3845.29px)] tracking-[-1.2047px] w-[478.118px] whitespace-pre-wrap",
        dir: "auto",
        "data-node-id": "299:35",
        children: [
          /* @__PURE__ */ jsx("span", {
            className: "leading-[normal] text-[#f6ac04] text-[30.118px]",
            children: `Subscribe to our  Newsletter`,
          }),
          /* @__PURE__ */ jsx("span", {
            className: "leading-[normal] text-[30.118px]",
            children: ` `,
          }),
        ],
      }),
      /* @__PURE__ */ jsx(NewsletterForm, {}),
      /* @__PURE__ */ jsx("p", {
        className:
          "[word-break:break-word] absolute font-['Poppins:Medium'] h-[98.824px] leading-[19.765px] left-[63.71px] not-italic text-[#eaeaea] text-[11.294px] text-justify top-[7559px] tracking-[-0.2259px] w-[322.824px]",
        "data-node-id": "299:5",
        children:
          "HRWala.net brings together talent, opportunities, and innovative HR solutions on one platform. We empower professionals to advance their careers and support organizations in building stronger, more capable teams.",
      }),
      /* @__PURE__ */ jsx("a", {
        href: "#home",
        "aria-label": "HRWala home",
        className:
          "absolute h-[44.235px] left-[63.71px] top-[7506.29px] w-[152.975px] design-footer-logo",
        "data-node-id": "297:4",
        "data-name": "HRWala-full-white-gold 1",
        children: /* @__PURE__ */ jsx("img", {
          alt: "HRwala.net logo",
          className: "absolute inset-0 max-w-none object-cover pointer-events-none size-full",
          src: imgHrWalaFullWhiteGold1,
        }),
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "absolute contents left-[63.71px] top-[7657.82px]",
        "data-node-id": "299:20",
        children: [
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[64.65px] top-[7658.76px] w-[1286.588px]",
            "data-node-id": "299:7",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-0.94px_0_0_0]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine50,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Medium'] justify-center leading-[0] left-[calc(50%-12.06px)] not-italic text-[12.235px] text-center text-white top-[7678.18px] tracking-[-0.2447px] w-[258.824px]",
            "data-node-id": "299:19",
            children: /* @__PURE__ */ jsxs("p", {
              className: "leading-[19.765px]",
              children: [
                "© ",
                /* @__PURE__ */ new Date().getFullYear(),
                " HRwala.net. All rights reserved.",
              ],
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("div", {
        className:
          "[word-break:break-word] absolute contents leading-[19.765px] left-[525.82px] not-italic text-justify top-[7509.12px] whitespace-nowrap",
        "data-node-id": "299:25",
        children: [
          /* @__PURE__ */ jsx("a", {
            href: "#home",
            className:
              "absolute font-['Poppins:Medium'] left-[526.76px] text-[11.294px] text-white top-[7538.29px] tracking-[-0.2259px] design-footer-link",
            "data-node-id": "299:22",
            children: "Discover",
          }),
          /* @__PURE__ */ jsx("a", {
            href: "https://www.hrwala.net/job-portal",
            className:
              "absolute font-['Poppins:Medium'] left-[526.76px] text-[11.294px] text-white top-[7566.53px] tracking-[-0.2259px] design-footer-link",
            "data-node-id": "299:23",
            children: "Job Portal",
          }),
          /* @__PURE__ */ jsx("a", {
            href: "#software",
            className:
              "absolute font-['Poppins:Medium'] left-[526.76px] text-[11.294px] text-white top-[7593.82px] tracking-[-0.2259px] design-footer-link",
            "data-node-id": "299:24",
            children: "HRWala Software",
          }),
          /* @__PURE__ */ jsx("a", {
            href: "#certifications",
            className:
              "absolute font-['Poppins:Medium'] left-[526.76px] text-[11.294px] text-white top-[7621.12px] tracking-[-0.2259px] design-footer-link",
            "data-node-id": "299:34",
            children: "Certifications",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "absolute font-['Poppins:ExtraBold'] left-[526.76px] text-[#f6ac04] text-[17.882px] top-[7510.06px] tracking-[-0.3576px]",
            "data-node-id": "299:21",
            children: "Explore",
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("div", {
        className:
          "[word-break:break-word] absolute contents leading-[19.765px] left-[709.35px] not-italic text-justify top-[7513.82px] whitespace-nowrap",
        "data-node-id": "299:27",
        children: [
          /* @__PURE__ */ jsx("a", {
            href: "tel:+923008523878",
            className:
              "absolute font-['Poppins:Medium'] left-[710.29px] text-[11.294px] text-white top-[7543px] tracking-[-0.2259px] design-footer-link",
            "data-node-id": "299:28",
            children: "+92 300 8523878",
          }),
          /* @__PURE__ */ jsx("a", {
            href: "tel:+923055243737",
            className:
              "absolute font-['Poppins:Medium'] left-[710.29px] text-[11.294px] text-white top-[7571.24px] tracking-[-0.2259px] design-footer-link",
            "data-node-id": "299:29",
            children: "+92 305 5243737",
          }),
          /* @__PURE__ */ jsx("a", {
            href: "mailto:hello@hrwala.net",
            className:
              "absolute font-['Poppins:Medium'] left-[710.29px] text-[11.294px] text-white top-[7598.53px] tracking-[-0.2259px] design-footer-link",
            "data-node-id": "299:30",
            children: "hello@hrwala.net",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "absolute font-['Poppins:ExtraBold'] left-[710.29px] text-[#f6ac04] text-[17.882px] top-[7514.76px] tracking-[-0.3576px]",
            "data-node-id": "299:31",
            children: "Contact",
          }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className:
          "absolute flex h-[96.941px] items-center justify-center left-[445.82px] top-[7522.29px] w-0",
        "data-node-id": "299:26",
        children: /* @__PURE__ */ jsx("div", {
          className: "flex-none rotate-90",
          children: /* @__PURE__ */ jsx("div", {
            className: "h-0 relative w-[96.941px]",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-1.88px_0_0_0]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine51,
              }),
            }),
          }),
        }),
      }),
      /* @__PURE__ */ jsx("div", {
        className:
          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-center leading-[0] left-[923.94px] not-italic text-[12.235px] text-white top-[7574.59px] tracking-[-0.7341px] w-[175.059px]",
        "data-node-id": "299:38",
        children: /* @__PURE__ */ jsx("p", {
          className: "leading-[normal]",
          dir: "auto",
          children: "Enter your email",
        }),
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "absolute contents left-[1186.53px] top-[7559px]",
        "data-node-id": "299:61",
        children: [
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-[#f6ac04] h-[36.706px] left-[1187.47px] rounded-[16.941px] top-[7559.94px] w-[127.059px]",
            "data-node-id": "299:40",
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Bold'] justify-center leading-[0] left-[1250.79px] not-italic text-[14px] text-center text-white top-[7578.35px] tracking-[-0.7341px] whitespace-nowrap",
            "data-node-id": "299:41",
            children: /* @__PURE__ */ jsx("p", {
              className: "leading-[normal]",
              children: "Subscribe",
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsx(NewsletterForm, {}),
      /* @__PURE__ */ jsxs("div", {
        id: "software",
        className: "absolute contents left-[25.65px] top-[2898.06px]",
        "data-node-id": "524:746",
        children: [
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[26.59px] top-[2899px]",
            "data-node-id": "207:34",
            children: [
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[1040.941px] left-[26.59px] top-[2899px] w-[1385.412px]",
                "data-node-id": "207:35",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgRectangle3,
                }),
              }),
              /* @__PURE__ */ jsxs("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[47.677px] leading-[0] left-[94.47px] not-italic text-[0px] text-black top-[calc(50%-298px)] tracking-[-2.2588px] w-[231.529px]",
                "data-node-id": "228:236",
                children: [
                  /* @__PURE__ */ jsx("span", {
                    className: "leading-[normal] text-[#f6ac04] text-[37.647px]",
                    children: "Top",
                  }),
                  /* @__PURE__ */ jsx("span", {
                    className: "leading-[normal] text-[37.647px]",
                    children: ` `,
                  }),
                  /* @__PURE__ */ jsx("span", {
                    className: "leading-[normal] text-[#0144ab] text-[37.647px]",
                    children: "Modules",
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['PoetsenOne:Regular'] h-[39.463px] leading-[normal] left-[89.76px] not-italic text-[#0144ab] text-[30.118px] top-[3057.12px] tracking-[-0.6024px] w-[728.471px]",
                "data-node-id": "224:22",
                children: "Future HR will be shaped by Technology",
              }),
              /* @__PURE__ */ jsxs("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[72.693px] leading-[0] left-[93.53px] not-italic text-[#0144ab] text-[52.706px] top-[2947.2px] tracking-[-1.0541px] w-[468.706px]",
                "data-node-id": "207:36",
                children: [
                  /* @__PURE__ */ jsx("span", {
                    className: "leading-[normal] text-[#f6ac04]",
                    children: "HRwala",
                  }),
                  /* @__PURE__ */ jsx("span", {
                    className: "leading-[normal]",
                    children: ` Software`,
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[43.364px] left-[395.38px] top-[3361.35px] w-[51.362px]",
                "data-node-id": "224:4",
                "data-name": "charm:notes-tick",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[69.512px] leading-[19.765px] left-[93.53px] not-italic text-[#757575] text-[15.059px] text-justify top-[3102.72px] tracking-[-0.3012px] w-[580.706px]",
                "data-node-id": "224:24",
                children:
                  "HRwala brings employee records, onboarding, attendance, payroll and performance into one organised platform—so every HR process has a clear place and a smoother flow.",
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "hr-module-grid absolute contents",
            "data-node-id": "228:235",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "hr-module-card absolute contents left-[87.88px] top-[3443.94px]",
                "data-node-id": "228:103",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-white h-[134.827px] left-[87.88px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[3443.94px] w-[302.118px]",
                    "data-node-id": "228:104",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[14.044px] leading-[normal] left-[107.65px] not-italic text-[12.235px] text-black text-justify top-[3468.52px] tracking-[-0.2447px] w-[71.529px]",
                    "data-node-id": "228:105",
                    children: "01 / Finance",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Bold'] h-[23.173px] leading-[normal] left-[107.65px] not-italic text-[#0144ab] text-[20.706px] top-[3491px] tracking-[-0.4141px] w-[264px] whitespace-nowrap",
                    "data-node-id": "228:106",
                    children: "Budgeting",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[28.089px] leading-[normal] left-[107.65px] not-italic text-[#757575] text-[12.235px] text-justify top-[3523.94px] tracking-[-0.2447px] w-[247.529px]",
                    "data-node-id": "228:107",
                    children:
                      "Map workforce budgets, departmental allocations and planned employee costs.",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[3.511px] left-[175.88px] top-[3444.64px] w-[208px]",
                    "data-node-id": "228:109",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-40.2%_-0.68%_-40.21%_-0.68%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine6,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute flex h-[5.55px] items-center justify-center left-[90.71px] top-[3444.64px] w-[83.765px]",
                    "data-node-id": "228:110",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "-scale-y-100 flex-none rotate-180",
                      children: /* @__PURE__ */ jsx("div", {
                        className: "h-[5.55px] relative w-[83.765px]",
                        children: /* @__PURE__ */ jsx("div", {
                          className: "absolute inset-[-25.44%_-1.69%]",
                          children: /* @__PURE__ */ jsx("img", {
                            alt: "",
                            "aria-hidden": "true",
                            className: "block max-w-none size-full",
                            src: imgLine7,
                          }),
                        }),
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "hr-module-card absolute contents left-[410.71px] top-[3443.94px]",
                "data-node-id": "228:111",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-white h-[134.827px] left-[410.71px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[3443.94px] w-[302.118px]",
                    "data-node-id": "228:112",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[14.044px] leading-[normal] left-[430.47px] not-italic text-[12.235px] text-black text-justify top-[3468.52px] tracking-[-0.2447px] w-[66.824px]",
                    "data-node-id": "228:113",
                    children: "02 / People",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Bold'] h-[23.173px] leading-[normal] left-[430.47px] not-italic text-[#0144ab] text-[20.706px] top-[3491px] tracking-[-0.4141px] w-[264px] whitespace-nowrap",
                    "data-node-id": "228:114",
                    children: "Talent Acquisition",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[28.089px] leading-[normal] left-[430.47px] not-italic text-[#757575] text-[12.235px] text-justify top-[3523.94px] tracking-[-0.2447px] w-[247.529px]",
                    "data-node-id": "228:115",
                    children:
                      "Organise vacancies, candidate pipelines and hiring stages in one place.",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[3.511px] left-[498.71px] top-[3444.64px] w-[208px]",
                    "data-node-id": "228:117",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-40.2%_-0.68%_-40.21%_-0.68%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine6,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute flex h-[5.55px] items-center justify-center left-[413.53px] top-[3444.64px] w-[83.765px]",
                    "data-node-id": "228:118",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "-scale-y-100 flex-none rotate-180",
                      children: /* @__PURE__ */ jsx("div", {
                        className: "h-[5.55px] relative w-[83.765px]",
                        children: /* @__PURE__ */ jsx("div", {
                          className: "absolute inset-[-25.44%_-1.69%]",
                          children: /* @__PURE__ */ jsx("img", {
                            alt: "",
                            "aria-hidden": "true",
                            className: "block max-w-none size-full",
                            src: imgLine7,
                          }),
                        }),
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "hr-module-card absolute contents left-[742.94px] top-[3443.94px]",
                "data-node-id": "228:119",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-white h-[134.827px] left-[742.94px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[3443.94px] w-[302.118px]",
                    "data-node-id": "228:120",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[14.044px] leading-[normal] left-[762.71px] not-italic text-[12.235px] text-black text-justify top-[3468.52px] tracking-[-0.2447px] w-[67.765px]",
                    "data-node-id": "228:121",
                    children: "03 / People",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Bold'] h-[23.173px] leading-[normal] left-[762.71px] not-italic text-[#0144ab] text-[20.706px] top-[3491px] tracking-[-0.4141px] w-[264px] whitespace-nowrap",
                    "data-node-id": "228:122",
                    children: "On-boarding",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[23.876px] leading-[normal] left-[762.71px] not-italic text-[#757575] text-[10.353px] text-justify top-[3523.94px] tracking-[-0.2071px] w-[247.529px]",
                    "data-node-id": "228:123",
                    children:
                      "Coordinate joining tasks, documentation and an organised welcome for new employees.",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[3.511px] left-[830.94px] top-[3444.64px] w-[208px]",
                    "data-node-id": "228:125",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-40.2%_-0.68%_-40.21%_-0.68%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine6,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute flex h-[5.55px] items-center justify-center left-[745.76px] top-[3444.64px] w-[83.765px]",
                    "data-node-id": "228:126",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "-scale-y-100 flex-none rotate-180",
                      children: /* @__PURE__ */ jsx("div", {
                        className: "h-[5.55px] relative w-[83.765px]",
                        children: /* @__PURE__ */ jsx("div", {
                          className: "absolute inset-[-25.44%_-1.69%]",
                          children: /* @__PURE__ */ jsx("img", {
                            alt: "",
                            "aria-hidden": "true",
                            className: "block max-w-none size-full",
                            src: imgLine7,
                          }),
                        }),
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "hr-module-card absolute contents left-[1066.71px] top-[3444.64px]",
                "data-node-id": "228:127",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-white h-[134.827px] left-[1066.71px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[3444.64px] w-[302.118px]",
                    "data-node-id": "228:128",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[14.044px] leading-[normal] left-[1086.47px] not-italic text-[12.235px] text-black text-justify top-[3469.22px] tracking-[-0.2447px] w-[94.118px]",
                    "data-node-id": "228:129",
                    children: "04 / Operations",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Bold'] h-[20.122px] leading-[normal] left-[1086.47px] not-italic text-[#0144ab] text-[20.706px] top-[3491.92px] tracking-[-0.4141px] w-[264px] whitespace-nowrap",
                    "data-node-id": "228:130",
                    children: `Leaves & Attendance`,
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[25.28px] leading-[normal] left-[1086.47px] not-italic text-[#757575] text-[11.294px] text-justify top-[3524.64px] tracking-[-0.2259px] w-[247.529px]",
                    dir: "auto",
                    "data-node-id": "228:131",
                    children:
                      "View attendance, manage leave requests and simplify approval workflows.",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[3.511px] left-[1154.71px] top-[3445.35px] w-[208px]",
                    "data-node-id": "228:133",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-40.2%_-0.68%_-40.21%_-0.68%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine6,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute flex h-[5.55px] items-center justify-center left-[1069.53px] top-[3445.35px] w-[83.765px]",
                    "data-node-id": "228:134",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "-scale-y-100 flex-none rotate-180",
                      children: /* @__PURE__ */ jsx("div", {
                        className: "h-[5.55px] relative w-[83.765px]",
                        children: /* @__PURE__ */ jsx("div", {
                          className: "absolute inset-[-25.44%_-1.69%]",
                          children: /* @__PURE__ */ jsx("img", {
                            alt: "",
                            "aria-hidden": "true",
                            className: "block max-w-none size-full",
                            src: imgLine7,
                          }),
                        }),
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "hr-module-card absolute contents left-[87.88px] top-[3604.23px]",
                "data-node-id": "228:137",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-white h-[134.827px] left-[87.88px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[3604.23px] w-[302.118px]",
                    "data-node-id": "228:138",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[13.683px] leading-[normal] left-[107.65px] not-italic text-[12.235px] text-black text-justify top-[3628.93px] tracking-[-0.2447px] w-[79.059px]",
                    "data-node-id": "228:139",
                    children: "05 / Finance",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Bold'] h-[23.173px] leading-[normal] left-[107.65px] not-italic text-[#0144ab] text-[20.706px] top-[3648.31px] tracking-[-0.4141px] w-[264px] whitespace-nowrap",
                    "data-node-id": "228:140",
                    children: "Payroll",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[28.089px] leading-[normal] left-[107.65px] not-italic text-[#757575] text-[12.235px] text-justify top-[3685.82px] tracking-[-0.2447px] w-[247.529px]",
                    "data-node-id": "228:141",
                    children: "Prepare payroll inputs, salary components and payslip workflows.",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[3.511px] left-[175.88px] top-[3604.93px] w-[208px]",
                    "data-node-id": "228:143",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-40.2%_-0.68%_-40.21%_-0.68%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine6,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute flex h-[5.55px] items-center justify-center left-[90.71px] top-[3604.93px] w-[83.765px]",
                    "data-node-id": "228:144",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "-scale-y-100 flex-none rotate-180",
                      children: /* @__PURE__ */ jsx("div", {
                        className: "h-[5.55px] relative w-[83.765px]",
                        children: /* @__PURE__ */ jsx("div", {
                          className: "absolute inset-[-25.44%_-1.69%]",
                          children: /* @__PURE__ */ jsx("img", {
                            alt: "",
                            "aria-hidden": "true",
                            className: "block max-w-none size-full",
                            src: imgLine7,
                          }),
                        }),
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "hr-module-card absolute contents left-[410.71px] top-[3604.23px]",
                "data-node-id": "228:145",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-white h-[134.827px] left-[410.71px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[3604.23px] w-[302.118px]",
                    "data-node-id": "228:146",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[13.683px] leading-[normal] left-[430.47px] not-italic text-[12.235px] text-black text-justify top-[3628.93px] tracking-[-0.2447px] w-[75.294px]",
                    "data-node-id": "228:147",
                    children: "06 / People",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Bold'] h-[19.317px] leading-[normal] left-[430.47px] not-italic text-[#0144ab] text-[20.706px] top-[3648.18px] tracking-[-0.4141px] w-[264px] whitespace-nowrap",
                    "data-node-id": "228:148",
                    children: "Employee Dashboard",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[23.876px] leading-[normal] left-[430.47px] not-italic text-[#757575] text-[10.353px] text-justify top-[3685.82px] tracking-[-0.2071px] w-[247.529px]",
                    "data-node-id": "228:149",
                    children:
                      "Give employees a clear view of their information, requests and everyday HR tasks.",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[3.511px] left-[498.71px] top-[3604.93px] w-[208px]",
                    "data-node-id": "228:151",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-40.2%_-0.68%_-40.21%_-0.68%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine6,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute flex h-[5.55px] items-center justify-center left-[413.53px] top-[3604.93px] w-[83.765px]",
                    "data-node-id": "228:152",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "-scale-y-100 flex-none rotate-180",
                      children: /* @__PURE__ */ jsx("div", {
                        className: "h-[5.55px] relative w-[83.765px]",
                        children: /* @__PURE__ */ jsx("div", {
                          className: "absolute inset-[-25.44%_-1.69%]",
                          children: /* @__PURE__ */ jsx("img", {
                            alt: "",
                            "aria-hidden": "true",
                            className: "block max-w-none size-full",
                            src: imgLine7,
                          }),
                        }),
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "hr-module-card absolute contents left-[740.12px] top-[3604.93px]",
                "data-node-id": "228:153",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-white h-[134.827px] left-[740.12px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[3604.93px] w-[302.118px]",
                    "data-node-id": "228:154",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[14.044px] leading-[normal] left-[759.88px] not-italic text-[12.235px] text-black text-justify top-[3629.51px] tracking-[-0.2447px] w-[93.176px]",
                    "data-node-id": "228:155",
                    children: "07 / Operations",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Bold'] h-[23.173px] leading-[normal] left-[759.88px] not-italic text-[#0144ab] text-[20.706px] top-[3649.01px] tracking-[-0.4141px] w-[264px] whitespace-nowrap",
                    "data-node-id": "228:156",
                    children: "Separation",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[25.28px] leading-[normal] left-[759.88px] not-italic text-[#757575] text-[11.294px] text-justify top-[3686.53px] tracking-[-0.2259px] w-[247.529px]",
                    "data-node-id": "228:157",
                    children:
                      "Coordinate exit requests, clearance activities and off-boarding documentation.",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[3.511px] left-[828.12px] top-[3605.63px] w-[208px]",
                    "data-node-id": "228:159",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-40.2%_-0.68%_-40.21%_-0.68%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine6,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute flex h-[5.55px] items-center justify-center left-[742.94px] top-[3605.63px] w-[83.765px]",
                    "data-node-id": "228:160",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "-scale-y-100 flex-none rotate-180",
                      children: /* @__PURE__ */ jsx("div", {
                        className: "h-[5.55px] relative w-[83.765px]",
                        children: /* @__PURE__ */ jsx("div", {
                          className: "absolute inset-[-25.44%_-1.69%]",
                          children: /* @__PURE__ */ jsx("img", {
                            alt: "",
                            "aria-hidden": "true",
                            className: "block max-w-none size-full",
                            src: imgLine7,
                          }),
                        }),
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "hr-module-card absolute contents left-[1066.71px] top-[3604.93px]",
                "data-node-id": "228:161",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-white h-[134.827px] left-[1066.71px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[3604.93px] w-[302.118px]",
                    "data-node-id": "228:162",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[14.044px] leading-[normal] left-[1086.47px] not-italic text-[12.235px] text-black text-justify top-[3629.51px] tracking-[-0.2447px] w-[74.353px]",
                    "data-node-id": "228:163",
                    children: "08 / Finance",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Bold'] h-[23.173px] leading-[normal] left-[1086.47px] not-italic text-[#0144ab] text-[20.706px] top-[3649.01px] tracking-[-0.4141px] w-[264px] whitespace-nowrap",
                    "data-node-id": "228:164",
                    children: "Employee Benefits",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[28.089px] leading-[normal] left-[1086.47px] not-italic text-[#757575] text-[12.235px] text-justify top-[3686.53px] tracking-[-0.2447px] w-[247.529px]",
                    dir: "auto",
                    "data-node-id": "228:165",
                    children:
                      "Organise benefit records and employee entitlements with a consistent process.",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[3.511px] left-[1154.71px] top-[3605.63px] w-[208px]",
                    "data-node-id": "228:167",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-40.2%_-0.68%_-40.21%_-0.68%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine6,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute flex h-[5.55px] items-center justify-center left-[1069.53px] top-[3605.63px] w-[83.765px]",
                    "data-node-id": "228:168",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "-scale-y-100 flex-none rotate-180",
                      children: /* @__PURE__ */ jsx("div", {
                        className: "h-[5.55px] relative w-[83.765px]",
                        children: /* @__PURE__ */ jsx("div", {
                          className: "absolute inset-[-25.44%_-1.69%]",
                          children: /* @__PURE__ */ jsx("img", {
                            alt: "",
                            "aria-hidden": "true",
                            className: "block max-w-none size-full",
                            src: imgLine7,
                          }),
                        }),
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "hr-module-card absolute contents left-[88.29px] top-[3764.88px]",
                "data-node-id": "228:203",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-white h-[135.529px] left-[88.29px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[3764.88px] w-[302.118px]",
                    "data-node-id": "228:204",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[14.307px] leading-[normal] left-[108.06px] not-italic text-[12.235px] text-black text-justify top-[3789.04px] tracking-[-0.2447px] w-[79.059px]",
                    "data-node-id": "228:205",
                    children: "09 / Growth",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Bold'] h-[23.051px] leading-[normal] left-[108.06px] not-italic text-[#0144ab] text-[20.706px] top-[3809.12px] tracking-[-0.4141px] w-[264px] whitespace-nowrap",
                    "data-node-id": "228:206",
                    children: "360° Performance",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[24.965px] leading-[normal] left-[108.06px] not-italic text-[#757575] text-[11.294px] text-justify top-[3844.88px] tracking-[-0.2259px] w-[247.529px]",
                    "data-node-id": "228:207",
                    children:
                      "Structure goals and feedback from multiple perspectives to support development.",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[3.467px] left-[176.29px] top-[3765.58px] w-[208px]",
                    "data-node-id": "228:209",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-40.7%_-0.68%_-40.72%_-0.68%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine8,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute flex h-[5.48px] items-center justify-center left-[91.12px] top-[3765.58px] w-[83.765px]",
                    "data-node-id": "228:210",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "-scale-y-100 flex-none rotate-180",
                      children: /* @__PURE__ */ jsx("div", {
                        className: "h-[5.48px] relative w-[83.765px]",
                        children: /* @__PURE__ */ jsx("div", {
                          className: "absolute inset-[-25.76%_-1.69%_-25.77%_-1.69%]",
                          children: /* @__PURE__ */ jsx("img", {
                            alt: "",
                            "aria-hidden": "true",
                            className: "block max-w-none size-full",
                            src: imgLine9,
                          }),
                        }),
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "hr-module-card absolute contents left-[410.29px] top-[3764.88px]",
                "data-node-id": "228:211",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-white h-[133.149px] left-[410.29px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[3764.88px] w-[302.118px]",
                    "data-node-id": "228:212",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[13.87px] leading-[normal] left-[430.06px] not-italic text-[12.235px] text-black text-justify top-[3789.15px] tracking-[-0.2447px] w-[93.176px]",
                    "data-node-id": "228:213",
                    children: "10 / Operations",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Bold'] h-[22.885px] leading-[normal] left-[430.06px] not-italic text-[#0144ab] text-[20.706px] top-[3809.49px] tracking-[-0.4141px] w-[264px] whitespace-nowrap",
                    "data-node-id": "228:214",
                    children: "HR Dashboards",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[27.739px] leading-[normal] left-[430.06px] not-italic text-[#757575] text-[12.235px] text-justify top-[3844.88px] tracking-[-0.2447px] w-[247.529px]",
                    "data-node-id": "228:215",
                    children: "Bring key workforce information together for clearer HR reporting.",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[3.467px] left-[498.29px] top-[3765.58px] w-[208px]",
                    "data-node-id": "228:217",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-40.7%_-0.68%_-40.72%_-0.68%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine8,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute flex h-[5.48px] items-center justify-center left-[413.12px] top-[3765.58px] w-[83.765px]",
                    "data-node-id": "228:218",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "-scale-y-100 flex-none rotate-180",
                      children: /* @__PURE__ */ jsx("div", {
                        className: "h-[5.48px] relative w-[83.765px]",
                        children: /* @__PURE__ */ jsx("div", {
                          className: "absolute inset-[-25.76%_-1.69%_-25.77%_-1.69%]",
                          children: /* @__PURE__ */ jsx("img", {
                            alt: "",
                            "aria-hidden": "true",
                            className: "block max-w-none size-full",
                            src: imgLine9,
                          }),
                        }),
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "hr-module-card absolute contents left-[740.29px] top-[3765.58px]",
                "data-node-id": "228:219",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-white h-[133.149px] left-[740.29px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[3765.58px] w-[302.118px]",
                    "data-node-id": "228:220",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[13.87px] leading-[normal] left-[760.06px] not-italic text-[12.235px] text-black text-justify top-[3789.85px] tracking-[-0.2447px] w-[70.588px]",
                    "data-node-id": "228:221",
                    children: "11 / Growth",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Bold'] h-[22.885px] leading-[normal] left-[760.06px] not-italic text-[#0144ab] text-[20.706px] top-[3810.19px] tracking-[-0.4141px] w-[264px] whitespace-nowrap",
                    "data-node-id": "228:222",
                    children: "E-Learning",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[27.739px] leading-[normal] left-[760.06px] not-italic text-[#757575] text-[12.235px] text-justify top-[3845.58px] tracking-[-0.2447px] w-[247.529px]",
                    "data-node-id": "228:223",
                    children:
                      "Organise learning resources and track employee development activities.",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[3.467px] left-[828.29px] top-[3766.27px] w-[208px]",
                    "data-node-id": "228:225",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-40.7%_-0.68%_-40.72%_-0.68%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine8,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute flex h-[5.48px] items-center justify-center left-[743.12px] top-[3766.27px] w-[83.765px]",
                    "data-node-id": "228:226",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "-scale-y-100 flex-none rotate-180",
                      children: /* @__PURE__ */ jsx("div", {
                        className: "h-[5.48px] relative w-[83.765px]",
                        children: /* @__PURE__ */ jsx("div", {
                          className: "absolute inset-[-25.76%_-1.69%_-25.77%_-1.69%]",
                          children: /* @__PURE__ */ jsx("img", {
                            alt: "",
                            "aria-hidden": "true",
                            className: "block max-w-none size-full",
                            src: imgLine9,
                          }),
                        }),
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "hr-module-card absolute contents left-[1067.29px] top-[3765.58px]",
                "data-node-id": "228:227",
                children: [
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute bg-white h-[133.149px] left-[1067.29px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[3765.58px] w-[302.118px]",
                    "data-node-id": "228:228",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[13.87px] leading-[normal] left-[1087.06px] not-italic text-[12.235px] text-black text-justify top-[3789.85px] tracking-[-0.2447px] w-[94.118px]",
                    "data-node-id": "228:229",
                    children: "12 / Operations",
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Bold'] h-[22.885px] leading-[normal] left-[1087.06px] not-italic text-[#0144ab] text-[20.706px] top-[3810.19px] tracking-[-0.4141px] w-[264px] whitespace-nowrap",
                    "data-node-id": "228:230",
                    children: `Discipline & Policies`,
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className:
                      "[word-break:break-word] absolute font-['Poppins:Medium'] h-[27.739px] leading-[normal] left-[1087.06px] not-italic text-[#757575] text-[12.235px] text-justify top-[3845.58px] tracking-[-0.2447px] w-[247.529px]",
                    dir: "auto",
                    "data-node-id": "228:231",
                    children:
                      "Maintain policy resources and structured records for disciplinary processes.",
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[3.467px] left-[1155.29px] top-[3766.27px] w-[208px]",
                    "data-node-id": "228:233",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-40.7%_-0.68%_-40.72%_-0.68%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine8,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "absolute flex h-[5.48px] items-center justify-center left-[1070.12px] top-[3766.27px] w-[83.765px]",
                    "data-node-id": "228:234",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "-scale-y-100 flex-none rotate-180",
                      children: /* @__PURE__ */ jsx("div", {
                        className: "h-[5.48px] relative w-[83.765px]",
                        children: /* @__PURE__ */ jsx("div", {
                          className: "absolute inset-[-25.76%_-1.69%_-25.77%_-1.69%]",
                          children: /* @__PURE__ */ jsx("img", {
                            alt: "",
                            "aria-hidden": "true",
                            className: "block max-w-none size-full",
                            src: imgLine9,
                          }),
                        }),
                      }),
                    }),
                  }),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[89.76px] top-[3273.59px]",
            "data-node-id": "228:27",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-[#0144ab] h-[45.176px] left-[89.76px] rounded-[7.529px] top-[3273.59px] w-[193.613px]",
                "data-node-id": "228:28",
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Bold'] h-[28px] justify-center leading-[0] left-[calc(50%-532.5px)] not-italic text-[14px] text-center text-white top-[calc(50%-369px)] tracking-[-0.3012px] w-[187px]",
                "data-node-id": "228:29",
                children: /* @__PURE__ */ jsx("p", {
                  className: "leading-[normal]",
                  children: "Explore the Platform",
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[728.82px] top-[2932.06px]",
            "data-node-id": "239:245",
            children: [
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[36.587px] leading-[normal] left-[823.49px] not-italic text-[#1d59b5] text-[15.059px] top-[2974.44px] tracking-[-0.9035px] w-[169.777px]",
                "data-node-id": "207:50",
                children: `Leaves & Attendance`,
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[40.652px] leading-[normal] left-[1260.98px] not-italic text-[#9669d9] text-[15.059px] top-[2974.46px] tracking-[-0.9035px] w-[141.481px]",
                "data-node-id": "207:51",
                children: "On-boarding",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[40.652px] leading-[normal] left-[804.56px] not-italic text-[#9669d9] text-[15.059px] top-[3284.38px] tracking-[-0.9035px] w-[154.057px]",
                "data-node-id": "207:52",
                children: "360° Performance",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[40.652px] leading-[normal] left-[1272.93px] not-italic text-[#9669d9] text-[15.059px] top-[3284.38px] tracking-[-0.9035px] w-[154.057px]",
                "data-node-id": "239:243",
                children: "Talent Acquisition",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[36.587px] leading-[normal] left-[728.82px] not-italic text-[#5194d8] text-[15.059px] top-[3122.94px] tracking-[-0.9035px] w-[176.065px]",
                "data-node-id": "207:53",
                children: "Employee Dashboard",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[36.872px] leading-[normal] left-[1331.73px] not-italic text-[#5194d8] text-[15.059px] top-[3122.94px] tracking-[-0.9035px] w-[68.761px]",
                "data-node-id": "239:241",
                children: "Payroll",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[899px] size-[429px] top-[2932.06px]",
                "data-node-id": "413:615",
                "data-name": "Woman presenting HR dashboard inside blue ring 1",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "HRwala HR software dashboard presentation",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none size-full",
                  src: imgWomanPresentingHrDashboardInsideBlueRing1,
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute contents left-[86.94px] top-[2956.41px]",
            "data-node-id": "224:18",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute h-[496.941px] left-[86.94px] top-[2956.41px] w-[489.078px]",
              "data-node-id": "201:10",
              "data-name": "Royal blue HR dashboard presenter 1",
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-[57.412px] left-[87.88px] top-[3177.59px] w-[400px]",
            "data-node-id": "224:21",
            children: /* @__PURE__ */ jsx("img", {
              alt: "",
              "aria-hidden": "true",
              className: "absolute block inset-0 max-w-none size-full",
              src: imgGroup46,
            }),
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] leading-[normal] left-[102px] not-italic text-[#f6ac04] text-[16.941px] top-[3234.06px] tracking-[-1.0165px] whitespace-nowrap",
            "data-node-id": "239:246",
            children: "Hire",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] leading-[normal] left-[163.18px] not-italic text-[#f6ac04] text-[16.941px] top-[3233.12px] tracking-[-1.0165px] whitespace-nowrap",
            dir: "auto",
            "data-node-id": "239:247",
            children: "On-board",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] leading-[normal] left-[259.18px] not-italic text-[#f6ac04] text-[16.941px] top-[3233.12px] tracking-[-1.0165px] whitespace-nowrap",
            "data-node-id": "239:248",
            children: "Manage",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] leading-[normal] left-[358px] not-italic text-[#f6ac04] text-[16.941px] top-[3233.12px] tracking-[-1.0165px] whitespace-nowrap",
            "data-node-id": "239:249",
            children: "Pay",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] leading-[normal] left-[437.06px] not-italic text-[#f6ac04] text-[16.941px] top-[3235.94px] tracking-[-1.0165px] whitespace-nowrap",
            "data-node-id": "239:250",
            children: "Grow",
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-[rgba(255,255,255,0)] left-[725.06px] size-[84.706px] top-[3347px]",
            "data-node-id": "299:43",
            "data-name": "entypo-social:linkedin-with-circle",
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("nav", {
        className: "footer-social-links",
        "aria-label": "Social media",
        children: [
          /* @__PURE__ */ jsx("a", {
            href: "https://www.linkedin.com/company/hrwalanet/",
            target: "_blank",
            rel: "noreferrer",
            "aria-label": "LinkedIn",
            children: /* @__PURE__ */ jsx("img", {
              src: imgVector,
              alt: "",
              "aria-hidden": "true",
            }),
          }),
          /* @__PURE__ */ jsx("a", {
            href: "https://www.facebook.com/profile.php?id=61596751557523",
            target: "_blank",
            rel: "noreferrer",
            "aria-label": "Facebook",
            children: /* @__PURE__ */ jsx("img", {
              src: imgGroup1,
              alt: "",
              "aria-hidden": "true",
            }),
          }),
          /* @__PURE__ */ jsx("a", {
            href: "https://www.instagram.com/hrwala.net.official/",
            target: "_blank",
            rel: "noreferrer",
            "aria-label": "Instagram",
            children: /* @__PURE__ */ jsx("img", {
              src: imgVector1,
              alt: "",
              "aria-hidden": "true",
            }),
          }),
          /* @__PURE__ */ jsx("a", {
            href: "https://www.youtube.com/@hrwaladotnet",
            target: "_blank",
            rel: "noreferrer",
            "aria-label": "YouTube",
            children: /* @__PURE__ */ jsx("img", {
              src: imgVector2,
              alt: "",
              "aria-hidden": "true",
            }),
          }),
          /* @__PURE__ */ jsx("a", {
            href: "https://www.tiktok.com/@hrwala.net",
            target: "_blank",
            rel: "noopener noreferrer",
            "aria-label": "TikTok",
            children: /* @__PURE__ */ jsx("svg", {
              viewBox: "0 0 24 24",
              "aria-hidden": "true",
              children: /* @__PURE__ */ jsx("path", {
                fill: "currentColor",
                d: "M16.5 2c.2 2.4 1.6 3.9 4 4.1v3.2a8.3 8.3 0 0 1-4-1.2v6.8a6 6 0 1 1-5.2-5.9v3.3a2.8 2.8 0 1 0 2 2.7V2h3.2Z",
              }),
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "absolute contents left-[27.06px] top-[4970.06px]",
        "data-node-id": "531:1062",
        children: [
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute bg-[#e7f1ff] h-[1610px] left-[28px] rounded-[47.06px] top-[4971px] w-[1385px]",
            "data-node-id": "260:36",
          }),
          /* @__PURE__ */ jsxs("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[50.824px] leading-[0] left-[70px] not-italic text-[0px] text-black top-[calc(50%+1347.06px)] tracking-[-2.499px] w-[349.176px]",
            "data-node-id": "260:32",
            children: [
              /* @__PURE__ */ jsx("span", {
                className: "leading-[normal] text-[#f6ac04] text-[41.65px]",
                children: "HRwala",
              }),
              /* @__PURE__ */ jsx("span", {
                className: "leading-[normal] text-[41.65px]",
                children: ` `,
              }),
              /* @__PURE__ */ jsx("span", {
                className: "leading-[normal] text-[#0144ab] text-[41.65px]",
                children: "Team",
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[119px] top-[5108px]",
            "data-node-id": "437:13757",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[119px] top-[5108px]",
                "data-node-id": "437:13747",
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "absolute contents left-[119px] top-[5108px]",
                    "data-node-id": "263:42",
                    children: [
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "absolute bg-white h-[328px] left-[119px] rounded-[16.941px] top-[5108px] w-[247px]",
                        "data-node-id": "262:37",
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:ExtraBold'] justify-center leading-[0] left-[206.41px] not-italic text-[19.765px] text-black text-center top-[5293.18px] tracking-[-1.1859px] whitespace-nowrap",
                        "data-node-id": "262:39",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Farrukh Sohail",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-center leading-[0] left-[193.5px] not-italic text-[#757575] text-[12.235px] text-center top-[5317.29px] tracking-[-0.7341px] whitespace-nowrap",
                        "data-node-id": "262:40",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Chief People Officer",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] h-[89px] justify-center leading-[0] left-[140px] not-italic text-[#757575] text-[11px] text-justify top-[5377.5px] tracking-[-0.22px] w-[201px]",
                        "data-node-id": "442:14103",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children:
                            "HR scholar and SHRM-SCP certified C-level professional with 20 years of corporate experience spanning hospitality, real estate, information technology, and textiles.",
                        }),
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[32px] left-[149.41px] top-[5184.06px] w-[56.471px]",
                    "data-node-id": "437:13718",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-5.88%_0_0_0]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgGroup86,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute h-[137.41px] left-[215px] rounded-[16.94px] top-[5127px] w-[182.624px]",
                "data-node-id": "428:600",
                "data-name": "Man in blue suit, red patterned tie 1",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Farrukh Shah — CEO HRwala",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgManInBlueSuitRedPatternedTie1,
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[119.29px] top-[5482px]",
            "data-node-id": "437:13923",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[119.29px] top-[5482px]",
                "data-node-id": "437:13924",
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "absolute contents left-[119.29px] top-[5482px]",
                    "data-node-id": "437:13925",
                    children: [
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "absolute bg-white h-[328px] left-[119.29px] rounded-[16.941px] top-[5482px] w-[247px]",
                        "data-node-id": "437:13926",
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-center leading-[0] left-[215px] not-italic text-[#757575] text-[12.235px] text-center top-[5691.29px] tracking-[-0.7341px] whitespace-nowrap",
                        "data-node-id": "442:14162",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Study Abroad Ambassador",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] h-[67px] justify-center leading-[0] left-[138px] not-italic text-[#757575] text-[11px] text-justify top-[5742.5px] tracking-[-0.22px] w-[201px]",
                        "data-node-id": "442:14125",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children:
                            "Serving with a non-profit organization dedicated to developing and empowering leaders in under-resourced communities.",
                        }),
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[32px] left-[149.41px] top-[5558.24px] w-[56.471px]",
                    "data-node-id": "437:13929",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-5.88%_0_0_0]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgGroup86,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute h-[137.41px] left-[215px] rounded-[16.94px] top-[5501.18px] w-[182.624px]",
                "data-node-id": "437:13933",
                "data-name": "Man in blue suit, red patterned tie 1",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Faisal Nadeem — Director Strategy",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgManInBlueSuitRedPatternedTie2,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:ExtraBold'] justify-center leading-[0] left-[140px] not-italic text-[19.765px] text-black top-[5667.18px] tracking-[-0.5929px] whitespace-nowrap",
                "data-node-id": "442:14149",
                children: /* @__PURE__ */ jsx("p", {
                  className: "leading-[normal]",
                  children: "Dr. Timothius Paul",
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[119px] top-[5841px]",
            "data-node-id": "442:14070",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[119px] top-[5841px]",
                "data-node-id": "442:14071",
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "absolute contents left-[119px] top-[5841px]",
                    "data-node-id": "442:14072",
                    children: [
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "absolute bg-white h-[328px] left-[119px] rounded-[16.941px] top-[5841px] w-[247px]",
                        "data-node-id": "442:14073",
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:ExtraBold'] justify-center leading-[0] left-[182px] not-italic text-[19.765px] text-black text-center top-[6026.18px] tracking-[-1.1859px] whitespace-nowrap",
                        "data-node-id": "442:14168",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Mian Asif",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-center leading-[0] left-[189px] not-italic text-[#757575] text-[12.235px] text-center top-[6050.47px] tracking-[-0.7341px] whitespace-nowrap",
                        "data-node-id": "442:14075",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Corporate Lawyer",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] h-[50px] justify-center leading-[0] left-[140px] not-italic text-[#757575] text-[11px] text-justify top-[6093px] tracking-[-0.22px] w-[201px]",
                        "data-node-id": "442:14137",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children:
                            "Legal professional with 25 years of experience in criminal, civil, and corporate law.",
                        }),
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[32px] left-[149.41px] top-[5917.24px] w-[56.471px]",
                    "data-node-id": "442:14076",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-5.88%_0_0_0]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgGroup86,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute h-[137.41px] left-[215px] rounded-[16.94px] top-[5860.18px] w-[182.624px]",
                "data-node-id": "442:14080",
                "data-name": "Man in blue suit, red patterned tie 1",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Taimur Ali Mirza — Director Legal",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgManInBlueSuitRedPatternedTie3,
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[427px] top-[5108px]",
            "data-node-id": "437:13857",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[427px] top-[5108px]",
                "data-node-id": "437:13858",
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "absolute contents left-[427px] top-[5108px]",
                    "data-node-id": "437:13859",
                    children: [
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "absolute bg-white h-[328px] left-[427px] rounded-[16.941px] top-[5108px] w-[247px]",
                        "data-node-id": "437:13860",
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] h-[67px] justify-center leading-[0] left-[450px] not-italic text-[#757575] text-[11px] text-justify top-[5368.5px] tracking-[-0.22px] w-[201px]",
                        "data-node-id": "442:14171",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children:
                            "Director of Business Development with eight years of experience growing B2B business and working with client portals.",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:ExtraBold'] justify-center leading-[0] left-[450px] not-italic text-[19.765px] text-black top-[5293.18px] tracking-[-1.1859px] whitespace-nowrap",
                        "data-node-id": "437:13861",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Qurat-ul-Ain",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-center leading-[0] left-[501px] not-italic text-[#757575] text-[12.235px] text-center top-[5317.18px] tracking-[-0.7341px] whitespace-nowrap",
                        "data-node-id": "437:13862",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Customer Support",
                        }),
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[32px] left-[457.12px] top-[5184.06px] w-[56.471px]",
                    "data-node-id": "437:13863",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-5.88%_0_0_0]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgGroup86,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute h-[137.41px] left-[522.71px] rounded-[16.94px] top-[5127px] w-[182.624px]",
                "data-node-id": "437:13867",
                "data-name": "Man in blue suit, red patterned tie 1",
                children: /* @__PURE__ */ jsx("div", {
                  className:
                    "absolute inset-0 overflow-hidden pointer-events-none rounded-[16.94px]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "Rana Azeem — Culinary Professional",
                    className:
                      "absolute h-[122.8%] left-[-11.11%] max-w-none top-[-0.06%] w-[123%]",
                    src: imgManInBlueSuitRedPatternedTie4,
                  }),
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[427px] top-[5482px]",
            "data-node-id": "437:13934",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[427px] top-[5482px]",
                "data-node-id": "437:13935",
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "absolute contents left-[427px] top-[5482px]",
                    "data-node-id": "437:13936",
                    children: [
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "absolute bg-white h-[328px] left-[427px] rounded-[16.941px] top-[5482px] w-[247px]",
                        "data-node-id": "437:13937",
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:ExtraBold'] h-[31.586px] justify-center leading-[0] left-[449px] not-italic text-[19.765px] text-black top-[5665.79px] tracking-[-0.5929px] w-[164.179px]",
                        "data-node-id": "437:13938",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Urooj Najam",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] h-[18.952px] justify-center leading-[0] left-[449px] not-italic text-[#757575] text-[12.235px] top-[5691.48px] tracking-[-0.7341px] w-[186.567px]",
                        "data-node-id": "437:13939",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Study Abroad Ambassador",
                        }),
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[32px] left-[457.12px] top-[5558.24px] w-[56.471px]",
                    "data-node-id": "437:13940",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-5.88%_0_0_0]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgGroup86,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] h-[50px] justify-center leading-[0] left-[449px] not-italic text-[#757575] text-[11px] text-justify top-[5734px] tracking-[-0.22px] w-[201px]",
                    "data-node-id": "442:14128",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children:
                        "Study Abroad Ambassador who has guided 387 travelers on their journeys abroad.",
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute h-[137.41px] left-[522.71px] rounded-[16.94px] top-[5501.18px] w-[182.624px]",
                "data-node-id": "437:13944",
                "data-name": "Man in blue suit, red patterned tie 1",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Munir Ahmad — Financial Controller",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgManInBlueSuitRedPatternedTie5,
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[427px] top-[5841px]",
            "data-node-id": "437:14011",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[427px] top-[5841px]",
                "data-node-id": "437:14012",
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "absolute contents left-[427px] top-[5841px]",
                    "data-node-id": "437:14013",
                    children: [
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "absolute bg-white h-[328px] left-[427px] rounded-[16.941px] top-[5841px] w-[247px]",
                        "data-node-id": "437:14014",
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:ExtraBold'] justify-center leading-[0] left-[505px] not-italic text-[19.765px] text-black text-center top-[6026.35px] tracking-[-1.1859px] whitespace-nowrap",
                        "data-node-id": "437:14015",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Qamar Butt",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-center leading-[0] left-[451px] not-italic text-[#757575] text-[12.235px] top-[6052.5px] tracking-[-0.7341px] whitespace-nowrap",
                        "data-node-id": "437:14016",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[15px]",
                          children: `Strategic Hospitality & F&B Leader`,
                        }),
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[32px] left-[457.12px] top-[5917.24px] w-[56.471px]",
                    "data-node-id": "437:14017",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-5.88%_0_0_0]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgGroup86,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] h-[84px] justify-center leading-[0] left-[449px] not-italic text-[#757575] text-[11px] text-justify top-[6110px] tracking-[-0.22px] w-[201px]",
                    "data-node-id": "442:14140",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children: `Head of F&B with over 27 years of experience in hospitality operations, business development, and guest service. Holds an MBA and an MS in HRM.`,
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute h-[137.41px] left-[522.71px] rounded-[16.94px] top-[5860.18px] w-[182.624px]",
                "data-node-id": "437:14021",
                "data-name": "Man in blue suit, red patterned tie 1",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Zeeshan Anjum — HR Leader",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgManInBlueSuitRedPatternedTie6,
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[735px] top-[5107.82px]",
            "data-node-id": "437:13879",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[735px] top-[5107.82px]",
                "data-node-id": "437:13880",
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "absolute contents left-[735px] top-[5107.82px]",
                    "data-node-id": "437:13881",
                    children: [
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "absolute bg-white h-[328px] left-[735px] rounded-[16.941px] top-[5107.82px] w-[247px]",
                        "data-node-id": "437:13882",
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] h-[80px] justify-center leading-[0] left-[757px] not-italic text-[#757575] text-[11px] text-justify top-[5375px] tracking-[-0.22px] w-[201px]",
                        "data-node-id": "442:14119",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children:
                            "Technology specialist focused on the U.S. and Canadian markets, with an understanding of how technology can support business needs and day-to-day operations.",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:ExtraBold'] h-[31.586px] justify-center leading-[0] left-[757px] not-italic text-[19.765px] text-black top-[5293.79px] tracking-[-1.1859px] w-[211.443px]",
                        "data-node-id": "437:13883",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Muhammad Asim",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] h-[18.952px] justify-center leading-[0] left-[757px] not-italic text-[#757575] text-[12.235px] top-[5317.48px] tracking-[-0.7341px] w-[185.323px]",
                        "data-node-id": "437:13884",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "International Tech Recruiter",
                        }),
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[32px] left-[765.12px] top-[5184.06px] w-[56.471px]",
                    "data-node-id": "437:13885",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-5.88%_0_0_0]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgGroup86,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute h-[137.41px] left-[830.71px] rounded-[16.94px] top-[5127px] w-[182.624px]",
                "data-node-id": "437:13889",
                "data-name": "Man in blue suit, red patterned tie 1",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Bilal Shaukat — Operations Specialist",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgManInBlueSuitRedPatternedTie7,
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[735px] top-[5482px]",
            "data-node-id": "437:13945",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[735px] top-[5482px]",
                "data-node-id": "437:13946",
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "absolute contents left-[735px] top-[5482px]",
                    "data-node-id": "437:13947",
                    children: [
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "absolute bg-white h-[328px] left-[735px] rounded-[16.941px] top-[5482px] w-[247px]",
                        "data-node-id": "437:13948",
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:ExtraBold'] justify-center leading-[0] left-[759px] not-italic text-[19.765px] text-black top-[5664px] tracking-[-0.7906px] whitespace-nowrap",
                        "data-node-id": "437:13949",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Rana Azeem",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-center leading-[0] left-[757px] not-italic text-[#757575] text-[10.24px] top-[5692.5px] tracking-[-0.6144px] w-[197px]",
                        "data-node-id": "437:13950",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[15px]",
                          children: "Culinary Professional | Brand Ambassador",
                        }),
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[32px] left-[765.12px] top-[5558.24px] w-[56.471px]",
                    "data-node-id": "437:13951",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-5.88%_0_0_0]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgGroup86,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] h-[63px] justify-center leading-[0] left-[757px] not-italic text-[#757575] text-[11px] text-justify top-[5740.5px] tracking-[-0.22px] w-[201px]",
                    "data-node-id": "442:14131",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children:
                        "Cluster Executive Chef, Culinary Professional, and Brand Ambassador overseeing culinary operations across the Central Region.",
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute h-[137.41px] left-[830.71px] rounded-[16.94px] top-[5501.18px] w-[182.624px]",
                "data-node-id": "437:13955",
                "data-name": "Man in blue suit, red patterned tie 1",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Haris Pervaiz — Business Consultant",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgManInBlueSuitRedPatternedTie8,
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[735px] top-[5841px]",
            "data-node-id": "437:14022",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[735px] top-[5841px]",
                "data-node-id": "437:14023",
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "absolute contents left-[735px] top-[5841px]",
                    "data-node-id": "437:14024",
                    children: [
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "absolute bg-white h-[328px] left-[735px] rounded-[16.941px] top-[5841px] w-[247px]",
                        "data-node-id": "437:14025",
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:ExtraBold'] justify-center leading-[0] left-[760px] not-italic text-[19.765px] text-black top-[6026px] tracking-[-1.1859px] whitespace-nowrap",
                        "data-node-id": "437:14026",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Arjumand Saqib",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-full [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-end leading-[0] left-[759px] not-italic text-[#757575] text-[12.235px] top-[6062px] tracking-[-0.7341px] whitespace-nowrap",
                        "data-node-id": "437:14027",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Cyber Security Specialist",
                        }),
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[32px] left-[765.12px] top-[5917.24px] w-[56.471px]",
                    "data-node-id": "437:14028",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-5.88%_0_0_0]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgGroup86,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] h-[67px] justify-center leading-[0] left-[759px] not-italic text-[#757575] text-[11px] text-justify top-[6101.5px] tracking-[-0.22px] w-[201px]",
                    "data-node-id": "442:14143",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children:
                        "Information technology and cybersecurity specialist with a background at Stanford University in the U.S.",
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute h-[137.41px] left-[830.71px] rounded-[16.94px] top-[5860.18px] w-[182.624px]",
                "data-node-id": "437:14032",
                "data-name": "Man in blue suit, red patterned tie 1",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Mian Asif — Corporate Lawyer",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgManInBlueSuitRedPatternedTie9,
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[1043px] top-[5108px]",
            "data-node-id": "437:13901",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[1043px] top-[5108px]",
                "data-node-id": "437:13902",
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "absolute contents left-[1043px] top-[5108px]",
                    "data-node-id": "437:13903",
                    children: [
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "absolute bg-white h-[328px] left-[1043px] rounded-[16.941px] top-[5108px] w-[247px]",
                        "data-node-id": "437:13904",
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] h-[44px] justify-center leading-[0] left-[1064px] not-italic text-[#757575] text-[11px] text-justify top-[5357px] tracking-[-0.22px] w-[201px]",
                        "data-node-id": "442:14122",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children:
                            "Renowned anchor and public speaker, serving as HRwala’s Brand Ambassador for the Karachi Region.",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:ExtraBold'] justify-center leading-[0] left-[1124px] not-italic text-[19.765px] text-black text-center top-[5292px] tracking-[-1.1859px] whitespace-nowrap",
                        "data-node-id": "437:13905",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Yumna Khan",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-x-1/2 -translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] justify-center leading-[0] left-[1139px] not-italic text-[#757575] text-[12.235px] text-center top-[5316.12px] tracking-[-0.7341px] whitespace-nowrap",
                        "data-node-id": "437:13906",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "HRwala Brand Ambassador",
                        }),
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[32px] left-[1073.12px] top-[5184.06px] w-[56.471px]",
                    "data-node-id": "437:13907",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-5.88%_0_0_0]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgGroup86,
                      }),
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute h-[137.41px] left-[1138.71px] rounded-[16.94px] top-[5127px] w-[182.624px]",
                "data-node-id": "437:13911",
                "data-name": "Man in blue suit, red patterned tie 1",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Qamar Butt — Strategic Hospitality & F&B Leader",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgManInBlueSuitRedPatternedTie10,
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[1043px] top-[5482px]",
            "data-node-id": "437:13956",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "absolute contents left-[1043px] top-[5482px]",
                "data-node-id": "437:13957",
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "absolute contents left-[1043px] top-[5482px]",
                    "data-node-id": "437:13958",
                    children: [
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "absolute bg-white h-[328px] left-[1043px] rounded-[16.941px] top-[5482px] w-[247px]",
                        "data-node-id": "437:13959",
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:ExtraBold'] h-[31.586px] justify-center leading-[0] left-[1063.15px] not-italic text-[19.765px] text-black top-[5663.79px] tracking-[-1.1859px] w-[159.204px]",
                        "data-node-id": "437:13960",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Munir Ahmad",
                        }),
                      }),
                      /* @__PURE__ */ jsx("div", {
                        className:
                          "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] h-[18.952px] justify-center leading-[0] left-[1063px] not-italic text-[#757575] text-[12.235px] top-[5688.48px] tracking-[-0.7341px] w-[201.492px]",
                        "data-node-id": "437:13961",
                        children: /* @__PURE__ */ jsx("p", {
                          className: "leading-[normal]",
                          children: "Seasoned Financial Controller",
                        }),
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className: "absolute h-[32px] left-[1073.12px] top-[5558.24px] w-[56.471px]",
                    "data-node-id": "437:13962",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-5.88%_0_0_0]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgGroup86,
                      }),
                    }),
                  }),
                  /* @__PURE__ */ jsx("div", {
                    className:
                      "-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Poppins:Regular'] h-[80px] justify-center leading-[0] left-[1063px] not-italic text-[#757575] text-[11px] text-justify top-[5749px] tracking-[-0.22px] w-[201px]",
                    "data-node-id": "442:14134",
                    children: /* @__PURE__ */ jsx("p", {
                      className: "leading-[normal]",
                      children:
                        "Seasoned Financial Controller with over 20 years of experience in manufacturing finance, financial management, cost control, and compliance.",
                    }),
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute h-[137.41px] left-[1138.71px] rounded-[16.94px] top-[5501.18px] w-[182.624px]",
                "data-node-id": "437:13966",
                "data-name": "Man in blue suit, red patterned tie 1",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Arjumand Saqib — Cyber Security Specialist",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgManInBlueSuitRedPatternedTie11,
                }),
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className:
          "absolute border border-[#cecece] border-solid h-[98px] left-[-818.94px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6043.06px] w-[175px]",
        "data-node-id": "429:604",
        "data-name": "Arch Villas Gold Logo on Crimson Background 2",
        children: /* @__PURE__ */ jsx("img", {
          alt: "Arch Villas — Featured HRwala Partner",
          className:
            "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
          src: imgArchVillasGoldLogoOnCrimsonBackground2,
        }),
      }),
      /* @__PURE__ */ jsx("div", {
        className: "absolute left-[-660.94px] size-[14.118px] top-[6083.06px]",
        "data-node-id": "274:166",
        children: /* @__PURE__ */ jsx("img", {
          alt: "",
          "aria-hidden": "true",
          className: "absolute block inset-0 max-w-none size-full",
          src: imgEllipse17,
        }),
      }),
      /* @__PURE__ */ jsx("div", {
        className: "absolute left-[-453.94px] size-[14.118px] top-[6083.06px]",
        "data-node-id": "431:719",
        children: /* @__PURE__ */ jsx("img", {
          alt: "",
          "aria-hidden": "true",
          className: "absolute block inset-0 max-w-none size-full",
          src: imgEllipse28,
        }),
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "absolute contents left-[-1966.94px] top-[6051.06px]",
        "data-node-id": "431:1586",
        children: [
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[-1928px] top-[6052px]",
            "data-node-id": "429:640",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[-902px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6053px] w-[175px]",
                "data-node-id": "431:751",
                "data-name": "Best Western logo on blue gradient 6",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient6,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[-698px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6052px] w-[175px]",
                "data-node-id": "431:1460",
                "data-name": "Best Western logo on blue gradient 7",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Khoj Resorts — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient7,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[-491px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6052px] w-[175px]",
                "data-node-id": "431:1472",
                "data-name": "Best Western logo on blue gradient 8",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Mushrooms — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient8,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[-284px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6052px] w-[175px]",
                "data-node-id": "431:1484",
                "data-name": "Best Western logo on blue gradient 9",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Pakistan Society of Hospitality Professionals — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient9,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[-86px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6703px] w-[175px]",
                "data-node-id": "431:1496",
                "data-name": "Best Western logo on blue gradient 10",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Radisson Blu — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient10,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[121px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6703px] w-[175px]",
                "data-node-id": "431:1508",
                "data-name": "Best Western logo on blue gradient 11",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient6,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[326px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6703px] w-[175px]",
                "data-node-id": "431:5279",
                "data-name": "Best Western logo on blue gradient 12",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Khoj Resorts — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient7,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[531px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6703px] w-[175px]",
                "data-node-id": "431:5291",
                "data-name": "Best Western logo on blue gradient 13",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Mushrooms — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient8,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[736px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6703px] w-[175px]",
                "data-node-id": "431:5303",
                "data-name": "Best Western logo on blue gradient 14",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Pakistan Society of Hospitality Professionals — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient9,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[941px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6703px] w-[175px]",
                "data-node-id": "431:5315",
                "data-name": "Best Western logo on blue gradient 15",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Radisson Blu — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient10,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[1146px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6703px] w-[175px]",
                "data-node-id": "431:5327",
                "data-name": "Best Western logo on blue gradient 16",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient6,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[1146px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6703px] w-[175px]",
                "data-node-id": "431:5339",
                "data-name": "Best Western logo on blue gradient 17",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Ramada — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[1351px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6703px] w-[175px]",
                "data-node-id": "431:7851",
                "data-name": "Best Western logo on blue gradient 18",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Sariya's — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient18,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[1565px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6052px] w-[175px]",
                "data-node-id": "431:7863",
                "data-name": "Best Western logo on blue gradient 19",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Regal Immigration — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient19,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[1770px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6052px] w-[175px]",
                "data-node-id": "431:7875",
                "data-name": "Best Western logo on blue gradient 20",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient20,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[1975px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6052px] w-[175px]",
                "data-node-id": "431:7887",
                "data-name": "Best Western logo on blue gradient 21",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Resorts Holding — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient21,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[2180px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6052px] w-[175px]",
                "data-node-id": "431:7899",
                "data-name": "Best Western logo on blue gradient 22",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Riphah International University — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient22,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[-1928px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6053px] w-[175px]",
                "data-node-id": "429:608",
                "data-name": "Best Western logo on blue gradient 1",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Hoverizon Tech Solutions — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient1,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[-1721px] rounded-[16.94px] shadow-[0px_3px_4px_0px_rgba(0,0,0,0.25)] top-[6053px] w-[175px]",
                "data-node-id": "431:720",
                "data-name": "Best Western logo on blue gradient 2",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "PakNova Enterprise — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient2,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[-1516px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6053px] w-[175px]",
                "data-node-id": "431:727",
                "data-name": "Best Western logo on blue gradient 3",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Destinations Connect — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient3,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[-1308px] rounded-[16.94px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] top-[6053px] w-[175px]",
                "data-node-id": "431:735",
                "data-name": "Best Western logo on blue gradient 4",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Best Western — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient4,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute border border-[#cecece] border-solid h-[98px] left-[-1105px] rounded-[16.94px] top-[6053px] w-[175px]",
                "data-node-id": "431:743",
                "data-name": "Best Western logo on blue gradient 5",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "Four Points by Sheraton — Featured HRwala Partner",
                  className:
                    "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
                  src: imgBestWesternLogoOnBlueGradient5,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-1770px] size-[14.118px] top-[6094px]",
                "data-node-id": "274:178",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-1565px] size-[14.118px] top-[6094px]",
                "data-node-id": "431:728",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-1357px] size-[14.118px] top-[6094px]",
                "data-node-id": "431:736",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-1154px] size-[14.118px] top-[6094px]",
                "data-node-id": "431:744",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-951px] size-[14.118px] top-[6094px]",
                "data-node-id": "431:752",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-747px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:1461",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-540px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:1473",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-333px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:1485",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-126px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:1497",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[72px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:1509",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[277px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:5280",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[482px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:5292",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[687px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:5304",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[892px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:5316",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[1097px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:5328",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[1097px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:5340",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[1302px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:7852",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[1516px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:7864",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[1721px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:7876",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[1926px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:7888",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[2131px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:7900",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-1926.29px] size-[14.118px] top-[6094px]",
                "data-node-id": "274:167",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-1719.29px] size-[14.118px] top-[6094px]",
                "data-node-id": "431:721",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-1514.29px] size-[14.118px] top-[6094px]",
                "data-node-id": "431:729",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-1306.29px] size-[14.118px] top-[6094px]",
                "data-node-id": "431:737",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-1103.29px] size-[14.118px] top-[6094px]",
                "data-node-id": "431:745",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-900.29px] size-[14.118px] top-[6094px]",
                "data-node-id": "431:753",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-693px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:1462",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-486px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:1474",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-279px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:1486",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[-72px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:1498",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[126px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:1510",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[331px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:5281",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[536px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:5293",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[741px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:5305",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[946px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:5317",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[1151px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:5329",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[1151px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:5341",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[1356px] size-[14.118px] top-[6744px]",
                "data-node-id": "431:7853",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[1570px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:7865",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[1775px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:7877",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[1980px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:7889",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[2185px] size-[14.118px] top-[6093px]",
                "data-node-id": "431:7901",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute left-[2336px] size-[14.118px] top-[6093px]",
                "data-node-id": "432:13449",
                children: /* @__PURE__ */ jsx("img", {
                  alt: "",
                  "aria-hidden": "true",
                  className: "absolute block inset-0 max-w-none size-full",
                  src: imgEllipse17,
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[-1966px] top-[6101.06px] w-[41px]",
            "data-node-id": "274:165",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-12.05%_-5.94px_-12.05%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine39,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[-1758px] top-[6101.06px] w-[40px]",
            "data-node-id": "431:722",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-12.35%_-5.94px_-12.35%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine52,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[-1553px] top-[6101.06px] w-[40px]",
            "data-node-id": "431:730",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-12.35%_-5.94px_-12.35%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine52,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[-1345px] top-[6101.06px] w-[40px]",
            "data-node-id": "431:738",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-12.35%_-5.94px_-12.35%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine52,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[-1142px] top-[6101.06px] w-[40px]",
            "data-node-id": "431:746",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-12.35%_-5.94px_-12.35%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine52,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[-939px] top-[6101.06px] w-[40px]",
            "data-node-id": "431:754",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-12.35%_-5.94px_-12.35%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine52,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[-735px] top-[6100.06px] w-[44px]",
            "data-node-id": "431:1463",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[-528px] top-[6100.06px] w-[44px]",
            "data-node-id": "431:1475",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[-321px] top-[6100.06px] w-[44px]",
            "data-node-id": "431:1487",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[-114px] top-[6100.06px] w-[44px]",
            "data-node-id": "431:1499",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[84px] top-[6751.06px] w-[44px]",
            "data-node-id": "431:1511",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[289px] top-[6751.06px] w-[44px]",
            "data-node-id": "431:5282",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[494px] top-[6751.06px] w-[44px]",
            "data-node-id": "431:5294",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[699px] top-[6751.06px] w-[44px]",
            "data-node-id": "431:5306",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[904px] top-[6751.06px] w-[44px]",
            "data-node-id": "431:5318",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[1109px] top-[6751.06px] w-[44px]",
            "data-node-id": "431:5330",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[1109px] top-[6751.06px] w-[44px]",
            "data-node-id": "431:5342",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[1314px] top-[6751.06px] w-[44px]",
            "data-node-id": "431:7854",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[1528px] top-[6100.06px] w-[44px]",
            "data-node-id": "431:7866",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[1733px] top-[6100.06px] w-[44px]",
            "data-node-id": "431:7878",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[1938px] top-[6100.06px] w-[44px]",
            "data-node-id": "431:7890",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-0 left-[2143px] top-[6100.06px] w-[44px]",
            "data-node-id": "431:7902",
            children: /* @__PURE__ */ jsx("div", {
              className: "absolute inset-[-3.94px_-11.23%_-5.94px_-11.23%]",
              children: /* @__PURE__ */ jsx("img", {
                alt: "",
                "aria-hidden": "true",
                className: "block max-w-none size-full",
                src: imgLine55,
              }),
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className:
          "absolute h-[172.24px] left-[81.06px] rounded-[16.94px] top-[843.06px] w-[302.102px]",
        "data-node-id": "440:14062",
        "data-name": "Formal Portrait on Gray 1",
        children: /* @__PURE__ */ jsx("img", {
          alt: "HR service advisor portrait",
          className:
            "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
          src: imgFormalPortraitOnGray1,
        }),
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "absolute contents left-[72.06px] top-[2052.06px]",
        "data-node-id": "524:715",
        children: [
          /* @__PURE__ */ jsxs("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[50.824px] leading-[0] left-[82.71px] not-italic text-[0px] text-black top-[calc(50%-1612px)] tracking-[-2.2588px] w-[302.118px]",
            "data-node-id": "242:251",
            children: [
              /* @__PURE__ */ jsx("span", {
                className: "leading-[normal] text-[#f6ac04] text-[37.647px]",
                children: "Future",
              }),
              /* @__PURE__ */ jsx("span", {
                className: "leading-[normal] text-[37.647px]",
                children: ` `,
              }),
              /* @__PURE__ */ jsx("span", {
                className: "leading-[normal] text-[#0144ab] text-[37.647px]",
                children: "Academy",
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[80.82px] top-[2118.65px]",
            "data-node-id": "247:337",
            children: [
              /* @__PURE__ */ jsx("div", {
                className: "absolute contents left-[88.35px] top-[2118.65px]",
                "data-node-id": "247:299",
                children: /* @__PURE__ */ jsxs("div", {
                  className:
                    "[word-break:break-word] absolute contents font-['Poppins:ExtraBold'] left-[88.35px] not-italic top-[2118.65px]",
                  "data-node-id": "247:296",
                  children: [
                    /* @__PURE__ */ jsx("div", {
                      className:
                        "-translate-y-1/2 absolute flex flex-col h-[66.824px] justify-center leading-[0] left-[88.35px] opacity-10 text-[#0144ab] text-[62.118px] text-justify top-[2152.06px] tracking-[-1.2424px] w-[73.412px]",
                      "data-node-id": "245:284",
                      children: /* @__PURE__ */ jsx("p", {
                        className: "leading-[normal]",
                        children: "01",
                      }),
                    }),
                    /* @__PURE__ */ jsx("p", {
                      className:
                        "absolute h-[42.353px] leading-[normal] left-[105.29px] text-[#f6ac04] text-[25.412px] top-[calc(50%-1529.18px)] tracking-[-1.5247px] w-[177.882px]",
                      "data-node-id": "245:286",
                      children: "Get Certified",
                    }),
                  ],
                }),
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[120.471px] leading-[19.765px] left-[80.82px] not-italic text-[#757575] text-[15.059px] text-justify top-[2185.47px] tracking-[-0.3012px] w-[353.882px]",
                "data-node-id": "247:335",
                children:
                  "Earn respected HR credentials that validate your knowledge and strengthen your professional profile. Learn practical, in-demand skills from experienced practitioners and build the confidence to take the next step in your HR career.",
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[558px] top-[2118.65px]",
            "data-node-id": "247:338",
            children: [
              /* @__PURE__ */ jsx("div", {
                className: "absolute contents left-[565.53px] top-[2118.65px]",
                "data-node-id": "247:339",
                children: /* @__PURE__ */ jsxs("div", {
                  className:
                    "[word-break:break-word] absolute contents font-['Poppins:ExtraBold'] left-[565.53px] not-italic top-[2118.65px]",
                  "data-node-id": "247:340",
                  children: [
                    /* @__PURE__ */ jsx("div", {
                      className:
                        "-translate-y-1/2 absolute flex flex-col h-[66.824px] justify-center leading-[0] left-[565.53px] opacity-10 text-[#0144ab] text-[62.118px] text-justify top-[2152.06px] tracking-[-1.2424px] w-[83.765px]",
                      "data-node-id": "247:341",
                      children: /* @__PURE__ */ jsx("p", {
                        className: "leading-[normal]",
                        children: "02",
                      }),
                    }),
                    /* @__PURE__ */ jsx("p", {
                      className:
                        "absolute h-[42.353px] leading-[normal] left-[589.06px] text-[#f6ac04] text-[25.412px] top-[calc(50%-1529.18px)] tracking-[-1.5247px] w-[177.882px]",
                      dir: "auto",
                      "data-node-id": "247:342",
                      children: "Get Noticed",
                    }),
                  ],
                }),
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[120.471px] leading-[19.765px] left-[558px] not-italic text-[#757575] text-[15.059px] text-justify top-[2179.82px] tracking-[-0.3012px] w-[330.353px]",
                "data-node-id": "247:343",
                children:
                  "Earn professional badges that highlight your verified HR skills and make your achievements easy for employers to recognise. Add them to your profile to build credibility and stand out in a competitive job market.",
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[1051.18px] top-[2118.65px]",
            "data-node-id": "247:344",
            children: [
              /* @__PURE__ */ jsx("div", {
                className: "absolute contents left-[1057.76px] top-[2118.65px]",
                "data-node-id": "247:345",
                children: /* @__PURE__ */ jsxs("div", {
                  className:
                    "[word-break:break-word] absolute contents font-['Poppins:ExtraBold'] left-[1057.76px] not-italic top-[2118.65px]",
                  "data-node-id": "247:346",
                  children: [
                    /* @__PURE__ */ jsx("div", {
                      className:
                        "-translate-y-1/2 absolute flex flex-col h-[66.824px] justify-center leading-[0] left-[1057.76px] opacity-10 text-[#0144ab] text-[62.118px] text-justify top-[2152.06px] tracking-[-1.2424px] w-[85.647px]",
                      "data-node-id": "247:347",
                      children: /* @__PURE__ */ jsx("p", {
                        className: "leading-[normal]",
                        children: "03",
                      }),
                    }),
                    /* @__PURE__ */ jsx("p", {
                      className:
                        "absolute h-[42.353px] leading-[normal] left-[1086px] text-[#f6ac04] text-[25.412px] top-[calc(50%-1529.18px)] tracking-[-1.5247px] w-[177.882px]",
                      "data-node-id": "247:348",
                      children: "Get Hired",
                    }),
                  ],
                }),
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[120.471px] leading-[19.765px] left-[1051.18px] not-italic text-[#757575] text-[15.059px] text-justify top-[2179.82px] tracking-[-0.3012px] w-[304.941px]",
                "data-node-id": "247:349",
                children:
                  "Put your HR skills and credentials to work when pursuing your next opportunity. Build the practical knowledge employers value, demonstrate your readiness, and take a confident step toward the role you want.",
              }),
            ],
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[42.353px] leading-[normal] left-[77.06px] not-italic text-[#f6ac04] text-[25.412px] top-[calc(50%-1325.88px)] tracking-[-1.5247px] w-[313.412px]",
            dir: "auto",
            "data-node-id": "247:356",
            id: "certifications",
            children: "Professional Certification",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[42.353px] leading-[normal] left-[81.76px] not-italic text-[#f6ac04] text-[25.412px] top-[calc(50%-996.12px)] tracking-[-1.5247px] w-[313.412px]",
            dir: "auto",
            "data-node-id": "256:2",
            children: "Professional Badges",
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-[201px] left-[74px] top-[2408.53px] w-[309px]",
            "data-node-id": "509:726",
            "data-name": "Complete HR certificate with blue-gold borders 1",
            children: /* @__PURE__ */ jsx("img", {
              alt: "Complete HR Practitioner Certificate",
              className: "absolute inset-0 max-w-none object-cover pointer-events-none size-full",
              src: imgCompleteHrCertificateWithBlueGoldBorders1,
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-[197px] left-[554px] top-[2412.53px] w-[309px]",
            "data-node-id": "509:730",
            "data-name": "Certified HR Business Partner Certificate 2",
            children: /* @__PURE__ */ jsx("img", {
              alt: "Certified HR Business Partner Certificate",
              className: "absolute inset-0 max-w-none object-cover pointer-events-none size-full",
              src: imgCertifiedHrBusinessPartnerCertificate2,
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-[119px] left-[73px] top-[2730.53px] w-[310px]",
            "data-node-id": "501:711",
            "data-name": "Ready to Serve HR credential badge-1 1",
            children: /* @__PURE__ */ jsx("img", {
              alt: "Ready to Serve HR Credential Badge",
              className: "absolute inset-0 max-w-none object-cover pointer-events-none size-full",
              src: imgReadyToServeHrCredentialBadge11,
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-[119px] left-[554px] top-[2730.53px] w-[310px]",
            "data-node-id": "502:713",
            "data-name": "Skilled Professional HR Credential Badge-2 1",
            children: /* @__PURE__ */ jsx("img", {
              alt: "Skilled Professional HR Credential Badge",
              className: "absolute inset-0 max-w-none object-cover pointer-events-none size-full",
              src: imgSkilledProfessionalHrCredentialBadge21,
            }),
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-[119px] left-[1046px] top-[2730.53px] w-[310px]",
            "data-node-id": "502:715",
            "data-name": "Featured Associate Credential Badge-3 1",
            children: /* @__PURE__ */ jsx("img", {
              alt: "Featured Associate HR Credential Badge",
              className: "absolute inset-0 max-w-none object-cover pointer-events-none size-full",
              src: imgFeaturedAssociateCredentialBadge31,
            }),
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:Medium'] leading-[19.765px] left-[1080px] not-italic text-[#757575] text-[15.059px] text-justify top-[2678.53px] tracking-[-0.3012px] whitespace-nowrap",
            "data-node-id": "509:721",
            children: "Learn Tech. Lead HR. Earn Your Badge.",
          }),
          /* @__PURE__ */ jsx("p", {
            className:
              "[word-break:break-word] absolute font-['Poppins:Medium'] leading-[19.765px] left-[1170px] not-italic text-[#757575] text-[15.059px] text-justify top-[2347.53px] tracking-[-0.3012px] whitespace-nowrap",
            "data-node-id": "509:723",
            children: "Certified for the HR Future",
          }),
          /* @__PURE__ */ jsx("div", {
            className: "absolute h-[203px] left-[1047px] top-[2406.53px] w-[309px]",
            "data-node-id": "509:732",
            "data-name": "Blue and Gold L&D Certificate 1",
            children: /* @__PURE__ */ jsx("img", {
              alt: "Learning and Development HR Certificate",
              className: "absolute inset-0 max-w-none object-cover pointer-events-none size-full",
              src: imgBlueAndGoldLDCertificate1,
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className:
          "absolute h-[169.904px] left-[1055.06px] rounded-[16.94px] top-[843.06px] w-[301.42px]",
        "data-node-id": "521:713",
        "data-name": "WhatsApp Video 2026-11-05 at 7.59.33 PM 1",
      }),
      /* @__PURE__ */ jsx("div", {
        className:
          "absolute h-[169.904px] left-[733.06px] rounded-[16.94px] top-[843.06px] w-[301.42px]",
        "data-node-id": "539:717",
        "data-name": "WhatsApp Video 2026-11-05 at 7.59.33 PM 2",
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "absolute contents left-[69.06px] top-[3988.06px]",
        "data-node-id": "169:4",
        children: [
          /* @__PURE__ */ jsxs("div", {
            className: "industry-card-group",
            "data-node-id": "159:37",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-white h-[124px] left-[70px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[4487px] w-[287px]",
                "data-node-id": "159:38",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[26.797px] leading-[normal] left-[94px] not-italic text-[#0144ab] text-[20.706px] top-[4505px] tracking-[-0.4141px] w-[169.717px]",
                "data-node-id": "159:40",
                children: `Resorts & Hotels`,
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[49.129px] leading-[normal] left-[90px] not-italic text-[#757575] text-[12.24px] text-justify top-[4537px] tracking-[-0.2448px] w-[234.924px]",
                "data-node-id": "159:41",
                children:
                  "Elevate guest experiences with thoughtful hospitality, consistent service and distinctive branding.",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[4.094px] left-[153.81px] top-[4487.57px] w-[197.407px]",
                "data-node-id": "159:43",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-34.47%_-0.72%_-34.48%_-0.72%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine10,
                  }),
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute flex h-[6.471px] items-center justify-center left-[72.97px] top-[4487.57px] w-[79.499px]",
                "data-node-id": "159:44",
                children: /* @__PURE__ */ jsx("div", {
                  className: "-scale-y-100 flex-none rotate-180",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "h-[6.471px] relative w-[79.499px]",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-21.82%_-1.78%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine11,
                      }),
                    }),
                  }),
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "industry-card-group",
            "data-node-id": "159:277",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-white h-[124px] left-[70.29px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[4639px] w-[287px]",
                "data-node-id": "159:278",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[25.306px] leading-[normal] left-[89.07px] not-italic text-[#0144ab] text-[20.706px] top-[4662.5px] tracking-[-0.4141px] w-[217.262px]",
                "data-node-id": "159:279",
                children: `Aviation & Travelling`,
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[46.395px] leading-[normal] left-[89.07px] not-italic text-[#757575] text-[12.235px] text-justify top-[4693.71px] tracking-[-0.2447px] w-[235.143px]",
                "data-node-id": "159:280",
                children:
                  "Build passenger trust with attentive service, clear communication and consistent standards across journeys.",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[3.866px] left-[153.89px] top-[4639.77px] w-[197.592px]",
                "data-node-id": "159:281",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-36.5%_-0.71%_-36.52%_-0.71%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine12,
                  }),
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute flex h-[6.111px] items-center justify-center left-[72.98px] top-[4639.77px] w-[79.573px]",
                "data-node-id": "159:282",
                children: /* @__PURE__ */ jsx("div", {
                  className: "-scale-y-100 flex-none rotate-180",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "h-[6.111px] relative w-[79.573px]",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-23.1%_-1.77%_-23.11%_-1.77%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine13,
                      }),
                    }),
                  }),
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "industry-card-group",
            "data-node-id": "159:301",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-white h-[124px] left-[70.29px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[4791px] w-[287px]",
                "data-node-id": "159:302",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[25.306px] leading-[normal] left-[89.07px] not-italic text-[#0144ab] text-[20.706px] top-[4811.53px] tracking-[-0.4141px] w-[203.85px]",
                "data-node-id": "159:303",
                children: `Hospitals & Clinics`,
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[46.395px] leading-[normal] left-[89.07px] not-italic text-[#757575] text-[12.235px] text-justify top-[4842.74px] tracking-[-0.2447px] w-[235.143px]",
                "data-node-id": "159:304",
                children:
                  "Build patient trust with caring teams, clear communication and consistent standards across facilities.",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[3.866px] left-[153.89px] top-[4791.77px] w-[197.592px]",
                "data-node-id": "159:305",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-36.5%_-0.71%_-36.52%_-0.71%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine12,
                  }),
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute flex h-[6.111px] items-center justify-center left-[72.98px] top-[4791.77px] w-[79.573px]",
                "data-node-id": "159:306",
                children: /* @__PURE__ */ jsx("div", {
                  className: "-scale-y-100 flex-none rotate-180",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "h-[6.111px] relative w-[79.573px]",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-23.1%_-1.77%_-23.11%_-1.77%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine13,
                      }),
                    }),
                  }),
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "industry-card-group",
            "data-node-id": "159:45",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-white h-[124px] left-[402px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[4486.35px] w-[287px]",
                "data-node-id": "159:46",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[21.198px] leading-[normal] left-[420.78px] not-italic text-[#0144ab] text-[20.706px] top-[4503.58px] tracking-[-0.4141px] w-[211.003px]",
                "data-node-id": "159:48",
                children: `Cafés & Restaurants`,
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[48.044px] leading-[normal] left-[420.8px] not-italic text-[#757575] text-[12.235px] text-justify top-[4534.99px] tracking-[-0.2447px] w-[234.785px]",
                "data-node-id": "159:49",
                children:
                  "Build memorable dining experiences through consistent service, welcoming spaces and clear brand standards.",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[3.229px] left-[485.6px] top-[4487px] w-[197.592px]",
                "data-node-id": "159:51",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-43.71%_-0.71%_-43.72%_-0.71%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine14,
                  }),
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute flex h-[5.104px] items-center justify-center left-[404.68px] top-[4487px] w-[79.573px]",
                "data-node-id": "159:52",
                children: /* @__PURE__ */ jsx("div", {
                  className: "-scale-y-100 flex-none rotate-180",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "h-[5.104px] relative w-[79.573px]",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-27.66%_-1.77%_-27.67%_-1.77%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine15,
                      }),
                    }),
                  }),
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "industry-card-group",
            "data-node-id": "159:283",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-white h-[124px] left-[402px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[4640px] w-[287px]",
                "data-node-id": "159:284",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[21.198px] leading-[normal] left-[420.78px] not-italic text-[#0144ab] text-[20.706px] top-[4659.2px] tracking-[-0.4141px] w-[268.224px]",
                "data-node-id": "159:285",
                children: `Event & Wedding Venues`,
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[38.75px] leading-[normal] left-[420.78px] not-italic text-[#757575] text-[12.235px] text-justify top-[4690.57px] tracking-[-0.2447px] w-[235.143px]",
                "data-node-id": "159:286",
                children:
                  "Make every event special with skilled teams, warm service and clear brand standards.",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[3.229px] left-[485.6px] top-[4640.65px] w-[197.592px]",
                "data-node-id": "159:287",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-43.71%_-0.71%_-43.72%_-0.71%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine16,
                  }),
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute flex h-[5.104px] items-center justify-center left-[404.68px] top-[4640.65px] w-[79.573px]",
                "data-node-id": "159:288",
                children: /* @__PURE__ */ jsx("div", {
                  className: "-scale-y-100 flex-none rotate-180",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "h-[5.104px] relative w-[79.573px]",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-27.66%_-1.77%_-27.67%_-1.77%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine17,
                      }),
                    }),
                  }),
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "industry-card-group",
            "data-node-id": "159:307",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-white h-[124px] left-[402.07px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[4794px] w-[287px]",
                "data-node-id": "159:308",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[21.198px] leading-[normal] left-[420.85px] not-italic text-[#0144ab] text-[18.824px] top-[4813.92px] tracking-[-0.3765px] w-[261.966px]",
                "data-node-id": "159:309",
                children: `Beauty & Aesthetic Clinics`,
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[38.75px] leading-[normal] left-[420.85px] not-italic text-[#757575] text-[12.235px] text-justify top-[4845.29px] tracking-[-0.2447px] w-[235.143px]",
                "data-node-id": "159:310",
                children:
                  "Build client confidence with skilled teams, attentive service and consistent standards of care.",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[3.229px] left-[485.67px] top-[4794.65px] w-[197.592px]",
                "data-node-id": "159:311",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-43.71%_-0.71%_-43.72%_-0.71%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine14,
                  }),
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute flex h-[5.104px] items-center justify-center left-[404.76px] top-[4794.65px] w-[79.573px]",
                "data-node-id": "159:312",
                children: /* @__PURE__ */ jsx("div", {
                  className: "-scale-y-100 flex-none rotate-180",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "h-[5.104px] relative w-[79.573px]",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-27.66%_-1.77%_-27.67%_-1.77%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine15,
                      }),
                    }),
                  }),
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "industry-card-group",
            "data-node-id": "159:53",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-white h-[124px] left-[733px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[4488px] w-[287px]",
                "data-node-id": "159:54",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[23.095px] leading-[normal] left-[752.52px] not-italic text-[#0144ab] text-[20.706px] top-[4505.14px] tracking-[-0.4141px] w-[235.263px]",
                "data-node-id": "159:56",
                children: "Serviced Apartments",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[53.431px] leading-[normal] left-[752.98px] not-italic text-[#757575] text-[12.235px] text-justify top-[4537.42px] tracking-[-0.2447px] w-[235.262px]",
                "data-node-id": "159:57",
                children:
                  "Build guest trust with reliable service, clean spaces and a consistent brand experience.",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[3.518px] left-[816.93px] top-[4489.06px] w-[197.692px]",
                "data-node-id": "159:59",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-40.12%_-0.71%_-40.13%_-0.71%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine18,
                  }),
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute flex h-[5.561px] items-center justify-center left-[735.97px] top-[4489.06px] w-[79.614px]",
                "data-node-id": "159:60",
                children: /* @__PURE__ */ jsx("div", {
                  className: "-scale-y-100 flex-none rotate-180",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "h-[5.561px] relative w-[79.614px]",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-25.39%_-1.77%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine19,
                      }),
                    }),
                  }),
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "industry-card-group",
            "data-node-id": "159:289",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-white h-[124px] left-[733.71px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[4639px] w-[287px]",
                "data-node-id": "159:290",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[21.198px] leading-[22.588px] left-[752.48px] not-italic text-[#0144ab] text-[17.882px] top-[4656.62px] tracking-[-0.3576px] w-[261.966px]",
                "data-node-id": "159:291",
                children: `Spa, Fitness Centers & Gyms`,
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[38.75px] leading-[normal] left-[752.48px] not-italic text-[#757575] text-[12.235px] text-justify top-[4686.29px] tracking-[-0.2447px] w-[235.143px]",
                "data-node-id": "159:292",
                children:
                  "Build member trust with skilled teams, clean spaces and consistent care at every visit.",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[3.229px] left-[817.3px] top-[4639.65px] w-[197.592px]",
                "data-node-id": "159:293",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-43.71%_-0.71%_-43.72%_-0.71%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine14,
                  }),
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute flex h-[5.104px] items-center justify-center left-[736.39px] top-[4639.65px] w-[79.573px]",
                "data-node-id": "159:294",
                children: /* @__PURE__ */ jsx("div", {
                  className: "-scale-y-100 flex-none rotate-180",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "h-[5.104px] relative w-[79.573px]",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-27.66%_-1.77%_-27.67%_-1.77%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine15,
                      }),
                    }),
                  }),
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "industry-card-group",
            "data-node-id": "159:313",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-white h-[124px] left-[734px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[4796px] w-[287px]",
                "data-node-id": "159:314",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[21.198px] leading-[normal] left-[752.78px] not-italic text-[#0144ab] text-[18.71px] top-[4813.43px] tracking-[-0.3742px] w-[253.025px]",
                "data-node-id": "159:315",
                children: "Retail Flagship Stores",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[59px] leading-[normal] left-[753.22px] not-italic text-[#757575] text-[12.235px] text-justify top-[4843.43px] tracking-[-0.2447px] w-[252px]",
                "data-node-id": "159:316",
                children:
                  "Create memorable shopping experiences with attentive teams, inviting displays and consistent branding.",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[3.229px] left-[817.6px] top-[4796.65px] w-[197.592px]",
                "data-node-id": "159:317",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-43.71%_-0.71%_-43.72%_-0.71%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine14,
                  }),
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute flex h-[5.104px] items-center justify-center left-[736.68px] top-[4796.65px] w-[79.573px]",
                "data-node-id": "159:318",
                children: /* @__PURE__ */ jsx("div", {
                  className: "-scale-y-100 flex-none rotate-180",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "h-[5.104px] relative w-[79.573px]",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-27.66%_-1.77%_-27.67%_-1.77%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine15,
                      }),
                    }),
                  }),
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "industry-card-group",
            "data-node-id": "159:61",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-white h-[124px] left-[1059px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[4486px] w-[287px]",
                "data-node-id": "159:62",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[22.931px] leading-[normal] left-[1077.48px] not-italic text-[#0144ab] text-[16.941px] top-[4505.84px] tracking-[-0.3388px] w-[268.057px]",
                "data-node-id": "159:64",
                children: `Private Schools & Academies`,
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[52.576px] leading-[normal] left-[1077.36px] not-italic text-[#757575] text-[12.235px] text-justify top-[4540.17px] tracking-[-0.2447px] w-[234.818px]",
                dir: "auto",
                "data-node-id": "159:65",
                children:
                  "Build parent trust with clear communication, caring staff and consistent standards across campus.",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[3.493px] left-[1142.26px] top-[4487.05px] w-[197.468px]",
                "data-node-id": "159:67",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-40.4%_-0.71%_-40.42%_-0.71%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine20,
                  }),
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute flex h-[5.521px] items-center justify-center left-[1061.4px] top-[4487.05px] w-[79.523px]",
                "data-node-id": "159:68",
                children: /* @__PURE__ */ jsx("div", {
                  className: "-scale-y-100 flex-none rotate-180",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "h-[5.521px] relative w-[79.523px]",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-25.57%_-1.78%_-25.58%_-1.78%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine21,
                      }),
                    }),
                  }),
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "industry-card-group",
            "data-node-id": "159:295",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-white h-[124px] left-[1058.71px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[4639px] w-[287px]",
                "data-node-id": "159:296",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[21.198px] leading-[normal] left-[1077.48px] not-italic text-[#0144ab] text-[18.824px] top-[4656.89px] tracking-[-0.3765px] w-[261.966px]",
                "data-node-id": "159:297",
                children: `Banks & Financial Services`,
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[38.75px] leading-[normal] left-[1077.48px] not-italic text-[#757575] text-[12.235px] text-justify top-[4688.26px] tracking-[-0.2447px] w-[235.143px]",
                dir: "auto",
                "data-node-id": "159:298",
                children:
                  "Build client trust with professional service, clear communication and consistent standards across branches.",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[3.229px] left-[1142.3px] top-[4639.65px] w-[197.592px]",
                "data-node-id": "159:299",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-43.71%_-0.71%_-43.72%_-0.71%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine22,
                  }),
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute flex h-[5.104px] items-center justify-center left-[1061.39px] top-[4639.65px] w-[79.573px]",
                "data-node-id": "159:300",
                children: /* @__PURE__ */ jsx("div", {
                  className: "-scale-y-100 flex-none rotate-180",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "h-[5.104px] relative w-[79.573px]",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-27.66%_-1.77%_-27.67%_-1.77%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine23,
                      }),
                    }),
                  }),
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "industry-card-group",
            "data-node-id": "159:319",
            children: [
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute bg-white h-[124px] left-[1059px] rounded-[16.941px] shadow-[0.941px_1.882px_5.647px_1.882px_rgba(146,144,144,0.25)] top-[4791px] w-[287px]",
                "data-node-id": "159:320",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[23.47px] leading-[normal] left-[1077.58px] not-italic text-[#0144ab] text-[18.71px] top-[4807.61px] tracking-[-0.3742px] w-[237.826px]",
                "data-node-id": "159:321",
                children: "Property Sales Galleries",
              }),
              /* @__PURE__ */ jsx("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:Medium'] h-[42.902px] leading-[normal] left-[1077.58px] not-italic text-[#757575] text-[12.235px] text-justify top-[4842.34px] tracking-[-0.2447px] w-[235.143px]",
                dir: "auto",
                "data-node-id": "159:322",
                children:
                  "Build buyer confidence with informed teams, welcoming spaces and a consistent brand experience.",
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute h-[3.575px] left-[1142.4px] top-[4791.3px] w-[197.592px]",
                "data-node-id": "159:323",
                children: /* @__PURE__ */ jsx("div", {
                  className: "absolute inset-[-39.48%_-0.71%_-39.49%_-0.71%]",
                  children: /* @__PURE__ */ jsx("img", {
                    alt: "",
                    "aria-hidden": "true",
                    className: "block max-w-none size-full",
                    src: imgLine24,
                  }),
                }),
              }),
              /* @__PURE__ */ jsx("div", {
                className:
                  "absolute flex h-[5.651px] items-center justify-center left-[1061.48px] top-[4791.3px] w-[79.573px]",
                "data-node-id": "159:324",
                children: /* @__PURE__ */ jsx("div", {
                  className: "-scale-y-100 flex-none rotate-180",
                  children: /* @__PURE__ */ jsx("div", {
                    className: "h-[5.651px] relative w-[79.573px]",
                    children: /* @__PURE__ */ jsx("div", {
                      className: "absolute inset-[-24.98%_-1.77%_-24.99%_-1.77%]",
                      children: /* @__PURE__ */ jsx("img", {
                        alt: "",
                        "aria-hidden": "true",
                        className: "block max-w-none size-full",
                        src: imgLine25,
                      }),
                    }),
                  }),
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "absolute contents left-[76.88px] top-[3989px]",
            "data-node-id": "205:14",
            children: [
              /* @__PURE__ */ jsxs("p", {
                className:
                  "[word-break:break-word] absolute font-['Poppins:ExtraBold'] h-[42.353px] leading-[0] left-[76.88px] not-italic text-[0px] text-black top-[calc(50%+324px)] tracking-[-2.2588px] w-[426.353px]",
                "data-node-id": "133:2",
                children: [
                  /* @__PURE__ */ jsx("span", {
                    className: "leading-[normal] text-[#f6ac04] text-[37.647px]",
                    children: "Develop",
                  }),
                  /* @__PURE__ */ jsx("span", {
                    className: "leading-[normal] text-[37.647px]",
                    children: ` `,
                  }),
                  /* @__PURE__ */ jsx("span", {
                    className: "leading-[normal] text-[#0144ab] text-[37.647px]",
                    children: "Your Brand",
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className: "absolute contents left-[76.88px] top-[4062.18px]",
                "data-node-id": "244:253",
                children: /* @__PURE__ */ jsx(BrandSteps, {}),
              }),
            ],
          }),
          /* @__PURE__ */ jsx("div", {
            className:
              "absolute h-[396.24px] left-[651px] rounded-[16.94px] top-[4007px] w-[704.052px]",
            "data-node-id": "413:613",
            "data-name": "Mr. Farrukh-team 1",
            children: /* @__PURE__ */ jsx("img", {
              alt: "HRwala executive team spotlight",
              className:
                "absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16.94px] size-full",
              src: imgMrFarrukhTeam1,
            }),
          }),
        ],
      }),
    ],
  });
}
// src/App.tsx
var DESIGN_WIDTH = 1440;
var getWidth = () =>
  typeof window === "undefined" ? DESIGN_WIDTH : document.documentElement.clientWidth;
function App() {
  const [width, setWidth] = useState(getWidth);
  const canvas = useRef(null);
  const mobile = width <= 767;
  const scale = width / DESIGN_WIDTH;
  useEffect(() => {
    const resize = () => setWidth(getWidth());
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  useLayoutEffect(() => {
    if (!mobile) return;
    const page = canvas.current?.querySelector(".design-page");
    if (!page) return;
    const changed = [];
    const visit = (parent) => {
      Array.from(parent.children).forEach((child) => {
        if (!(child instanceof HTMLElement)) return;
        if (
          child.matches(
            '.service-card-group, .hr-video-preview, [data-node-id="440:14062"], [data-node-id="440:14068"], [data-name="Straight-on portrait in charcoal suit"]',
          )
        )
          return;
        const css = getComputedStyle(child);
        if (css.display === "contents") {
          visit(child);
          return;
        }
        if (css.position !== "absolute") return;
        const top = Number.parseFloat(css.top);
        if (!Number.isFinite(top)) return;
        if (top >= 1250) {
          child.style.setProperty("--mobile-original-top", `${top}px`);
          child.classList.add("mobile-later-section");
          changed.push(child);
        } else if (top === 0 && child.offsetHeight >= 7e3) visit(child);
      });
    };
    visit(page);
    return () =>
      changed.forEach((child) => {
        child.classList.remove("mobile-later-section");
        child.style.removeProperty("--mobile-original-top");
      });
  }, [mobile]);
  useEffect(() => {
    if (window.location.hash !== "#certifications") return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("certifications")?.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return /* @__PURE__ */ jsxs(Fragment, {
    children: [
      /* @__PURE__ */ jsx("main", {
        className: "design-viewport",
        style: { height: (mobile ? 8780 : 7587.06) * scale },
        "aria-label": "HRwala landing page",
        children: /* @__PURE__ */ jsx("div", {
          ref: canvas,
          className: "design-canvas",
          style: { transform: `scale(${scale}) translateX(-50%)` },
          children: /* @__PURE__ */ jsx(Desktop1, { className: "design-page" }),
        }),
      }),
      /* @__PURE__ */ jsx("div", {
        className: "design-page discover-fixed-header-canvas",
        style: { transform: `scale(${scale}) translateX(-50%)` },
        children: /* @__PURE__ */ jsx(SiteHeader, {}),
      }),
    ],
  });
}
// src/job-portal/useEnhancedSearch.ts
function useEnhancedSearch(query) {
  const [result, setResult] = useState({
    query: "",
    expansions: [],
  });
  useEffect(() => {
    let active = true;
    if (!query.trim() || true) return;
    const controller = new AbortController();
    supabase.functions
      .invoke("search-expansion", {
        body: { query: query.slice(0, 160) },
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (active)
          setResult({
            query,
            expansions: Array.isArray(data?.expansions) ? data.expansions : [],
          });
      })
      .catch(() => {});
    return () => {
      active = false;
      controller.abort();
    };
  }, [query]);
  return result.query === query ? result.expansions : [];
}
// src/job-portal/PublicJobCard.tsx
function PublicJobCard({ job, onOpen, companyLogo }) {
  const [shareStatus, setShareStatus] = useState("");
  const jobMode = jobTypeLabel(job.type);
  const workMode = job.record?.workMode || jobWorkMode(job.type, job.city);
  async function shareJob(event) {
    event.preventDefault();
    event.stopPropagation();
    const url = new URL(
      `/jobs?job=${encodeURIComponent(job.id)}`,
      window.location.origin,
    ).toString();
    try {
      if (navigator.share && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent))
        await navigator.share({
          title: job.title,
          text: `Job opening: ${job.title}`,
          url,
        });
      else {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
        else {
          const temporary = document.createElement("textarea");
          temporary.value = url;
          temporary.style.position = "fixed";
          temporary.style.opacity = "0";
          document.body.appendChild(temporary);
          temporary.select();
          const copied = document.execCommand("copy");
          temporary.remove();
          if (!copied) throw new Error("Copy unavailable");
        }
        setShareStatus("Link copied");
        window.setTimeout(() => setShareStatus(""), 2200);
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setShareStatus("Could not share link");
      window.setTimeout(() => setShareStatus(""), 2200);
    }
  }
  return /* @__PURE__ */ jsxs("article", {
    className: `public-job-card${job.featured ? " is-featured" : ""}`,
    "data-job-id": job.id,
    children: [
      job.featured &&
        /* @__PURE__ */ jsx("img", {
          className: "public-featured-badge",
          src: "/hrwala-job-portal/assets/Yellow Featured badge with thicker white ring.png",
          alt: "Featured job",
        }),
      /* @__PURE__ */ jsxs("a", {
        href: job.record ? jobPath(job.record) : `/jobs?q=${encodeURIComponent(job.title)}`,
        className: "public-job-main",
        onClick: (event) => {
          if (!event.ctrlKey && !event.metaKey && !event.shiftKey && event.button === 0) {
            event.preventDefault();
            event.currentTarget.blur();
            onOpen(job);
          }
        },
        "aria-label": `View ${job.title} at ${job.company}`,
        children: [
          /* @__PURE__ */ jsxs("div", {
            className: "public-job-summary-row",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "public-job-head",
                children: [
                  /* @__PURE__ */ jsx("h3", { children: job.title }),
                  /* @__PURE__ */ jsx("p", { children: job.company }),
                  companyLogo &&
                    /* @__PURE__ */ jsx("img", {
                      className: "public-job-company-logo",
                      src: companyLogo,
                      alt: `${job.company} logo`,
                      loading: "lazy",
                      onError: (event) => {
                        event.currentTarget.style.display = "none";
                      },
                    }),
                ],
              }),
              /* @__PURE__ */ jsx("strong", {
                className: "public-job-salary",
                children: salaryLabel(job.record?.salaryRange) || "Salary not disclosed",
              }),
            ],
          }),
          job.record &&
            /* @__PURE__ */ jsxs("div", {
              className: "public-job-extra",
              "aria-label": "More job information",
              children: [
                job.record.experienceYears &&
                  /* @__PURE__ */ jsxs("span", {
                    children: [
                      /* @__PURE__ */ jsx("b", { children: "Experience:" }),
                      " ",
                      job.record.experienceYears,
                    ],
                  }),
                job.record.education &&
                  /* @__PURE__ */ jsxs("span", {
                    children: [
                      /* @__PURE__ */ jsx("b", { children: "Education:" }),
                      " ",
                      job.record.education,
                    ],
                  }),
                job.record.timeline &&
                  /* @__PURE__ */ jsxs("span", {
                    children: [
                      /* @__PURE__ */ jsx("b", { children: "Apply by:" }),
                      " ",
                      formatJobDeadline(job.record.timeline),
                    ],
                  }),
              ],
            }),
          /* @__PURE__ */ jsx("div", {
            className: "public-job-meta",
            children: /* @__PURE__ */ jsxs("div", {
              className: "public-job-chips",
              children: [
                /* @__PURE__ */ jsxs("span", {
                  className: "public-job-location",
                  children: [
                    job.city,
                    /* @__PURE__ */ jsx("span", {
                      "aria-hidden": "true",
                      children: " · ",
                    }),
                    job.remote ? "Remote" : workMode,
                  ],
                }),
                jobMode &&
                  /* @__PURE__ */ jsx("span", {
                    className: "public-job-type",
                    children: jobMode,
                  }),
              ],
            }),
          }),
        ],
      }),
      /* @__PURE__ */ jsx("button", {
        type: "button",
        className: "public-job-share",
        onClick: shareJob,
        "aria-label": `Share ${job.title}`,
        title: "Share this job",
        children: /* @__PURE__ */ jsxs("svg", {
          viewBox: "0 0 24 24",
          "aria-hidden": "true",
          children: [
            /* @__PURE__ */ jsx("circle", {
              cx: "18",
              cy: "5",
              r: "3",
            }),
            /* @__PURE__ */ jsx("circle", {
              cx: "6",
              cy: "12",
              r: "3",
            }),
            /* @__PURE__ */ jsx("circle", {
              cx: "18",
              cy: "19",
              r: "3",
            }),
            /* @__PURE__ */ jsx("path", { d: "m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2" }),
          ],
        }),
      }),
      shareStatus && typeof document !== "undefined"
        ? createPortal(
            /* @__PURE__ */ jsx("span", {
              className: "public-job-share-status is-visible",
              role: "status",
              "aria-live": "polite",
              children: shareStatus,
            }),
            document.body,
          )
        : null,
    ],
  });
}
// src/job-portal/CitySelect.tsx
function CitySelect({ value, onChange, allowRemote = true, placeholder }) {
  const cityPlaceholder = placeholder || (allowRemote ? "City or Remote" : "City");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const root = useRef(null);
  const input = useRef(null);
  const id = useId();
  const cities = useMemo(
    () =>
      alphabeticalOptions(
        pakistanCities.filter((city) => matchesOption(city, value)),
        (city) => city,
      ),
    [value],
  );
  const options = useMemo(() => {
    const result = [
      ...cities.map((city) => ({
        label: city,
        value: city,
      })),
    ];
    if (allowRemote && matchesOption("Remote", value))
      result.push({
        label: "Remote",
        value: "Remote",
      });
    const sorted = alphabeticalOptions(result, (option) => option.label);
    if (!value.trim() || matchesOption("All cities", value))
      sorted.unshift({
        label: "All cities",
        value: "",
      });
    return sorted;
  }, [allowRemote, cities, value]);
  useEffect(() => {
    function outside(event) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setOpen(false);
        setActive(-1);
      }
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  useEffect(() => {
    if (open && active >= 0)
      root.current
        ?.querySelector(`[data-option-index="${active}"]`)
        ?.scrollIntoView({ block: "nearest" });
  }, [active, open]);
  function select(city) {
    onChange(city);
    setOpen(false);
    setActive(-1);
    input.current?.focus();
  }
  return /* @__PURE__ */ jsxs("div", {
    className: "jp-city",
    ref: root,
    onBlur: (event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        setOpen(false);
        setActive(-1);
      }
    },
    children: [
      /* @__PURE__ */ jsx("img", {
        className: "jp-city-icon",
        src: "/hrwala-job-portal/assets/imgGroup.svg",
        alt: "",
        width: "18",
        height: "22",
      }),
      /* @__PURE__ */ jsx("input", {
        ref: input,
        className: "jp-city-input",
        type: "text",
        value,
        placeholder: cityPlaceholder,
        "aria-label": cityPlaceholder,
        role: "combobox",
        "aria-autocomplete": "list",
        "aria-expanded": open,
        "aria-controls": id,
        "aria-activedescendant": open && active >= 0 ? `${id}-${active}` : void 0,
        autoComplete: "off",
        onFocus: () => setOpen(true),
        onChange: (event) => {
          onChange(event.target.value);
          setActive(-1);
          setOpen(true);
        },
        onKeyDown: (event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            setOpen(false);
            setActive(-1);
          } else if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
            setActive((current) => Math.min(current + 1, options.length - 1));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
            setActive((current) => (current < 0 ? options.length - 1 : Math.max(current - 1, 0)));
          } else if (event.key === "Enter" && open && active >= 0) {
            event.preventDefault();
            select(options[active].value);
          } else if (event.key === "Enter") setOpen(false);
        },
      }),
      /* @__PURE__ */ jsx("button", {
        type: "button",
        className: "jp-city-arrow",
        "aria-label": open ? "Close city options" : "Open city options",
        "aria-expanded": open,
        onMouseDown: (event) => event.preventDefault(),
        onClick: () => {
          input.current?.focus();
          setOpen(!open);
          setActive(-1);
        },
        children: /* @__PURE__ */ jsx("svg", {
          width: "16",
          height: "16",
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "#0144ab",
          strokeWidth: "2",
          strokeLinecap: "round",
          strokeLinejoin: "round",
          "aria-hidden": "true",
          children: /* @__PURE__ */ jsx("path", { d: "m6 9 6 6 6-6" }),
        }),
      }),
      open &&
        /* @__PURE__ */ jsx("div", {
          className: "jp-city-menu",
          children: /* @__PURE__ */ jsxs("div", {
            role: "listbox",
            id,
            "aria-label": "Pakistan cities",
            className: "jp-city-listbox jp-city-scroll",
            children: [
              options.map((option, index) =>
                /* @__PURE__ */ jsxs(
                  "div",
                  {
                    id: `${id}-${index}`,
                    role: "option",
                    "aria-selected": value === option.value,
                    "data-option-index": index,
                    className: `${active === index ? "active " : ""}${option.value === "Remote" ? "jp-remote" : ""}`,
                    onMouseDown: (event) => event.preventDefault(),
                    onClick: () => select(option.value),
                    children: [
                      option.label,
                      value &&
                        value === option.value &&
                        /* @__PURE__ */ jsx("span", {
                          "aria-hidden": "true",
                          children: "✓",
                        }),
                    ],
                  },
                  option.label,
                ),
              ),
              !cities.length &&
                value.trim() &&
                /* @__PURE__ */ jsxs("div", {
                  role: "option",
                  "aria-selected": false,
                  className: "jp-city-custom",
                  onMouseDown: (event) => event.preventDefault(),
                  onClick: () => select(value.trim()),
                  children: ["Use “", value.trim(), "”"],
                }),
              !cities.length &&
                !value.trim() &&
                /* @__PURE__ */ jsx("p", {
                  className: "jp-city-empty",
                  children: "No matching cities",
                }),
            ],
          }),
        }),
    ],
  });
}
// src/job-portal/jobs.ts
function filterJobs(jobs, query, city, browse) {
  const q = query.trim().toLowerCase(),
    location = city.trim().toLowerCase();
  return jobs.filter((job) => {
    const text = [job.title, job.company, job.role, job.sector, job.type, job.city]
      .join(" ")
      .toLowerCase();
    const queryMatch = relatedMatch(
      q,
      `${text} ${job.description || ""} ${job.record?.skills || ""} ${job.record?.technicalSkills || ""}`,
    );
    const cityMatch =
      !location ||
      (location === "remote"
        ? job.remote === true
        : job.city.toLowerCase().includes(location) ||
          ["pakistan", "multiple cities"].includes(job.city.toLowerCase()));
    const value = browse?.value.toLowerCase();
    const map = {
      Role: job.role,
      City: job.city,
      Company: job.company,
      Sector: job.sector,
      "Job Type": job.type,
      Experience: job.experience,
    };
    const browseMatch =
      !browse ||
      (browse.tab === "Role"
        ? [job.role, job.sector].some((v) => v.toLowerCase() === value)
        : (map[browse.tab] || "").toLowerCase() === value);
    return queryMatch && cityMatch && browseMatch;
  });
}
// src/job-portal/backend.ts
var config = {
  BASE_URL: "/",
  DEV: false,
  MODE: "production",
  PROD: true,
  SSR: true,
};
var url = config.VITE_SUPABASE_URL || "https://tuoefnaaroqhguyuwson.supabase.co";
var key =
  config.VITE_SUPABASE_PUBLISHABLE_KEY ||
  config.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_o8mNxrNvN4GtAHpSoSTrOA_X9gNe0Y_";
async function insert(table, values) {
  const response = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(values),
    signal: AbortSignal.timeout(15e3),
  });
  if (!response.ok) {
    if ((await response.json().catch(() => ({}))).code === "23505")
      throw new Error("This email is already subscribed.");
    throw new Error("Unable to submit right now. Please try again.");
  }
}
var subscribe = (email) => insert("newsletter_subscribers", { email: email.trim().toLowerCase() });
var sendInquiry = (form) =>
  insert("inquiries", {
    name: form.name.trim(),
    email: form.email.trim().toLowerCase(),
    phone: form.phone.trim() || null,
    inquiry: "General Inquiry",
    message: form.message.trim(),
  });
// src/job-portal/pwa.ts
var deferred = null;
var isIOS = () =>
  /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
var isMobile = () =>
  isIOS() ||
  /Android/i.test(navigator.userAgent) ||
  (navigator.maxTouchPoints > 1 && matchMedia("(max-width:1024px)").matches);
function useInstallApp() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const update = () => setMobile(isMobile());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  async function install() {
    if (matchMedia("(display-mode: standalone)").matches || navigator.standalone)
      return "HRwala is already running as an app.";
    if (deferred) {
      const prompt = deferred;
      deferred = null;
      await prompt.prompt();
      return (await prompt.userChoice).outcome === "accepted"
        ? null
        : "Installation was cancelled. You can try again from your browser menu.";
    }
    if (isIOS())
      return "On iPhone or iPad: open this page in Safari, tap Share, then Add to Home Screen and Add. The app name is HRwala.";
    if (!isMobile())
      return "In Chrome or Edge, open the browser menu and select Install app. If available, you can also use the install icon in the address bar.";
    return "Open this website in Chrome on your phone. Tap the browser menu (⋮), then Install app or Add to Home screen. The app name is HRwala. If installation is not available yet, refresh once and try again.";
  }
  return {
    mobile,
    install,
  };
}
// src/VideoPopup.tsx
function VideoPopup({ src, title, previewClassName = "" }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const previewRef = useRef(null);
  const previewStartedRef = useRef(false);
  const videoRef = useRef(null);
  const triggerRef = useRef(null);
  const closeRef = useRef(null);
  useEffect(() => {
    const video = previewRef.current;
    if (!video) return;
    if (!("IntersectionObserver" in window)) return () => video.pause();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (open || !entry.isIntersecting) video.pause();
        else if (previewStartedRef.current) video.play().catch(() => {});
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [open, src]);
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "Tab") {
        if (event.shiftKey && document.activeElement === closeRef.current) {
          event.preventDefault();
          videoRef.current?.focus();
        } else if (!event.shiftKey && document.activeElement === videoRef.current) {
          event.preventDefault();
          closeRef.current?.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [open]);
  return /* @__PURE__ */ jsxs(Fragment, {
    children: [
      /* @__PURE__ */ jsxs("div", {
        className: `video-popup-preview ${previewClassName}`,
        children: [
          /* @__PURE__ */ jsx("video", {
            ref: previewRef,
            src,
            muted: true,
            loop: true,
            playsInline: true,
            preload: "metadata",
            "aria-hidden": "true",
            tabIndex: -1,
            onError: () => setFailed(true),
            onContextMenu: (event) => event.preventDefault(),
          }),
          /* @__PURE__ */ jsx("button", {
            ref: triggerRef,
            type: "button",
            className: "video-popup-trigger",
            "aria-label": `Play ${title}`,
            "aria-haspopup": "dialog",
            onClick: () => {
              setFailed(false);
              previewStartedRef.current = false;
              setOpen(true);
            },
            children: /* @__PURE__ */ jsx("span", {
              className: "video-popup-play",
              "aria-hidden": "true",
              children: "▶",
            }),
          }),
          failed &&
            /* @__PURE__ */ jsx("span", {
              className: "video-popup-error",
              children: "Video load nahi hui.",
            }),
        ],
      }),
      open &&
        createPortal(
          /* @__PURE__ */ jsx("div", {
            className: "hr-video-backdrop",
            onClick: (event) => {
              if (event.target === event.currentTarget) setOpen(false);
            },
            children: /* @__PURE__ */ jsxs("section", {
              className: "hr-video-dialog",
              role: "dialog",
              "aria-modal": "true",
              "aria-label": `${title} video`,
              children: [
                /* @__PURE__ */ jsx("button", {
                  ref: closeRef,
                  type: "button",
                  className: "hr-video-close",
                  onClick: () => setOpen(false),
                  children: "Close ✕",
                }),
                /* @__PURE__ */ jsx("video", {
                  ref: videoRef,
                  src,
                  autoPlay: true,
                  playsInline: true,
                  preload: "metadata",
                  tabIndex: 0,
                  onError: () => setFailed(true),
                  onContextMenu: (event) => event.preventDefault(),
                }),
                failed &&
                  /* @__PURE__ */ jsx("p", {
                    role: "status",
                    children: "Video load nahi hui.",
                  }),
              ],
            }),
          }),
          document.body,
        ),
    ],
  });
}
// src/job-portal/JobPortalPage.tsx
var base = "/hrwala-job-portal/assets/";
var asset = (name) => base + name;
var featuredEmployees = [
  [
    "Amaan",
    "Amaan.mp4",
    "Creative Designer Professional with 6+ years of experience managing international projects, creative teams, client relationships, technical production, and cross-functional delivery operations.",
  ],
  [
    "Ayesha Tariq",
    "Ayesha Tariq.mp4",
    "HR professional with experience in recruitment, onboarding, HRIS, employee records, administration and people management across retail, hospitality, events and technology sectors.",
  ],
  [
    "Chef Zaheer",
    "Chef Zaheer.mp4",
    "Executive Chef with 24+ years leading luxury hotel, resort, and Michelin-starred culinary operations worldwide, driving revenue growth, cost control, and world-class guest experience.",
  ],
  [
    "Fatma Tariq",
    "Fatma Tariq.mp4",
    "Fashion marketing and merchandising graduate with social content experience at LAAM, blending trend insight, data skills, and a self-taught artist's creative eye.",
  ],
  [
    "Imaan Rao",
    "Imaan Rao.mp4",
    "Investment and real estate professional with UAE experience, specializing in strategic advisory, property consultancy, media marketing, client relations, and bilingual communication, seeking new opportunities.",
  ],
];
var areaCities = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Hyderabad",
  "Hunza",
  "Gilgit",
  "Skardu",
  "Muzaffarabad",
  "Sukkur",
];
var sectors = [
  "Business Development",
  "Information Technology",
  "Manufacturing",
  "Recruitment",
  "Services",
  "Education",
  "Banking",
  "Real Estate",
  "Healthcare",
  "Insurance",
  "N.G.O.",
  "Retail",
  "Accounting",
  "Travel",
  "Call Center",
  "Construction",
  "BPO",
  "Consultants",
  "Electronics",
];
var roleTitles = `
Accounts Executive
Accounts Officer
Admin Executive
Admin Officer
Area Manager Admin
Area Manager Business Development
Area Manager Commercial
Area Manager Credit
Area Manager Distribution
Area Manager Finance
Area Manager HR
Area Manager Logistics
Area Manager Marketing
Area Manager Operations
Area Manager Procurement
Area Manager Production
Area Manager Recruitment
Area Manager Retail
Area Manager Sales
Area Manager Technical
Assistant Director Admin
Assistant Director Audit
Assistant Director Business Development
Assistant Director Commercial
Assistant Director Compliance
Assistant Director Distribution
Assistant Director Engineering
Assistant Director F&B
Assistant Director Finance
Assistant Director HR
Assistant Director IT
Assistant Director Legal
Assistant Director Logistics
Assistant Director Maintenance
Assistant Director Marketing
Assistant Director Operations
Assistant Director Planning
Assistant Director Procurement
Assistant Director Production
Assistant Director Projects
Assistant Director Quality
Assistant Director Retail
Assistant Director Risk
Assistant Director Rooms
Assistant Director Sales
Assistant Director Strategy
Assistant Director Supply Chain
Assistant Director Technical
Assistant Director Training
Assistant Director Treasury
Assistant Manager Accounts
Assistant Manager Admin
Assistant Manager Audit
Assistant Manager Banquets
Assistant Manager Brand
Assistant Manager Business Development
Assistant Manager Commercial
Assistant Manager Communications
Assistant Manager Compliance
Assistant Manager Credit
Assistant Manager Customer Care
Assistant Manager Digital
Assistant Manager Distribution
Assistant Manager Engineering
Assistant Manager F&B
Assistant Manager Finance
Assistant Manager Front Office
Assistant Manager Housekeeping
Assistant Manager HR
Assistant Manager IT
Assistant Manager Legal
Assistant Manager Logistics
Assistant Manager Maintenance
Assistant Manager Marketing
Assistant Manager Operations
Assistant Manager Payroll
Assistant Manager Planning
Assistant Manager Procurement
Assistant Manager Production
Assistant Manager Projects
Assistant Manager Quality
Assistant Manager Recruitment
Assistant Manager Reservations
Assistant Manager Retail
Assistant Manager Revenue
Assistant Manager Risk
Assistant Manager Rooms
Assistant Manager Safety
Assistant Manager Sales
Assistant Manager Security
Assistant Manager Store
Assistant Manager Strategy
Assistant Manager Supply Chain
Assistant Manager Tax
Assistant Manager Technical
Assistant Manager Training
Assistant Manager Treasury
Assistant Manager Warehouse
Audit Executive
Audit Officer
Banquet Manager
Bar Manager
Barista
Bartender
Bell Captain
Business Analyst
Business Development Executive
Business Development Officer
Cashier
Chef de Partie
Chief Accountant
Chief Commercial Officer
Chief Compliance Officer
Chief Engineer
Chief Executive Officer
Chief Financial Officer
Chief HR Officer
Chief Information Officer
Chief Internal Auditor
Chief Legal Officer
Chief Marketing Officer
Chief of Operations
Chief of Sales
Chief of Staff
Chief Operating Officer
Chief Risk Officer
Chief Sales Officer
Chief Security Officer
Chief Steward
Chief Strategy Officer
Chief Technology Officer
Commercial Executive
Commercial Officer
Commis Chef
Company Secretary
Compliance Executive
Compliance Officer
Concierge
Content Writer
Country Manager Admin
Country Manager Business Development
Country Manager Commercial
Country Manager Credit
Country Manager Distribution
Country Manager Finance
Country Manager HR
Country Manager Logistics
Country Manager Marketing
Country Manager Operations
Country Manager Procurement
Country Manager Production
Country Manager Recruitment
Country Manager Retail
Country Manager Sales
Country Manager Technical
Credit Executive
Credit Officer
Customer Care Executive
Customer Care Officer
Data Analyst
Deputy Director Admin
Deputy Director Audit
Deputy Director Business Development
Deputy Director Commercial
Deputy Director Compliance
Deputy Director Distribution
Deputy Director Engineering
Deputy Director F&B
Deputy Director Finance
Deputy Director HR
Deputy Director IT
Deputy Director Legal
Deputy Director Logistics
Deputy Director Maintenance
Deputy Director Marketing
Deputy Director Operations
Deputy Director Planning
Deputy Director Procurement
Deputy Director Production
Deputy Director Projects
Deputy Director Quality
Deputy Director Retail
Deputy Director Risk
Deputy Director Rooms
Deputy Director Sales
Deputy Director Strategy
Deputy Director Supply Chain
Deputy Director Technical
Deputy Director Training
Deputy Director Treasury
Deputy Manager Accounts
Deputy Manager Admin
Deputy Manager Audit
Deputy Manager Banquets
Deputy Manager Brand
Deputy Manager Business Development
Deputy Manager Commercial
Deputy Manager Communications
Deputy Manager Compliance
Deputy Manager Credit
Deputy Manager Customer Care
Deputy Manager Digital
Deputy Manager Distribution
Deputy Manager Engineering
Deputy Manager F&B
Deputy Manager Finance
Deputy Manager Front Office
Deputy Manager Housekeeping
Deputy Manager HR
Deputy Manager IT
Deputy Manager Legal
Deputy Manager Logistics
Deputy Manager Maintenance
Deputy Manager Marketing
Deputy Manager Operations
Deputy Manager Payroll
Deputy Manager Planning
Deputy Manager Procurement
Deputy Manager Production
Deputy Manager Projects
Deputy Manager Quality
Deputy Manager Recruitment
Deputy Manager Reservations
Deputy Manager Retail
Deputy Manager Revenue
Deputy Manager Risk
Deputy Manager Rooms
Deputy Manager Safety
Deputy Manager Sales
Deputy Manager Security
Deputy Manager Store
Deputy Manager Strategy
Deputy Manager Supply Chain
Deputy Manager Tax
Deputy Manager Technical
Deputy Manager Training
Deputy Manager Treasury
Deputy Manager Warehouse
Director Admin
Director Audit
Director Business Development
Director Commercial
Director Compliance
Director Distribution
Director Engineering
Director F&B
Director Finance
Director HR
Director IT
Director Legal
Director Logistics
Director Maintenance
Director Marketing
Director Operations
Director Planning
Director Procurement
Director Production
Director Projects
Director Quality
Director Retail
Director Risk
Director Rooms
Director Sales
Director Strategy
Director Supply Chain
Director Technical
Director Training
Director Treasury
Doorman
Driver
Duty Manager
Executive Assistant
Executive Chef
Executive Director
Executive Housekeeper
Finance Executive
Finance Officer
Financial Controller
General Manager Accounts
General Manager Admin
General Manager Audit
General Manager Banquets
General Manager Brand
General Manager Business Development
General Manager Commercial
General Manager Communications
General Manager Compliance
General Manager Credit
General Manager Customer Care
General Manager Digital
General Manager Distribution
General Manager Engineering
General Manager F&B
General Manager Finance
General Manager Front Office
General Manager Housekeeping
General Manager HR
General Manager IT
General Manager Legal
General Manager Logistics
General Manager Maintenance
General Manager Marketing
General Manager Operations
General Manager Payroll
General Manager Planning
General Manager Procurement
General Manager Production
General Manager Projects
General Manager Quality
General Manager Recruitment
General Manager Reservations
General Manager Retail
General Manager Revenue
General Manager Risk
General Manager Rooms
General Manager Safety
General Manager Sales
General Manager Security
General Manager Store
General Manager Strategy
General Manager Supply Chain
General Manager Tax
General Manager Technical
General Manager Training
General Manager Treasury
General Manager Warehouse
Graphic Designer
Guest Relations
Head Admin
Head Audit
Head Business Development
Head Chef
Head Commercial
Head Compliance
Head Distribution
Head Engineering
Head F&B
Head Finance
Head HR
Head IT
Head Legal
Head Logistics
Head Maintenance
Head Marketing
Head Operations
Head Planning
Head Procurement
Head Production
Head Projects
Head Quality
Head Retail
Head Risk
Head Rooms
Head Sales
Head Strategy
Head Supply Chain
Head Technical
Head Training
Head Treasury
Head Waiter
Hostess
HR Executive
HR Officer
IT Executive
IT Officer
Kitchen Manager
Laundry Manager
Lecturer
Legal Executive
Legal Officer
Logistics Executive
Logistics Officer
Manager Accounts
Manager Admin
Manager Audit
Manager Banquets
Manager Brand
Manager Business Development
Manager Commercial
Manager Communications
Manager Compliance
Manager Credit
Manager Customer Care
Manager Digital
Manager Distribution
Manager Engineering
Manager F&B
Manager Finance
Manager Front Office
Manager Housekeeping
Manager HR
Manager IT
Manager Legal
Manager Logistics
Manager Maintenance
Manager Marketing
Manager Operations
Manager Payroll
Manager Planning
Manager Procurement
Manager Production
Manager Projects
Manager Quality
Manager Recruitment
Manager Reservations
Manager Retail
Manager Revenue
Manager Risk
Manager Rooms
Manager Safety
Manager Sales
Manager Security
Manager Store
Manager Strategy
Manager Supply Chain
Manager Tax
Manager Technical
Manager Training
Manager Treasury
Manager Warehouse
Managing Director
Marketing Executive
Marketing Officer
Medical Officer
Medical Representative
Merchandiser
Night Auditor
Night Manager
Operations Executive
Operations Officer
Pastry Chef
Payroll Executive
Payroll Officer
President
Principal
Procurement Executive
Procurement Officer
Production Executive
Production Officer
Project Engineer
Projects Executive
Projects Officer
Quality Executive
Quality Officer
Receptionist
Recruitment Executive
Recruitment Officer
Regional Manager Admin
Regional Manager Business Development
Regional Manager Commercial
Regional Manager Credit
Regional Manager Distribution
Regional Manager Finance
Regional Manager HR
Regional Manager Logistics
Regional Manager Marketing
Regional Manager Operations
Regional Manager Procurement
Regional Manager Production
Regional Manager Recruitment
Regional Manager Retail
Regional Manager Sales
Regional Manager Technical
Registrar
Restaurant Manager
Risk Executive
Risk Officer
Room Attendant
Safety Executive
Safety Officer
Sales Executive
Sales Officer
Secretary
Security Executive
Security Guard
Security Officer
Senior Accounts Executive
Senior Accounts Officer
Senior Admin Executive
Senior Admin Officer
Senior Audit Executive
Senior Audit Officer
Senior Business Development Executive
Senior Business Development Officer
Senior Commercial Executive
Senior Commercial Officer
Senior Compliance Executive
Senior Compliance Officer
Senior Credit Executive
Senior Credit Officer
Senior Customer Care Executive
Senior Customer Care Officer
Senior Finance Executive
Senior Finance Officer
Senior HR Executive
Senior HR Officer
Senior IT Executive
Senior IT Officer
Senior Legal Executive
Senior Legal Officer
Senior Logistics Executive
Senior Logistics Officer
Senior Manager Accounts
Senior Manager Admin
Senior Manager Audit
Senior Manager Banquets
Senior Manager Brand
Senior Manager Business Development
Senior Manager Commercial
Senior Manager Communications
Senior Manager Compliance
Senior Manager Credit
Senior Manager Customer Care
Senior Manager Digital
Senior Manager Distribution
Senior Manager Engineering
Senior Manager F&B
Senior Manager Finance
Senior Manager Front Office
Senior Manager Housekeeping
Senior Manager HR
Senior Manager IT
Senior Manager Legal
Senior Manager Logistics
Senior Manager Maintenance
Senior Manager Marketing
Senior Manager Operations
Senior Manager Payroll
Senior Manager Planning
Senior Manager Procurement
Senior Manager Production
Senior Manager Projects
Senior Manager Quality
Senior Manager Recruitment
Senior Manager Reservations
Senior Manager Retail
Senior Manager Revenue
Senior Manager Risk
Senior Manager Rooms
Senior Manager Safety
Senior Manager Sales
Senior Manager Security
Senior Manager Store
Senior Manager Strategy
Senior Manager Supply Chain
Senior Manager Tax
Senior Manager Technical
Senior Manager Training
Senior Manager Treasury
Senior Manager Warehouse
Senior Marketing Executive
Senior Marketing Officer
Senior Operations Executive
Senior Operations Officer
Senior Payroll Executive
Senior Payroll Officer
Senior Procurement Executive
Senior Procurement Officer
Senior Production Executive
Senior Production Officer
Senior Projects Executive
Senior Projects Officer
Senior Quality Executive
Senior Quality Officer
Senior Recruitment Executive
Senior Recruitment Officer
Senior Risk Executive
Senior Risk Officer
Senior Safety Executive
Senior Safety Officer
Senior Sales Executive
Senior Sales Officer
Senior Security Executive
Senior Security Officer
Senior Store Executive
Senior Store Officer
Senior Technical Executive
Senior Technical Officer
Senior Training Executive
Senior Training Officer
Senior Warehouse Executive
Senior Warehouse Officer
Site Engineer
Software Engineer
Sous Chef
Spa Manager
Staff Nurse
Steward
Store Executive
Store Keeper
Store Officer
Supervisor F&B
Supervisor Front Office
Supervisor Housekeeping
Supervisor Maintenance
Supervisor Production
Supervisor Quality
Supervisor Sales
Supervisor Security
Supervisor Store
Supervisor Warehouse
Teacher
Team Lead Customer Care
Team Lead Finance
Team Lead HR
Team Lead IT
Team Lead Marketing
Team Lead Operations
Team Lead Production
Team Lead Quality
Team Lead Sales
Technical Executive
Technical Officer
Territory Manager Admin
Territory Manager Business Development
Territory Manager Commercial
Territory Manager Credit
Territory Manager Distribution
Territory Manager Finance
Territory Manager HR
Territory Manager Logistics
Territory Manager Marketing
Territory Manager Operations
Territory Manager Procurement
Territory Manager Production
Territory Manager Recruitment
Territory Manager Retail
Territory Manager Sales
Territory Manager Technical
Training Executive
Training Officer
Vice President
Waiter
Warehouse Executive
Warehouse Officer
Web Developer
Zonal Manager Admin
Zonal Manager Business Development
Zonal Manager Commercial
Zonal Manager Credit
Zonal Manager Distribution
Zonal Manager Finance
Zonal Manager HR
Zonal Manager Logistics
Zonal Manager Marketing
Zonal Manager Operations
Zonal Manager Procurement
Zonal Manager Production
Zonal Manager Recruitment
Zonal Manager Retail
Zonal Manager Sales
Zonal Manager Technical

`
  .split(/\r?\n/)
  .map((role) => role.trim())
  .filter(Boolean);
var employerFiles = [3, 4, 5, 6, 7, 8, 9, 10, 11];
var employerNames = [
  "Hoverizon Tech Solutions",
  "Best Western",
  "PakNova Enterprise",
  "Premium employer",
  "Destinations Connect",
  "Escape",
  "Four Points by Sheraton",
  "Arch Villas",
  "SB",
];
var otherEmployers = [
  {
    name: "Khoj Resorts",
    image: "/assets/ff0a1.png",
  },
  {
    name: "Mushrooms",
    image: "/assets/d1f1e.png",
  },
  {
    name: "Pakistan Society of Hospitality Professionals",
    image: "/assets/f6a67.png",
  },
  {
    name: "Radisson Blu",
    image: "/assets/991c8.png",
  },
  {
    name: "Ramada",
    image: "/assets/e3016.png",
  },
  {
    name: "Sariya's",
    image: "/assets/90d1a.png",
  },
  {
    name: "Regal Immigration",
    image: "/assets/3bdd7.png",
  },
  {
    name: "Resorts Holding",
    image: "/assets/d6b72.png",
  },
  {
    name: "Riphah International University",
    image: "/assets/1ab0e.png",
  },
];
var employerSites = {
  "Hoverizon Tech Solutions": "https://hoverizontechsolutions.com/",
  "Best Western": "https://www.bestwestern.com/",
  "Four Points by Sheraton": "https://www.marriott.com/brands/four-points-by-sheraton.mi",
  "Khoj Resorts": "https://www.khojresorts.com/",
  "Radisson Blu": "https://www.radissonhotels.com/en-us/brand/radisson-blu",
  Ramada: "https://www.wyndhamhotels.com/ramada",
  "Riphah International University": "https://riphah.edu.pk/",
};
function EmployerLogo({ name, image, onBrowse }) {
  const url = employerSites[name];
  const logo = /* @__PURE__ */ jsx("img", {
    src: image,
    alt: name,
    width: "97",
    height: "55",
    loading: "lazy",
  });
  return url
    ? /* @__PURE__ */ jsx("a", {
        href: url,
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": `Visit ${name}`,
        children: logo,
      })
    : /* @__PURE__ */ jsx("button", {
        type: "button",
        "aria-label": `Browse ${name} jobs`,
        onClick: onBrowse,
        children: logo,
      });
}
function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const before = document.activeElement;
    ref.current?.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
      before?.focus({ preventScroll: true });
    };
  }, []);
  if (typeof document === "undefined") return null;
  return createPortal(
    /* @__PURE__ */ jsxs("dialog", {
      ref,
      className: "jp-modal",
      "aria-labelledby": "jp-modal-title",
      onCancel: (e) => {
        e.preventDefault();
        onClose();
      },
      onClick: (e) => {
        if (e.target === e.currentTarget) onClose();
      },
      children: [
        /* @__PURE__ */ jsx("button", {
          type: "button",
          className: "jp-close",
          "aria-label": "Close dialog",
          onClick: onClose,
          children: "×",
        }),
        /* @__PURE__ */ jsx("h2", {
          id: "jp-modal-title",
          children: title,
        }),
        children,
      ],
    }),
    document.body,
  );
}
function InquiryForm({ subject }) {
  const [busy, setBusy] = useState(false),
    [status, setStatus] = useState(""),
    [success, setSuccess] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget,
      data = new FormData(form);
    setBusy(true);
    setStatus("");
    try {
      await sendInquiry({
        name: String(data.get("name") || ""),
        email: String(data.get("email") || ""),
        phone: String(data.get("phone") || ""),
        message: `${subject}\n\n${String(data.get("message") || "")}`,
      });
      setSuccess(true);
      setStatus("Thank you. Your inquiry has been submitted to HRwala.");
      form.reset();
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Unable to submit your inquiry. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return /* @__PURE__ */ jsxs(Fragment, {
    children: [
      /* @__PURE__ */ jsx("p", {
        className: "jp-form-intro",
        children: "Share your details with the HRwala team.",
      }),
      /* @__PURE__ */ jsxs("form", {
        className: "jp-inquiry",
        onSubmit: submit,
        children: [
          /* @__PURE__ */ jsxs("label", {
            children: [
              "Full name",
              /* @__PURE__ */ jsx("input", {
                name: "name",
                autoComplete: "name",
                required: true,
                maxLength: 120,
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("label", {
            children: [
              "Email address",
              /* @__PURE__ */ jsx("input", {
                name: "email",
                type: "email",
                autoComplete: "email",
                required: true,
                maxLength: 254,
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("label", {
            children: [
              "Phone number",
              /* @__PURE__ */ jsx("input", {
                name: "phone",
                type: "tel",
                autoComplete: "tel",
                maxLength: 40,
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("label", {
            children: [
              "Message",
              /* @__PURE__ */ jsx("textarea", {
                name: "message",
                required: true,
                maxLength: 5e3,
                rows: 4,
              }),
            ],
          }),
          /* @__PURE__ */ jsx("button", {
            className: "jp-primary",
            disabled: busy || success,
            children: busy ? "Submitting…" : success ? "Submitted" : "Send inquiry",
          }),
          /* @__PURE__ */ jsx("p", {
            role: "status",
            className: "jp-status",
            children: status,
          }),
        ],
      }),
    ],
  });
}
function JobPortalPage({ initialJobs = readPrerenderJobs() } = {}) {
  const featuredTrack = useRef(null);
  useEffect(() => {
    const track = featuredTrack.current;
    const original = track?.querySelector(".jp-employee-set");
    if (!track || !original || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const clone = original.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.setAttribute("inert", "");
    clone.querySelectorAll("a, button, [tabindex]").forEach((element) => (element.tabIndex = -1));
    track.appendChild(clone);
    return () => clone.remove();
  }, []);
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroLeaving, setHeroLeaving] = useState(false);
  const wordMeasure = useRef(null);
  const [wordWidth, setWordWidth] = useState();
  useLayoutEffect(() => {
    const element = wordMeasure.current;
    if (!element) return;
    const measure = () => setWordWidth(element.offsetWidth);
    measure();
    document.fonts.addEventListener("loadingdone", measure);
    return () => document.fonts.removeEventListener("loadingdone", measure);
  }, [heroIndex]);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let holdTimer;
    let swapTimer;
    const schedule = () => {
      holdTimer = window.setTimeout(() => {
        setHeroLeaving(true);
        swapTimer = window.setTimeout(() => {
          setHeroIndex((index) => (index + 1) % 6);
          setHeroLeaving(false);
          schedule();
        }, 700);
      }, 2e3);
    };
    const updateMotion = () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(swapTimer);
      setHeroLeaving(false);
      if (!motion.matches) schedule();
    };
    updateMotion();
    motion.addEventListener("change", updateMotion);
    return () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(swapTimer);
      motion.removeEventListener("change", updateMotion);
    };
  }, []);
  const [jobs, setJobs] = useState(initialJobs),
    [live, setLive] = useState(false),
    [loadError, setLoadError] = useState(""),
    [loading, setLoading] = useState(false);
  const [query, setQuery] = useState(""),
    [city, setCity] = useState(""),
    [search, setSearch] = useState({
      query: "",
      city: "",
    });
  const [tab, setTab] = useState("Role"),
    [browse, setBrowse] = useState(null),
    [searched, setSearched] = useState(false);
  const tabsRef = useRef(null);
  const tabIndicatorRef = useRef(null);
  useLayoutEffect(() => {
    const tabs = tabsRef.current;
    const indicator = tabIndicatorRef.current;
    if (!tabs || !indicator) return;
    const updateIndicator = () => {
      const selected = tabs.querySelector('button[aria-selected="true"]');
      if (!selected) return;
      indicator.style.width = `${selected.offsetWidth}px`;
      indicator.style.height = `${selected.offsetHeight}px`;
      indicator.style.transform = `translate(${selected.offsetLeft}px, ${selected.offsetTop}px)`;
      indicator.style.visibility = "visible";
    };
    updateIndicator();
    const observer = new ResizeObserver(updateIndicator);
    observer.observe(tabs);
    window.addEventListener("resize", updateIndicator);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateIndicator);
    };
  }, [tab]);
  const [modal, setModal] = useState(null);
  const [email, setEmail] = useState(""),
    [newsletterBusy, setNewsletterBusy] = useState(false),
    [newsletterStatus, setNewsletterStatus] = useState("");
  const results = useRef(null),
    queryInput = useRef(null);
  const { mobile, install } = useInstallApp();
  const [viewportSize, setViewportSize] = useState(() => ({
    pageWidth: typeof document === "undefined" ? 1440 : document.documentElement.clientWidth,
    viewportWidth: typeof window === "undefined" ? 1440 : window.innerWidth,
  }));
  const { pageWidth, viewportWidth } = viewportSize;
  useLayoutEffect(() => {
    const updateWidth = () => {
      const next = {
        pageWidth: document.documentElement.clientWidth,
        viewportWidth: window.innerWidth,
      };
      setViewportSize((current) =>
        current.pageWidth === next.pageWidth && current.viewportWidth === next.viewportWidth
          ? current
          : next,
      );
    };
    const observer = new ResizeObserver(updateWidth);
    observer.observe(document.documentElement);
    window.addEventListener("resize", updateWidth);
    updateWidth();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateWidth);
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    let refreshing = false,
      queued = false,
      loaded = initialJobs.length > 0;
    async function refresh() {
      if (refreshing) {
        queued = true;
        return;
      }
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      refreshing = true;
      if (!loaded) setLoading(true);
      setLoadError("");
      try {
        const rows = await listPublicJobs(controller.signal);
        if (!controller.signal.aborted) {
          setJobs(rows);
          setLive(true);
          loaded = true;
          setLoadError("");
        }
      } catch (error) {
        if (!controller.signal.aborted && !loaded)
          setLoadError(error instanceof Error ? error.message : "Unable to load jobs.");
      } finally {
        refreshing = false;
        if (!controller.signal.aborted) {
          setLoading(false);
          if (queued) {
            queued = false;
            refresh();
          }
        }
      }
    }
    refresh();
    const update = () => {
      if (navigator.onLine !== false) refresh();
    };
    window.addEventListener("online", update);
    window.addEventListener(JOBS_EVENT, update);
    window.addEventListener("focus", update);
    const timer = window.setInterval(() => {
      if (!document.hidden && navigator.onLine !== false) update();
    }, 3e4);
    return () => {
      controller.abort();
      clearInterval(timer);
      window.removeEventListener("online", update);
      window.removeEventListener(JOBS_EVENT, update);
      window.removeEventListener("focus", update);
    };
  }, []);
  const expansions = useEnhancedSearch(search.query);
  const filtered = useMemo(
    () =>
      jobs.filter(
        (job) =>
          filterJobs([job], search.query, search.city, browse).length ||
          expansions.some((term) => filterJobs([job], term, search.city, browse).length),
      ),
    [jobs, search, browse, expansions],
  );
  const [interestOwner, setInterestOwner] = useState("");
  const [interestVersion, setInterestVersion] = useState(0);
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setInterestOwner(session?.user.id || "");
      if (session?.user.id) loadInterests(session.user.id);
    });
    const update = () => setInterestVersion((value) => value + 1);
    window.addEventListener("hrwala-interest-updated", update);
    return () => window.removeEventListener("hrwala-interest-updated", update);
  }, []);
  const topJobs = useMemo(
    () =>
      [...filtered]
        .sort(
          (a, b) =>
            (interestOwner
              ? interestScore(b, interestOwner) - interestScore(a, interestOwner)
              : 0) ||
            (Date.parse(b.record?.postedAt || "") || 0) -
              (Date.parse(a.record?.postedAt || "") || 0),
        )
        .slice(0, 12),
    [filtered, interestOwner, interestVersion],
  );
  const browseItems = useMemo(
    () =>
      tab === "City"
        ? pakistanCities
        : tab === "Company"
          ? [...new Set(jobs.map((job) => job.company))]
          : tab === "Role"
            ? roleTitles
            : tab === "Sector"
              ? sectors
              : tab === "Job Type"
                ? ["Full-time", "Part-time", "Contract", "Freelance", "Internship", "Remote"]
                : ["Fresh Graduate", "Entry Level", "Mid Level", "Senior Level", "Management"],
    [tab, jobs],
  );
  function scrollResults() {
    requestAnimationFrame(() =>
      results.current?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      }),
    );
  }
  function runSearch(e) {
    e?.preventDefault();
    recordInterest(query);
    setSearch({
      query,
      city,
    });
    setBrowse(null);
    setSearched(true);
    scrollResults();
  }
  function quickSearch(value) {
    setQuery(value);
    setSearch({
      query: value,
      city: "",
    });
    setCity("");
    setBrowse(null);
    setSearched(true);
    scrollResults();
  }
  function browseSearch(value) {
    setQuery("");
    setCity("");
    setSearch({
      query: "",
      city: "",
    });
    if (value === "Remote") {
      setSearch({
        query: "",
        city: "Remote",
      });
      setBrowse(null);
    } else
      setBrowse({
        tab,
        value,
      });
    setSearched(true);
    scrollResults();
  }
  function reset() {
    setQuery("");
    setCity("");
    setSearch({
      query: "",
      city: "",
    });
    setBrowse(null);
    setSearched(false);
  }
  async function newsletter(e) {
    e.preventDefault();
    if (newsletterBusy) return;
    setNewsletterBusy(true);
    setNewsletterStatus("");
    try {
      await subscribe(email);
      setNewsletterStatus("Thank you for subscribing!");
      setEmail("");
    } catch (error) {
      setNewsletterStatus(
        error instanceof Error ? error.message : "Unable to subscribe. Please try again.",
      );
    } finally {
      setNewsletterBusy(false);
    }
  }
  async function installApp() {
    const message = await install();
    if (message)
      setModal({
        kind: "info",
        title: "Install HRwala",
        message,
      });
  }
  function showAll() {
    history.pushState(
      {},
      "",
      `/jobs?q=${encodeURIComponent(search.query)}&city=${encodeURIComponent(search.city)}`,
    );
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo(0, 0);
  }
  return /* @__PURE__ */ jsxs("div", {
    className: "jp-page",
    style: { zoom: viewportWidth >= 768 ? pageWidth / 1440 : void 0 },
    children: [
      /* @__PURE__ */ jsx("a", {
        className: "jp-skip",
        href: "#jp-job-results",
        children: "Skip to jobs",
      }),
      /* @__PURE__ */ jsx("div", {
        className: "design-page jp-shared-header",
        style: { zoom: viewportWidth < 768 ? pageWidth / 1440 : void 0 },
        children: /* @__PURE__ */ jsx(SiteHeader, {}),
      }),
      /* @__PURE__ */ jsxs("main", {
        children: [
          /* @__PURE__ */ jsxs("section", {
            className: "jp-hero",
            "aria-labelledby": "jp-hero-title",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "jp-hero-copy",
                children: [
                  /* @__PURE__ */ jsxs("h1", {
                    id: "jp-hero-title",
                    children: [
                      /* @__PURE__ */ jsx("span", {
                        className: "jp-heading-window",
                        children: /* @__PURE__ */ jsx(
                          "span",
                          {
                            className: `jp-slide-text${heroLeaving ? " is-leaving" : ""}`,
                            children: ["Find a Job", "Post a Job"][heroIndex % 2],
                          },
                          heroIndex,
                        ),
                      }),
                      /* @__PURE__ */ jsx("br", {}),
                      /* @__PURE__ */ jsx("span", { children: "That Opens New Doors" }),
                    ],
                  }),
                  /* @__PURE__ */ jsxs("p", {
                    className: "jp-hero-subtitle",
                    children: [
                      "The Right",
                      " ",
                      /* @__PURE__ */ jsxs("span", {
                        className: "jp-word-window",
                        style: { width: wordWidth },
                        children: [
                          /* @__PURE__ */ jsx("span", {
                            ref: wordMeasure,
                            className: "jp-word-measure",
                            "aria-hidden": "true",
                            children: heroIndex % 2 === 0 ? "JOB" : "MAN",
                          }),
                          /* @__PURE__ */ jsx(
                            "span",
                            {
                              className: `jp-slide-text${heroLeaving ? " is-leaving" : ""}`,
                              children: heroIndex % 2 === 0 ? "JOB" : "MAN",
                            },
                            heroIndex,
                          ),
                        ],
                      }),
                      " ",
                      "Changes Everything.",
                    ],
                  }),
                  /* @__PURE__ */ jsx("p", {
                    className: "jp-hero-description",
                    children: "Connect with leading employers and employees across Pakistan.",
                  }),
                  /* @__PURE__ */ jsxs("form", {
                    className: "jp-search",
                    onSubmit: runSearch,
                    children: [
                      /* @__PURE__ */ jsx("input", {
                        ref: queryInput,
                        type: "search",
                        value: query,
                        onChange: (e) => setQuery(e.target.value),
                        placeholder: "AI-ready search: title, skill or company",
                        "aria-label": "Job title, skill or company",
                      }),
                      /* @__PURE__ */ jsx(CitySelect, {
                        value: city,
                        onChange: setCity,
                      }),
                      /* @__PURE__ */ jsx("button", {
                        className: "jp-primary",
                        type: "submit",
                        children: "Search jobs",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsxs("p", {
                    className: "jp-popular",
                    children: [
                      "Popular: ",
                      ["IT & Software", "Banking", "Sales", "Remote"].map((value, i) =>
                        /* @__PURE__ */ jsxs(
                          "span",
                          {
                            children: [
                              i > 0 &&
                                /* @__PURE__ */ jsx("span", {
                                  "aria-hidden": "true",
                                  children: " · ",
                                }),
                              /* @__PURE__ */ jsx("button", {
                                type: "button",
                                onClick: () =>
                                  value === "Remote"
                                    ? (setCity("Remote"),
                                      setQuery(""),
                                      setSearch({
                                        query: "",
                                        city: "Remote",
                                      }),
                                      setBrowse(null),
                                      setSearched(true),
                                      scrollResults())
                                    : quickSearch(
                                        value === "IT & Software"
                                          ? "Information Technology"
                                          : value,
                                      ),
                                children: value,
                              }),
                            ],
                          },
                          value,
                        ),
                      ),
                    ],
                  }),
                  /* @__PURE__ */ jsxs("div", {
                    className: "jp-hero-actions",
                    children: [
                      /* @__PURE__ */ jsx("button", {
                        type: "button",
                        className: "jp-primary",
                        onClick: () => {
                          queryInput.current?.focus();
                          queryInput.current?.scrollIntoView({
                            block: "center",
                            behavior: "smooth",
                          });
                        },
                        children: "Find a Job",
                      }),
                      /* @__PURE__ */ jsx("button", {
                        type: "button",
                        className: "jp-primary",
                        onClick: () =>
                          setModal({
                            kind: "contact",
                            subject: "Post a Job — Employer inquiry",
                          }),
                        children: "Post a Job",
                      }),
                      /* @__PURE__ */ jsx("button", {
                        type: "button",
                        className: "jp-primary",
                        onClick: () =>
                          setModal({
                            kind: "info",
                            title: "Coming Soon",
                            message: "This feature is coming soon.",
                          }),
                        children: "Freelancers",
                      }),
                      /* @__PURE__ */ jsx("button", {
                        type: "button",
                        className: "jp-app-button",
                        onClick: installApp,
                        title: mobile
                          ? "Install HRwala on your phone"
                          : "Install HRwala on your computer",
                        children: mobile ? "Mobile App" : "Desktop App",
                      }),
                    ],
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className: "jp-hero-portrait",
                children: /* @__PURE__ */ jsx("img", {
                  src: asset("Businesswoman with laptop on transparent background.png"),
                  alt: "Career advisor with a laptop",
                  width: "559",
                  height: "540",
                  fetchPriority: "high",
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("section", {
            className: "jp-browse",
            "aria-labelledby": "jp-browse-title",
            children: [
              /* @__PURE__ */ jsxs("h2", {
                id: "jp-browse-title",
                children: [/* @__PURE__ */ jsx("span", { children: "Browse" }), " Jobs"],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "jp-browse-layout",
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "jp-tabs",
                    role: "tablist",
                    "aria-label": "Browse jobs by",
                    ref: tabsRef,
                    children: [
                      /* @__PURE__ */ jsx("span", {
                        ref: tabIndicatorRef,
                        className: "jp-tabs-indicator",
                        "aria-hidden": "true",
                      }),
                      ["Role", "City", "Company", "Sector", "Job Type", "Experience"].map((t) =>
                        /* @__PURE__ */ jsx(
                          "button",
                          {
                            id: `jp-tab-${t.replace(" ", "-")}`,
                            type: "button",
                            role: "tab",
                            "aria-selected": tab === t,
                            "aria-controls": "jp-browse-panel",
                            onClick: () => setTab(t),
                            onKeyDown: (e) => {
                              if (
                                e.key === "ArrowDown" ||
                                e.key === "ArrowRight" ||
                                e.key === "ArrowLeft" ||
                                e.key === "ArrowUp"
                              ) {
                                e.preventDefault();
                                const buttons = Array.from(
                                  e.currentTarget.parentElement.querySelectorAll("button"),
                                );
                                const step =
                                  e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
                                const next =
                                  buttons[
                                    (buttons.indexOf(e.currentTarget) + step + buttons.length) %
                                      buttons.length
                                  ];
                                next.focus();
                                next.click();
                              }
                            },
                            children: t,
                          },
                          t,
                        ),
                      ),
                    ],
                  }),
                  /* @__PURE__ */ jsxs("div", {
                    className: "jp-browse-panel",
                    id: "jp-browse-panel",
                    role: "tabpanel",
                    "aria-labelledby": `jp-tab-${tab.replace(" ", "-")}`,
                    children: [
                      /* @__PURE__ */ jsxs(
                        "h3",
                        {
                          className: "jp-browse-enter",
                          children: ["Select ", tab],
                        },
                        `title-${tab}`,
                      ),
                      /* @__PURE__ */ jsx(
                        "div",
                        {
                          className: "jp-browse-options jp-browse-enter",
                          children: browseItems.map((item) =>
                            /* @__PURE__ */ jsx(
                              "a",
                              {
                                href: `/jobs?${tab === "City" ? "city" : "q"}=${encodeURIComponent(item)}`,
                                onClick: (event) => {
                                  if (!event.ctrlKey && !event.metaKey && !event.shiftKey) {
                                    event.preventDefault();
                                    browseSearch(item);
                                  }
                                },
                                children: item,
                              },
                              item,
                            ),
                          ),
                        },
                        tab,
                      ),
                    ],
                  }),
                  /* @__PURE__ */ jsxs("aside", {
                    className: "jp-employers",
                    children: [
                      /* @__PURE__ */ jsx("h3", { children: "Top Employers" }),
                      /* @__PURE__ */ jsxs("div", {
                        className: "jp-employer-grid",
                        children: [
                          /* @__PURE__ */ jsx("div", {
                            className: "jp-employer-set jp-employer-set-first",
                            children: employerFiles.map((n, i) =>
                              /* @__PURE__ */ jsx(
                                EmployerLogo,
                                {
                                  name: employerNames[i],
                                  image: asset(`imgArchVillasGoldLogoOnCrimsonBackground${n}.png`),
                                  onBrowse: () => {
                                    setQuery(employerNames[i]);
                                    setSearch({
                                      query: employerNames[i],
                                      city: "",
                                    });
                                    setCity("");
                                    setBrowse(null);
                                    setSearched(true);
                                    scrollResults();
                                  },
                                },
                                n,
                              ),
                            ),
                          }),
                          /* @__PURE__ */ jsx("div", {
                            className: "jp-employer-set jp-employer-set-second",
                            children: otherEmployers.map((employer) =>
                              /* @__PURE__ */ jsx(
                                EmployerLogo,
                                {
                                  name: employer.name,
                                  image: employer.image,
                                  onBrowse: () => {
                                    setQuery(employer.name);
                                    setSearch({
                                      query: employer.name,
                                      city: "",
                                    });
                                    setCity("");
                                    setBrowse(null);
                                    setSearched(true);
                                    scrollResults();
                                  },
                                },
                                employer.name,
                              ),
                            ),
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("section", {
            className: "jp-results",
            id: "jp-job-results",
            ref: results,
            "aria-label": "Job opportunities",
            tabIndex: -1,
            "data-filtered": searched,
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "jp-result-status",
                role: "status",
                children: [
                  loadError ||
                    (searched
                      ? `${filtered.length} matching ${filtered.length === 1 ? "job" : "jobs"}${search.city ? ` · ${search.city}` : ""}${browse ? ` · ${browse.value}` : ""}`
                      : ""),
                  searched &&
                    /* @__PURE__ */ jsx("button", {
                      type: "button",
                      onClick: reset,
                      children: "Clear filters",
                    }),
                ],
              }),
              filtered.length === 0 &&
                !loading &&
                /* @__PURE__ */ jsxs("div", {
                  className: "jp-empty",
                  children: [
                    /* @__PURE__ */ jsx("h2", {
                      children: loadError ? "Jobs unavailable" : "No matching jobs",
                    }),
                    /* @__PURE__ */ jsx("p", {
                      children: loadError
                        ? "Please try again later."
                        : "Try another title, city or category. New employer postings will appear here.",
                    }),
                    /* @__PURE__ */ jsx("button", {
                      type: "button",
                      className: "jp-primary",
                      onClick: reset,
                      children: "Show all jobs",
                    }),
                  ],
                }),
              /* @__PURE__ */ jsx("div", {
                className: "jp-job-panels",
                children: /* @__PURE__ */ jsxs("section", {
                  className: "jp-job-panel",
                  "aria-label": "Top jobs",
                  id: "jp-top-jobs",
                  children: [
                    /* @__PURE__ */ jsxs("h2", {
                      children: [/* @__PURE__ */ jsx("span", { children: "Top" }), " Jobs"],
                    }),
                    /* @__PURE__ */ jsx("div", {
                      className: "jp-job-grid",
                      children: topJobs.map((job) =>
                        /* @__PURE__ */ jsx(
                          PublicJobCard,
                          {
                            job,
                            onOpen: (j) =>
                              setModal({
                                kind: "job",
                                job: j,
                              }),
                          },
                          job.id,
                        ),
                      ),
                    }),
                    /* @__PURE__ */ jsx("button", {
                      type: "button",
                      className: "jp-view-all",
                      onClick: showAll,
                      children: "View all →",
                    }),
                  ],
                }),
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("section", {
            className: "jp-employees",
            "aria-labelledby": "featured-employees-title",
            children: [
              /* @__PURE__ */ jsxs("h2", {
                id: "featured-employees-title",
                children: [/* @__PURE__ */ jsx("span", { children: "Featured" }), " Employees"],
              }),
              [0].map((row) =>
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: "jp-employee-window",
                    tabIndex: 0,
                    role: "region",
                    "aria-label": `Featured employees row ${row + 1}`,
                    children: /* @__PURE__ */ jsx("div", {
                      className: "jp-employee-track",
                      ref: featuredTrack,
                      children: /* @__PURE__ */ jsx("div", {
                        className: "jp-employee-set",
                        children: featuredEmployees.slice(row * 6, row * 6 + 6).map((employee) => {
                          const [name, roleOrVideo, imageOrDescription, oldDescription] = employee;
                          const videoFile =
                            typeof roleOrVideo === "string" &&
                            roleOrVideo.toLowerCase().endsWith(".mp4")
                              ? roleOrVideo
                              : void 0;
                          const role = videoFile
                            ? oldDescription !== void 0
                              ? imageOrDescription
                              : ""
                            : roleOrVideo;
                          const description = videoFile
                            ? (oldDescription ?? imageOrDescription)
                            : oldDescription;
                          return /* @__PURE__ */ jsxs(
                            "article",
                            {
                              className: "jp-employee-card",
                              children: [
                                name === "Hussain Raza" &&
                                  /* @__PURE__ */ jsx("a", {
                                    className: "jp-employee-profile",
                                    href: "https://www.linkedin.com/in/hussain-raza-508611336",
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                    "aria-label": "Hussain Raza ki LinkedIn profile",
                                  }),
                                /* @__PURE__ */ jsxs("div", {
                                  className: "jp-employee-photo-wrap",
                                  children: [
                                    videoFile
                                      ? /* @__PURE__ */ jsx(VideoPopup, {
                                          src: `/assets/${encodeURIComponent(videoFile)}`,
                                          title: name ?? "Featured employee",
                                          previewClassName: "jp-employee-video-preview",
                                        })
                                      : /* @__PURE__ */ jsx("img", {
                                          src: `/assets/${imageOrDescription}`,
                                          alt: name,
                                          loading: "lazy",
                                        }),
                                    /* @__PURE__ */ jsx("img", {
                                      className: "jp-featured-badge",
                                      src: asset(
                                        "Yellow Featured badge with thicker white ring.png",
                                      ),
                                      alt: "",
                                      "aria-hidden": "true",
                                    }),
                                  ],
                                }),
                                /* @__PURE__ */ jsx("h3", { children: name }),
                                role &&
                                  /* @__PURE__ */ jsx("p", {
                                    className: "jp-employee-role",
                                    children: role,
                                  }),
                                /* @__PURE__ */ jsx("p", {
                                  className: "jp-employee-description",
                                  children: description,
                                }),
                              ],
                            },
                            name,
                          );
                        }),
                      }),
                    }),
                  },
                  row,
                ),
              ),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ jsxs("footer", {
        className: "jp-footer",
        children: [
          /* @__PURE__ */ jsxs("div", {
            className: "jp-footer-grid",
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "jp-footer-brand",
                children: [
                  /* @__PURE__ */ jsx("a", {
                    href: "/",
                    "aria-label": "HRwala Discover",
                    children: /* @__PURE__ */ jsx("img", {
                      src: asset("imgHrWalaFullWhiteGold2.png"),
                      alt: "HRwala.net",
                      width: "153",
                      height: "44",
                      loading: "lazy",
                    }),
                  }),
                  /* @__PURE__ */ jsx("p", {
                    children:
                      "HRWala.net brings together talent, opportunities, and innovative HR solutions on one platform. We empower professionals to advance their careers and support organizations in building stronger, more capable teams.",
                  }),
                  /* @__PURE__ */ jsxs("div", {
                    className: "jp-newsletter",
                    children: [
                      /* @__PURE__ */ jsx("h2", { children: "Subscribe to our Newsletter" }),
                      /* @__PURE__ */ jsxs("form", {
                        onSubmit: newsletter,
                        children: [
                          /* @__PURE__ */ jsx("input", {
                            type: "email",
                            name: "email",
                            "aria-label": "Email for newsletter",
                            placeholder: "Enter your email",
                            autoComplete: "email",
                            value: email,
                            onChange: (e) => setEmail(e.target.value),
                            maxLength: 254,
                            required: true,
                          }),
                          /* @__PURE__ */ jsx("button", {
                            disabled: newsletterBusy,
                            children: newsletterBusy ? "Sending…" : "Subscribe",
                          }),
                        ],
                      }),
                      /* @__PURE__ */ jsx("p", {
                        className: "jp-newsletter-status",
                        role: "status",
                        children: newsletterStatus,
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsxs("section", {
                    className: "jp-disclaimer",
                    "aria-labelledby": "jp-disclaimer-title",
                    children: [
                      /* @__PURE__ */ jsx("h3", {
                        id: "jp-disclaimer-title",
                        children: "Disclaimer",
                      }),
                      /* @__PURE__ */ jsx("p", {
                        children:
                          "By signing in / logging in and checking the box, you agree to the following:",
                      }),
                      /* @__PURE__ */ jsxs("ol", {
                        children: [
                          /* @__PURE__ */ jsx("li", {
                            children: "I voluntarily share my CV, photo, contact details.",
                          }),
                          /* @__PURE__ */ jsx("li", {
                            children: "My 30-second video may be publicly displayed.",
                          }),
                          /* @__PURE__ */ jsx("li", {
                            children: "Employers may view my profile and contact me.",
                          }),
                          /* @__PURE__ */ jsx("li", {
                            children: "Interviews occur on Zoom; its privacy terms apply.",
                          }),
                          /* @__PURE__ */ jsx("li", {
                            children: "Data is used only for professional job placement.",
                          }),
                          /* @__PURE__ */ jsx("li", {
                            children: "Information I provide is true and accurate.",
                          }),
                          /* @__PURE__ */ jsx("li", {
                            children: "hrwala.net does not guarantee jobs, hiring.",
                          }),
                          /* @__PURE__ */ jsx("li", {
                            children: "I may withdraw consent and delete data anytime.",
                          }),
                          /* @__PURE__ */ jsx("li", {
                            children: "Data may be stored on servers outside Pakistan.",
                          }),
                          /* @__PURE__ */ jsx("li", {
                            children: "hrwala.net isn't liable for third-party conduct or misuse.",
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "jp-footer-links",
                children: [
                  /* @__PURE__ */ jsx("h3", { children: "Role" }),
                  [
                    "Accounts Executive",
                    "Admin Executive",
                    "Business Development Executive",
                    "Chef de Partie",
                    "Data Analyst",
                    "Finance Executive",
                    "Graphic Designer",
                    "HR Officer",
                    "Project Engineer",
                    "Recruitment Executive",
                    "Restaurant Manager",
                    "Sales Executive",
                    "Software Engineer",
                    "Web Developer",
                  ].map((role) =>
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => quickSearch(role),
                        children: role,
                      },
                      role,
                    ),
                  ),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "jp-footer-links",
                children: [
                  /* @__PURE__ */ jsx("h3", { children: "City" }),
                  areaCities.map((c) =>
                    /* @__PURE__ */ jsxs(
                      "a",
                      {
                        href: cityPages.find((page) => page.city === c)?.path || "/jobs",
                        children: ["Jobs in ", c],
                      },
                      c,
                    ),
                  ),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "jp-footer-links",
                children: [
                  /* @__PURE__ */ jsx("h3", { children: "Sector" }),
                  sectors.slice(0, 14).map((s) =>
                    /* @__PURE__ */ jsxs(
                      "a",
                      {
                        href: sectorPages.find((page) => page.sector === s)?.path || "/jobs",
                        children: [s === "Information Technology" ? "IT" : s, " Jobs"],
                      },
                      s,
                    ),
                  ),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "jp-footer-group",
                children: [
                  /* @__PURE__ */ jsxs("div", {
                    className: "jp-footer-links",
                    children: [
                      /* @__PURE__ */ jsx("h3", { children: "Explore" }),
                      /* @__PURE__ */ jsx("a", {
                        href: "/about",
                        children: "About",
                      }),
                      /* @__PURE__ */ jsx("a", {
                        href: "/contact",
                        children: "Contact",
                      }),
                      /* @__PURE__ */ jsx("a", {
                        href: "/blog",
                        children: "Career Guides",
                      }),
                      /* @__PURE__ */ jsx("a", {
                        href: "/privacy-policy",
                        children: "Privacy Policy",
                      }),
                      /* @__PURE__ */ jsx("a", {
                        href: "/terms",
                        children: "Terms of Service",
                      }),
                    ],
                  }),
                  /* @__PURE__ */ jsxs("div", {
                    className: "jp-footer-links",
                    children: [
                      /* @__PURE__ */ jsx("h3", { children: "Contact" }),
                      /* @__PURE__ */ jsx("a", {
                        href: "https://wa.me/923055243737",
                        children: "+92 305 5243737",
                      }),
                      /* @__PURE__ */ jsx("a", {
                        href: "mailto:hello@hrwala.net",
                        children: "hello@hrwala.net",
                      }),
                      /* @__PURE__ */ jsxs("nav", {
                        className: "jp-socials",
                        "aria-label": "Social media",
                        children: [
                          [
                            [
                              "imgVector.svg",
                              "LinkedIn",
                              "https://www.linkedin.com/company/hrwalanet/",
                            ],
                            [
                              "imgVector4.svg",
                              "Facebook",
                              "https://www.facebook.com/profile.php?id=61596751557523",
                            ],
                            [
                              "imgVector1.svg",
                              "Instagram",
                              "https://www.instagram.com/hrwala.net.official/",
                            ],
                            ["imgVector2.svg", "YouTube", "https://www.youtube.com/@hrwaladotnet"],
                          ].map(([file, name, url]) =>
                            /* @__PURE__ */ jsx(
                              "a",
                              {
                                href: url,
                                target: "_blank",
                                rel: "noopener noreferrer",
                                "aria-label": name,
                                children: /* @__PURE__ */ jsx("img", {
                                  src: asset(file),
                                  alt: "",
                                  loading: "lazy",
                                }),
                              },
                              name,
                            ),
                          ),
                          /* @__PURE__ */ jsx("a", {
                            href: "https://www.tiktok.com/@hrwala.net",
                            target: "_blank",
                            rel: "noopener noreferrer",
                            "aria-label": "TikTok",
                            children: /* @__PURE__ */ jsx("svg", {
                              viewBox: "0 0 24 24",
                              "aria-hidden": "true",
                              children: /* @__PURE__ */ jsx("path", {
                                fill: "currentColor",
                                d: "M16.5 2c.2 2.4 1.6 3.9 4 4.1v3.2a8.3 8.3 0 0 1-4-1.2v6.8a6 6 0 1 1-5.2-5.9v3.3a2.8 2.8 0 1 0 2 2.7V2h3.2Z",
                              }),
                            }),
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              /* @__PURE__ */ jsxs("div", {
                className: "jp-footer-links",
                children: [
                  /* @__PURE__ */ jsx("h3", { children: "International Jobs" }),
                  ["Saudi Arabia", "Bahrain", "Qatar", "UAE", "Malaysia", "Afghanistan"].map(
                    (country) =>
                      /* @__PURE__ */ jsxs(
                        "a",
                        {
                          href: `/jobs?q=${encodeURIComponent(country)}`,
                          children: ["Jobs in ", country],
                        },
                        country,
                      ),
                  ),
                ],
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("p", {
            className: "jp-copyright",
            children: [
              "© ",
              /* @__PURE__ */ new Date().getFullYear(),
              " HRwala.net. All rights reserved.",
            ],
          }),
        ],
      }),
      modal?.kind === "job" &&
        /* @__PURE__ */ jsx(JobPreviewSheet, {
          job: modal.job,
          onClose: () => setModal(null),
        }),
      modal &&
        modal.kind !== "job" &&
        /* @__PURE__ */ jsx(Modal, {
          title: modal.kind === "contact" ? modal.subject : modal.title,
          onClose: () => setModal(null),
          children:
            modal.kind === "contact"
              ? /* @__PURE__ */ jsx(InquiryForm, { subject: modal.subject })
              : /* @__PURE__ */ jsx("p", { children: modal.message }),
        }),
    ],
  });
}
// src/job-portal/AtsFilters.tsx
function AtsFilters({
  fields,
  coreFields,
  qualificationFields,
  keywords = "",
  activeCount,
  onKeywordsChange,
  onApply,
  onClear,
}) {
  return /* @__PURE__ */ jsxs("aside", {
    className: "jobs-filters",
    "aria-label": "ATS Filters",
    children: [
      /* @__PURE__ */ jsxs("div", {
        className: "jobs-filters-head",
        children: [
          /* @__PURE__ */ jsxs("h2", {
            children: ["ATS ", /* @__PURE__ */ jsx("span", { children: "Filters" })],
          }),
          activeCount > 0 &&
            /* @__PURE__ */ jsxs("span", {
              className: "jobs-filters-count",
              children: [activeCount, " active"],
            }),
        ],
      }),
      /* @__PURE__ */ jsxs("form", {
        onSubmit: (event) => {
          event.preventDefault();
          onApply();
        },
        children: [
          /* @__PURE__ */ jsx("div", {
            className: "jobs-filters-body",
            children: fields
              ? /* @__PURE__ */ jsx("div", {
                  className: "jobs-filter-fields",
                  children: fields,
                })
              : /* @__PURE__ */ jsxs(Fragment, {
                  children: [
                    /* @__PURE__ */ jsxs("div", {
                      className: "jobs-filter-group",
                      children: [
                        /* @__PURE__ */ jsx("p", {
                          className: "jobs-filter-group-title",
                          children: "Core Criteria",
                        }),
                        /* @__PURE__ */ jsx("div", {
                          className: "jobs-filter-fields",
                          children: coreFields,
                        }),
                      ],
                    }),
                    /* @__PURE__ */ jsxs("div", {
                      className: "jobs-filter-group",
                      children: [
                        /* @__PURE__ */ jsx("p", {
                          className: "jobs-filter-group-title",
                          children: "Skills & Qualifications",
                        }),
                        /* @__PURE__ */ jsx("div", {
                          className: "jobs-filter-fields",
                          children: qualificationFields,
                        }),
                      ],
                    }),
                    /* @__PURE__ */ jsx("div", {
                      className: "jobs-filter-group",
                      children: /* @__PURE__ */ jsxs("label", {
                        className: "jobs-keywords",
                        children: [
                          "Role Keywords",
                          /* @__PURE__ */ jsx("input", {
                            className: keywords.trim() ? "is-active" : void 0,
                            value: keywords,
                            placeholder: "e.g. Figma, React, Sales...",
                            onChange: (event) => onKeywordsChange?.(event.target.value),
                          }),
                        ],
                      }),
                    }),
                  ],
                }),
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "jobs-filter-actions",
            children: [
              /* @__PURE__ */ jsx("button", {
                type: "submit",
                className: "jobs-primary",
                children: "ATS Search",
              }),
              /* @__PURE__ */ jsx("button", {
                type: "button",
                onClick: onClear,
                children: "Clear Filters",
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
// src/job-portal/AllJobsPage.tsx
var empty = {
  role: "",
  experience: "",
  sector: "",
  city: "",
  salary: "",
  jobType: "",
};
var salaryBands = ["Under PKR 50,000", "PKR 50,000–100,000", "PKR 100,000–200,000", "PKR 200,000+"];
function matchesSalary(range, band) {
  if (!band) return true;
  const amounts =
    (range || "").match(/[\d,]+/g)?.map((value) => Number(value.replace(/,/g, ""))) || [];
  if (!amounts.length) return false;
  const minimum = amounts[0];
  const maximum = amounts[1] ?? minimum;
  if (band === salaryBands[0]) return minimum < 5e4;
  if (band === salaryBands[1]) return maximum >= 5e4 && minimum <= 1e5;
  if (band === salaryBands[2]) return maximum >= 1e5 && minimum <= 2e5;
  return maximum >= 2e5;
}
function AllJobsPage({ initialCity = "", initialJobs = readPrerenderJobs() }) {
  const params = new URLSearchParams(typeof location === "undefined" ? "" : location.search);
  const [jobs, setJobs] = useState(initialJobs),
    [companyLogos, setCompanyLogos] = useState({}),
    [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [selected, setSelected] = useState(null);
  const hasJobsRef = useRef(jobs.length > 0);
  const openedFromCard = useRef(false);
  const sponsoredPaused = useRef(false);
  hasJobsRef.current = jobs.length > 0;
  const [query, setQuery] = useState(params.get("q") || ""),
    [city, setCity] = useState(params.get("city") || initialCity),
    [search, setSearch] = useState({
      query,
      city,
    });
  const [filters, setFilters] = useState(empty),
    [applied, setApplied] = useState(empty),
    [visible, setVisible] = useState(24);
  async function refresh(signal) {
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    if (!hasJobsRef.current) setError("");
    try {
      const nextJobs = await listPublicJobs(signal);
      if (!signal?.aborted) {
        setJobs(nextJobs);
        setError("");
      }
    } catch (e) {
      if (!signal?.aborted && !hasJobsRef.current)
        setError(e instanceof Error ? e.message : "Unable to load jobs.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }
  useEffect(() => {
    let active = true;
    listEmployerProfiles()
      .then((profiles) => {
        if (active)
          setCompanyLogos(
            Object.fromEntries(
              profiles
                .filter((profile) => profile.logoUrl)
                .map((profile) => [profile.companyName.trim().toLowerCase(), profile.logoUrl]),
            ),
          );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    refresh(controller.signal);
    const update = () => {
      if (navigator.onLine !== false) refresh();
    };
    window.addEventListener("online", update);
    window.addEventListener(JOBS_EVENT, update);
    window.addEventListener("focus", update);
    const interval = setInterval(() => {
      if (!document.hidden && navigator.onLine !== false) update();
    }, 3e4);
    return () => {
      controller.abort();
      clearInterval(interval);
      window.removeEventListener("online", update);
      window.removeEventListener(JOBS_EVENT, update);
      window.removeEventListener("focus", update);
    };
  }, []);
  const normalizeSearch = (value) =>
    value
      .toLowerCase()
      .replace(/\bf\s*(?:&|and|\/)\s*b\b/g, "food beverage")
      .replace(/\bfood\s+(?:and\s+)?beverages?\b/g, "food beverage")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  const filtered = useMemo(() => {
    const queryText = normalizeSearch(search.query);
    const alphabetQuery = /^[\p{L}]$/u.test(queryText);
    const matches = (value) => {
      const text = normalizeSearch(value);
      if (!queryText) return true;
      if (alphabetQuery) return text.startsWith(queryText);
      return text.startsWith(queryText) || text.includes(` ${queryText}`);
    };
    const titleResults = jobs.filter((job) => matches(job.title));
    return (
      alphabetQuery || titleResults.length
        ? titleResults
        : jobs.filter((job) => matches(job.company))
    ).filter((job) => {
      const r = job.record;
      const has = (source, value) => (source || "").toLowerCase().includes(value.toLowerCase());
      return (
        has(job.city, search.city) &&
        has(job.role, applied.role) &&
        has(job.experience, applied.experience) &&
        has(job.sector, applied.sector) &&
        has(job.city, applied.city) &&
        has(job.type, applied.jobType) &&
        matchesSalary(r?.salaryRange, applied.salary)
      );
    });
  }, [jobs, search, applied]);
  useEffect(() => setVisible(24), [search, applied]);
  useEffect(() => {
    const node = document.getElementById("jobs-more");
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setVisible((n) => n + 24);
      },
      { rootMargin: "400px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, filtered.length]);
  useEffect(() => {
    const id = params.get("job") || sessionStorage.getItem("hrwala-return-job");
    const job = jobs.find((j) => j.id === id);
    if (job) {
      const index = filtered.findIndex((item) => item.id === job.id);
      if (index >= 0) setVisible((current) => Math.max(current, index + 1));
      setSelected(job);
      sessionStorage.removeItem("hrwala-return-job");
    }
  }, [jobs, filtered]);
  useEffect(() => {
    if (
      openedFromCard.current ||
      !selected ||
      new URLSearchParams(window.location.search).get("job") !== selected.id
    )
      return;
    const frame = window.requestAnimationFrame(() => {
      document.querySelector(`[data-job-id="${CSS.escape(selected.id)}"]`)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [selected, visible]);
  function openJob(job) {
    openedFromCard.current = true;
    const url = new URL(window.location.href);
    url.searchParams.set("job", job.id);
    history.pushState({}, "", `${url.pathname}${url.search}${url.hash}`);
    setSelected(job);
  }
  function closeJob() {
    setSelected(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("job");
    history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  }
  const filterFields = [
    ["role", "Role", (j) => j.role],
    ["sector", "Sector", (j) => j.sector],
    ["city", "City", (j) => j.city],
    ["experience", "Experience", (j) => j.experience],
    ["salary", "Salary", (j) => j.record?.salaryRange || ""],
    ["jobType", "Job Type", (j) => j.type],
  ];
  const activeFilterCount = Object.values(filters).filter((v) => v.trim().length > 0).length;
  const renderFilterSelect = ([key, label, get]) => {
    const emptyLabel =
      {
        experience: "Any experience",
        jobType: "Any job type",
      }[key] || `Any ${label.toLowerCase()}`;
    const opts =
      key === "salary"
        ? salaryBands
        : key === "city"
          ? [
              ...(filters.city && ![...pakistanCities, "Remote"].includes(filters.city)
                ? [filters.city]
                : []),
              ...pakistanCities,
              "Remote",
            ]
          : [
              ...new Set(
                jobs.flatMap((j) => (get(j) || "").split(",").map((s) => s.trim())).filter(Boolean),
              ),
            ].sort();
    return /* @__PURE__ */ jsxs(
      "label",
      {
        children: [
          label,
          /* @__PURE__ */ jsx(SearchableSelect, {
            label,
            value: filters[key],
            options: opts,
            placeholder: emptyLabel,
            allowEmptyOption: emptyLabel,
            customLabel: label.toLowerCase(),
            inputClassName: filters[key] ? "is-active" : void 0,
            onChange: (val) =>
              setFilters((f) => ({
                ...f,
                [key]: val,
              })),
          }),
        ],
      },
      key,
    );
  };
  return /* @__PURE__ */ jsxs("div", {
    className: "all-jobs-page jobs-scroll-layout",
    children: [
      /* @__PURE__ */ jsx(PublicPageHeader, {}),
      /* @__PURE__ */ jsxs("main", {
        className: "all-jobs-main",
        children: [
          /* @__PURE__ */ jsxs("section", {
            className: "all-jobs-search",
            children: [
              /* @__PURE__ */ jsxs("div", {
                children: [
                  /* @__PURE__ */ jsxs("h1", {
                    children: [
                      "Find Your ",
                      /* @__PURE__ */ jsx("span", { children: "Next Role" }),
                    ],
                  }),
                  /* @__PURE__ */ jsxs("form", {
                    className: "jp-search",
                    onSubmit: (e) => {
                      e.preventDefault();
                      setSearch({
                        query,
                        city,
                      });
                      recordInterest(query);
                    },
                    children: [
                      /* @__PURE__ */ jsx("input", {
                        "aria-label": "Job title, skill or company",
                        placeholder: "AI-ready search: title, skill or company",
                        value: query,
                        onChange: (e) => {
                          setQuery(e.target.value);
                          setSearch({
                            query: e.target.value,
                            city,
                          });
                        },
                      }),
                      /* @__PURE__ */ jsx(CitySelect, {
                        value: city,
                        onChange: setCity,
                      }),
                      /* @__PURE__ */ jsx("button", {
                        type: "submit",
                        className: "jobs-primary",
                        children: "Search jobs",
                      }),
                    ],
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("img", {
                className: "jobs-search-art",
                src: "/assets/job-listings/search-illustration.png",
                alt: "Hard hat, blueprint and stethoscope",
              }),
            ],
          }),
          /* @__PURE__ */ jsxs("div", {
            className: "all-jobs-body",
            children: [
              /* @__PURE__ */ jsx(AtsFilters, {
                fields: filterFields.map(renderFilterSelect),
                activeCount: activeFilterCount,
                onApply: () => setApplied({ ...filters }),
                onClear: () => {
                  setFilters(empty);
                  setApplied(empty);
                  setCity("");
                  setQuery("");
                  setSearch({
                    query: "",
                    city: "",
                  });
                },
              }),
              /* @__PURE__ */ jsxs("section", {
                className: "all-jobs-results",
                "aria-label": "All jobs",
                children: [
                  loading &&
                    /* @__PURE__ */ jsx("p", {
                      role: "status",
                      children: "Loading jobs...",
                    }),
                  error &&
                    /* @__PURE__ */ jsxs("div", {
                      role: "alert",
                      children: [
                        /* @__PURE__ */ jsx("p", { children: error }),
                        /* @__PURE__ */ jsx("button", {
                          type: "button",
                          onClick: () => void refresh(),
                          children: "Try again",
                        }),
                      ],
                    }),
                  /* @__PURE__ */ jsx("div", {
                    className: "all-jobs-grid",
                    children: filtered.slice(0, visible).map((job) =>
                      /* @__PURE__ */ jsx(
                        PublicJobCard,
                        {
                          job,
                          onOpen: openJob,
                          companyLogo: companyLogos[job.company.trim().toLowerCase()],
                        },
                        job.id,
                      ),
                    ),
                  }),
                  !loading &&
                    !error &&
                    !filtered.length &&
                    /* @__PURE__ */ jsx("p", {
                      className: "jobs-empty",
                      children: jobs.length
                        ? "No jobs match your search. Try clearing the filters."
                        : "No open jobs yet. New employer postings will appear here.",
                    }),
                  visible < filtered.length &&
                    /* @__PURE__ */ jsx("button", {
                      id: "jobs-more",
                      type: "button",
                      className: "jobs-load-more",
                      onClick: () => setVisible((n) => n + 24),
                      children: "Load more jobs",
                    }),
                ],
              }),
              /* @__PURE__ */ jsxs("aside", {
                className: "all-jobs-sponsors",
                "aria-label": "Sponsored",
                children: [
                  /* @__PURE__ */ jsx("h2", { children: "Sponsored" }),
                  /* @__PURE__ */ jsx("video", {
                    className: "sponsored-video",
                    autoPlay: true,
                    muted: true,
                    loop: true,
                    playsInline: true,
                    preload: "auto",
                    "aria-label": "Hoverizon sponsored video",
                    tabIndex: 0,
                    onCanPlay: (event) => {
                      if (!sponsoredPaused.current) event.currentTarget.play().catch(() => {});
                    },
                    onEnded: (event) => {
                      if (!sponsoredPaused.current) {
                        event.currentTarget.currentTime = 0;
                        event.currentTarget.play().catch(() => {});
                      }
                    },
                    onClick: (event) => {
                      const video = event.currentTarget;
                      sponsoredPaused.current = !video.paused;
                      if (sponsoredPaused.current) video.pause();
                      else video.play().catch(() => {});
                    },
                    onKeyDown: (event) => {
                      if (event.key === " " || event.key === "Enter") {
                        event.preventDefault();
                        event.currentTarget.click();
                      }
                    },
                    children: /* @__PURE__ */ jsx("source", {
                      src: "/assets/job-listings/hovi-sponsored.mp4",
                      type: "video/mp4",
                    }),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      selected &&
        /* @__PURE__ */ jsx(JobPreviewSheet, {
          job: selected,
          onClose: closeJob,
        }),
    ],
  });
}
// src/job-portal/SelectProfilePage.tsx
var assetBase = "/assets/select-profile/";
function navigateTo(url) {
  history.pushState({}, "", url);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo({
    top: 0,
    behavior: "auto",
  });
}
function SelectProfilePage() {
  const [modalMode, setModalMode] = useState("none");
  useEffect(() => {
    if (modalMode === "none") return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setModalMode("none");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalMode]);
  return /* @__PURE__ */ jsxs("div", {
    className: "select-profile-page",
    "data-node-id": "1151:18158",
    children: [
      /* @__PURE__ */ jsx("div", {
        className: "design-page select-profile-shared-header",
        children: /* @__PURE__ */ jsx(SiteHeader, {}),
      }),
      /* @__PURE__ */ jsx("main", {
        className: "select-profile-main",
        children: /* @__PURE__ */ jsxs("section", {
          className: "select-profile-card",
          "aria-labelledby": "select-profile-heading",
          children: [
            /* @__PURE__ */ jsxs("div", {
              className: "select-profile-heading",
              children: [
                /* @__PURE__ */ jsxs("h1", {
                  id: "select-profile-heading",
                  children: [
                    "How would you like to use ",
                    /* @__PURE__ */ jsx("span", { children: "HRwala?" }),
                  ],
                }),
                /* @__PURE__ */ jsx("p", { children: "Select your profile" }),
              ],
            }),
            /* @__PURE__ */ jsxs("div", {
              className: "select-profile-options",
              children: [
                /* @__PURE__ */ jsxs("button", {
                  type: "button",
                  className: "select-profile-option",
                  onClick: () => navigateTo("/signup?intent=find"),
                  children: [
                    /* @__PURE__ */ jsxs("div", {
                      className: "select-profile-stage",
                      "aria-hidden": "true",
                      children: [
                        /* @__PURE__ */ jsx("div", {
                          className: "select-profile-backdrop",
                          children: /* @__PURE__ */ jsx("img", {
                            src: `${assetBase}soft-white-backdrop.svg`,
                            alt: "",
                          }),
                        }),
                        /* @__PURE__ */ jsxs("div", {
                          className: "sp-illustration",
                          children: [
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-cand-rear-wrap",
                              children: /* @__PURE__ */ jsx("div", {
                                className: "sp-cand-rear-rot",
                                children: /* @__PURE__ */ jsx("div", {
                                  className: "sp-cand-rear-inner",
                                  children: /* @__PURE__ */ jsx("div", {
                                    className: "sp-cand-rear-pad",
                                    children: /* @__PURE__ */ jsx("img", {
                                      src: `${assetBase}cand-rear-resume.svg`,
                                      alt: "",
                                    }),
                                  }),
                                }),
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-cand-front-wrap",
                              children: /* @__PURE__ */ jsx("div", {
                                className: "sp-cand-front-rot",
                                children: /* @__PURE__ */ jsx("div", {
                                  className: "sp-cand-front-inner",
                                  children: /* @__PURE__ */ jsx("div", {
                                    className: "sp-cand-front-pad",
                                    children: /* @__PURE__ */ jsx("img", {
                                      src: `${assetBase}cand-front-resume.svg`,
                                      alt: "",
                                    }),
                                  }),
                                }),
                              }),
                            }),
                            /* @__PURE__ */ jsxs("div", {
                              className: "sp-cand-prof",
                              children: [
                                /* @__PURE__ */ jsx("div", {
                                  className: "sp-layer sp-cand-legs",
                                  children: /* @__PURE__ */ jsx("img", {
                                    src: `${assetBase}cand-legs.svg`,
                                    alt: "",
                                  }),
                                }),
                                /* @__PURE__ */ jsx("div", {
                                  className: "sp-layer sp-cand-head",
                                  children: /* @__PURE__ */ jsx("img", {
                                    src: `${assetBase}cand-head.svg`,
                                    alt: "",
                                  }),
                                }),
                                /* @__PURE__ */ jsx("div", {
                                  className: "sp-layer sp-cand-blazer",
                                  children: /* @__PURE__ */ jsx("img", {
                                    src: `${assetBase}cand-blazer.svg`,
                                    alt: "",
                                  }),
                                }),
                                /* @__PURE__ */ jsx("div", {
                                  className: "sp-layer sp-cand-hands",
                                  children: /* @__PURE__ */ jsx("img", {
                                    src: `${assetBase}cand-hands.svg`,
                                    alt: "",
                                  }),
                                }),
                              ],
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-cand-ground",
                              children: /* @__PURE__ */ jsx("div", {
                                className: "sp-cand-ground-pad",
                                children: /* @__PURE__ */ jsx("img", {
                                  src: `${assetBase}cand-ground.svg`,
                                  alt: "",
                                }),
                              }),
                            }),
                          ],
                        }),
                      ],
                    }),
                    /* @__PURE__ */ jsxs("div", {
                      className: "select-profile-copy",
                      children: [
                        /* @__PURE__ */ jsx("h2", { children: "I am a candidate" }),
                        /* @__PURE__ */ jsx("p", {
                          children:
                            "Explore verified roles that fit your skills and move your career forward.",
                        }),
                      ],
                    }),
                    /* @__PURE__ */ jsxs("span", {
                      className: "select-profile-cta",
                      children: [
                        /* @__PURE__ */ jsx("span", { children: "Select candidate" }),
                        /* @__PURE__ */ jsx("img", {
                          src: `${assetBase}chevron-right.svg`,
                          alt: "",
                          width: "14",
                          height: "14",
                        }),
                      ],
                    }),
                  ],
                }),
                /* @__PURE__ */ jsxs("button", {
                  type: "button",
                  className: "select-profile-option",
                  onClick: () => navigateTo("/signup?intent=post"),
                  children: [
                    /* @__PURE__ */ jsxs("div", {
                      className: "select-profile-stage",
                      "aria-hidden": "true",
                      children: [
                        /* @__PURE__ */ jsx("div", {
                          className: "select-profile-backdrop",
                          children: /* @__PURE__ */ jsx("img", {
                            src: `${assetBase}soft-white-backdrop.svg`,
                            alt: "",
                          }),
                        }),
                        /* @__PURE__ */ jsxs("div", {
                          className: "sp-illustration",
                          children: [
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-emp-accents",
                              children: /* @__PURE__ */ jsx("div", {
                                className: "sp-emp-accents-pad",
                                children: /* @__PURE__ */ jsx("img", {
                                  src: `${assetBase}emp-geometric-accents.svg`,
                                  alt: "",
                                }),
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-emp-pie",
                              children: /* @__PURE__ */ jsx("img", {
                                src: `${assetBase}emp-pie-chart.svg`,
                                alt: "",
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-emp-legs",
                              children: /* @__PURE__ */ jsx("img", {
                                src: `${assetBase}emp-legs.svg`,
                                alt: "",
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-emp-head",
                              children: /* @__PURE__ */ jsx("img", {
                                src: `${assetBase}emp-head.svg`,
                                alt: "",
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-emp-top",
                              children: /* @__PURE__ */ jsx("img", {
                                src: `${assetBase}emp-top-arms.svg`,
                                alt: "",
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-emp-wedge",
                              children: /* @__PURE__ */ jsx("img", {
                                src: `${assetBase}emp-gold-wedge.svg`,
                                alt: "",
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-emp-arm",
                              children: /* @__PURE__ */ jsx("div", {
                                className: "sp-emp-arm-pad",
                                children: /* @__PURE__ */ jsx("img", {
                                  src: `${assetBase}emp-supporting-arm.svg`,
                                  alt: "",
                                }),
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-emp-leaf",
                              children: /* @__PURE__ */ jsx("div", {
                                className: "sp-emp-leaf-pad",
                                children: /* @__PURE__ */ jsx("img", {
                                  src: `${assetBase}emp-gold-leaf.svg`,
                                  alt: "",
                                }),
                              }),
                            }),
                          ],
                        }),
                      ],
                    }),
                    /* @__PURE__ */ jsxs("div", {
                      className: "select-profile-copy",
                      children: [
                        /* @__PURE__ */ jsx("h2", { children: "I am an employer" }),
                        /* @__PURE__ */ jsx("p", {
                          children:
                            "Publish openings, review applicants and build the right team faster.",
                        }),
                      ],
                    }),
                    /* @__PURE__ */ jsxs("span", {
                      className: "select-profile-cta",
                      children: [
                        /* @__PURE__ */ jsx("span", { children: "Select employer" }),
                        /* @__PURE__ */ jsx("img", {
                          src: `${assetBase}chevron-right.svg`,
                          alt: "",
                          width: "14",
                          height: "14",
                        }),
                      ],
                    }),
                  ],
                }),
                /* @__PURE__ */ jsxs("button", {
                  type: "button",
                  className: "select-profile-option",
                  onClick: () => setModalMode("freelancer"),
                  children: [
                    /* @__PURE__ */ jsxs("div", {
                      className: "select-profile-stage",
                      "aria-hidden": "true",
                      children: [
                        /* @__PURE__ */ jsx("div", {
                          className: "select-profile-backdrop",
                          children: /* @__PURE__ */ jsx("img", {
                            src: `${assetBase}soft-white-backdrop.svg`,
                            alt: "",
                          }),
                        }),
                        /* @__PURE__ */ jsxs("div", {
                          className: "sp-illustration",
                          children: [
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-free-bubble",
                              children: /* @__PURE__ */ jsx("img", {
                                src: `${assetBase}free-speech-bubble.svg`,
                                alt: "",
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-free-legs",
                              children: /* @__PURE__ */ jsx("img", {
                                src: `${assetBase}free-trousers-shoes.svg`,
                                alt: "",
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-free-neck",
                              children: /* @__PURE__ */ jsx("img", {
                                src: `${assetBase}free-neck.svg`,
                                alt: "",
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-free-blazer",
                              children: /* @__PURE__ */ jsx("img", {
                                src: `${assetBase}free-blazer.svg`,
                                alt: "",
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-free-head",
                              children: /* @__PURE__ */ jsx("img", {
                                src: `${assetBase}free-head.svg`,
                                alt: "",
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-free-hip",
                              children: /* @__PURE__ */ jsx("img", {
                                src: `${assetBase}free-hand-hip.svg`,
                                alt: "",
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-free-tablet",
                              children: /* @__PURE__ */ jsx("img", {
                                src: `${assetBase}free-tablet.svg`,
                                alt: "",
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-free-hand",
                              children: /* @__PURE__ */ jsx("img", {
                                src: `${assetBase}free-supporting-hand.svg`,
                                alt: "",
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-free-plant",
                              children: /* @__PURE__ */ jsx("div", {
                                className: "sp-free-plant-pad",
                                children: /* @__PURE__ */ jsx("img", {
                                  src: `${assetBase}free-botanical.svg`,
                                  alt: "",
                                }),
                              }),
                            }),
                            /* @__PURE__ */ jsx("div", {
                              className: "sp-layer sp-free-ground",
                              children: /* @__PURE__ */ jsx("div", {
                                className: "sp-free-ground-pad",
                                children: /* @__PURE__ */ jsx("img", {
                                  src: `${assetBase}free-ground.svg`,
                                  alt: "",
                                }),
                              }),
                            }),
                          ],
                        }),
                      ],
                    }),
                    /* @__PURE__ */ jsxs("div", {
                      className: "select-profile-copy",
                      children: [
                        /* @__PURE__ */ jsx("h2", { children: "I am a freelancer" }),
                        /* @__PURE__ */ jsx("p", {
                          children:
                            "Showcase your services and work independently on projects you choose.",
                        }),
                      ],
                    }),
                    /* @__PURE__ */ jsxs("span", {
                      className: "select-profile-cta",
                      children: [
                        /* @__PURE__ */ jsx("span", { children: "Select freelancer" }),
                        /* @__PURE__ */ jsx("img", {
                          src: `${assetBase}chevron-right.svg`,
                          alt: "",
                          width: "14",
                          height: "14",
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            /* @__PURE__ */ jsxs("p", {
              className: "select-profile-login-link",
              children: [
                /* @__PURE__ */ jsx("span", { children: "Already have an account?" }),
                /* @__PURE__ */ jsx("button", {
                  type: "button",
                  onClick: () => setModalMode("login"),
                  children: "Log in",
                }),
              ],
            }),
          ],
        }),
      }),
      modalMode === "freelancer" &&
        /* @__PURE__ */ jsx("div", {
          className: "select-profile-backdrop-modal",
          role: "presentation",
          onClick: () => setModalMode("none"),
          children: /* @__PURE__ */ jsxs("div", {
            className: "select-profile-dialog",
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": "sp-coming-soon-title",
            onClick: (event) => event.stopPropagation(),
            children: [
              /* @__PURE__ */ jsx("h2", {
                id: "sp-coming-soon-title",
                children: "Coming Soon",
              }),
              /* @__PURE__ */ jsx("p", { children: "This feature is coming soon." }),
              /* @__PURE__ */ jsx("div", {
                className: "select-profile-dialog-actions",
                children: /* @__PURE__ */ jsx("button", {
                  type: "button",
                  className: "select-profile-dialog-primary",
                  onClick: () => setModalMode("none"),
                  children: "Got it",
                }),
              }),
            ],
          }),
        }),
      modalMode === "login" &&
        /* @__PURE__ */ jsx("div", {
          className: "select-profile-backdrop-modal",
          role: "presentation",
          onClick: () => setModalMode("none"),
          children: /* @__PURE__ */ jsxs("div", {
            className: "select-profile-dialog",
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": "sp-login-choice-title",
            onClick: (event) => event.stopPropagation(),
            children: [
              /* @__PURE__ */ jsx("h2", {
                id: "sp-login-choice-title",
                children: "Log in to HRwala",
              }),
              /* @__PURE__ */ jsx("p", { children: "Choose your account type to continue." }),
              /* @__PURE__ */ jsxs("div", {
                className: "select-profile-dialog-actions",
                children: [
                  /* @__PURE__ */ jsx("button", {
                    type: "button",
                    className: "select-profile-dialog-primary",
                    onClick: () => navigateTo("/login?intent=find"),
                    children: "Log in as Candidate",
                  }),
                  /* @__PURE__ */ jsx("button", {
                    type: "button",
                    className: "select-profile-dialog-secondary",
                    onClick: () => navigateTo("/login?intent=post"),
                    children: "Log in as Employer",
                  }),
                  /* @__PURE__ */ jsx("button", {
                    type: "button",
                    className: "select-profile-dialog-cancel",
                    onClick: () => setModalMode("none"),
                    children: "Cancel",
                  }),
                ],
              }),
            ],
          }),
        }),
    ],
  });
}
// node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs?url
var pdf_worker_min_default = "/assets/pdf.worker.min-B5Yc7dP4.mjs";
// src/job-portal/cv-text.ts
var workerDownloads = /* @__PURE__ */ new Map();
async function preparePdfWorker(url, onProgress) {
  if (typeof window === "undefined" || typeof Worker === "undefined") return url;
  onProgress?.("Loading PDF reader...");
  let download = workerDownloads.get(url);
  if (!download) {
    download = (async () => {
      for (let attempt = 0; attempt < 2; attempt++)
        try {
          const response = await fetch(url, { cache: "force-cache" });
          if (
            response.status === 404 ||
            response.headers.get("content-type")?.includes("text/html")
          )
            throw Object.assign(
              /* @__PURE__ */ new Error(
                "The PDF reader was updated. Refresh this page once and select your CV again.",
              ),
              { name: "CvReaderUpdateError" },
            );
          if (!response.ok)
            throw new Error("The PDF reader could not connect. Please retry scanning.");
          if (!response.body) return await response.blob();
          const reader = response.body.getReader(),
            parts = [];
          let loaded = 0;
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            parts.push(value.slice().buffer);
            loaded += value.byteLength;
            onProgress?.(`Loading PDF reader... ${Math.round(loaded / 1024)} KB`);
          }
          return new Blob(parts, { type: "text/javascript" });
        } catch (error) {
          if (error.name === "CvReaderUpdateError" || attempt === 1) throw error;
          onProgress?.("Reconnecting PDF reader...");
        }
      throw new Error("The PDF reader could not load. Retry scanning.");
    })().catch((error) => {
      workerDownloads.delete(url);
      throw error;
    });
    workerDownloads.set(url, download);
  }
  onProgress?.("Loading PDF reader...");
  return URL.createObjectURL(await download);
}
/** Read documents locally. CV contents are not sent to a third-party service. */
async function readCvText(file, onProgress) {
  if (/\.docx$/i.test(file.name)) {
    onProgress?.("Preparing Word reader...");
    const { unzip, strFromU8 } = await import("fflate");
    onProgress?.("Reading your Word document...");
    let totalSize = 0;
    const documentBytes = new Uint8Array(await file.arrayBuffer());
    const files = await new Promise((resolve, reject) =>
      unzip(
        documentBytes,
        {
          filter: (entry) => {
            if (!/^word\/(?:document|header\d*|footer\d*)\.xml$/.test(entry.name)) return false;
            totalSize += entry.originalSize;
            if (entry.originalSize > 8388608 || totalSize > 16777216)
              throw new Error(
                "This Word document is too large to scan. Please upload a smaller PDF or DOCX CV.",
              );
            return true;
          },
        },
        (error, files) => (error ? reject(error) : resolve(files)),
      ),
    );
    if (!files["word/document.xml"])
      throw new Error("This Word file could not be read. Please upload a readable PDF or DOCX CV.");
    return Object.entries(files)
      .sort(([a], [b]) =>
        a === "word/document.xml" ? -1 : b === "word/document.xml" ? 1 : a.localeCompare(b),
      )
      .map(([, data]) => {
        const xml = new DOMParser().parseFromString(strFromU8(data), "application/xml");
        if (xml.getElementsByTagName("parsererror").length)
          throw new Error("This Word file could not be read.");
        function textOf(node) {
          if (node.localName === "t") return node.textContent || "";
          if (["tab", "br", "cr"].includes(node.localName)) return "\n";
          return (
            Array.from(node.children).map(textOf).join("") +
            (["p", "tc", "tr"].includes(node.localName) ? "\n" : "")
          );
        }
        return textOf(xml.documentElement);
      })
      .join("\n");
  }
  if (/\.pdf$/i.test(file.name)) {
    onProgress?.("Preparing PDF reader...");
    const [pdfjs, workerUrl] = await Promise.all([
      import("pdfjs-dist/legacy/build/pdf.mjs"),
      preparePdfWorker(pdf_worker_min_default, onProgress),
    ]);
    onProgress?.("Opening your PDF...");
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
    const port = workerUrl.startsWith("blob:") ? new Worker(workerUrl, { type: "module" }) : void 0;
    const worker = port ? new pdfjs.PDFWorker({ port }) : void 0;
    const workerFailure = port
      ? new Promise((_resolve, reject) => {
          port.addEventListener(
            "error",
            () =>
              reject(
                /* @__PURE__ */ new Error(
                  "The PDF reader could not start on this device. Retry scanning or upload a DOCX CV.",
                ),
              ),
            { once: true },
          );
          port.addEventListener(
            "messageerror",
            () =>
              reject(
                /* @__PURE__ */ new Error(
                  "The PDF reader connection was interrupted. Please retry scanning.",
                ),
              ),
            { once: true },
          );
        })
      : void 0;
    const task = pdfjs.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      useSystemFonts: true,
      ...(worker ? { worker } : {}),
    });
    try {
      const doc = await (workerFailure
        ? Promise.race([task.promise, workerFailure])
        : task.promise);
      if (doc.numPages > 30)
        throw new Error("Scanning supports CVs up to 30 pages. Please upload a shorter CV.");
      const pages = [];
      for (let n = 1; n <= doc.numPages; n++) {
        onProgress?.(`Reading PDF page ${n} of ${doc.numPages}...`);
        const page = await doc.getPage(n);
        const content = await page.getTextContent();
        let text = "",
          y,
          right;
        for (const item of content.items) {
          if (!("str" in item)) continue;
          if (!item.str.trim() && !item.hasEOL) continue;
          const nextY = item.transform[5];
          const sameLine = y !== void 0 && Math.abs(nextY - y) <= 3 && !text.endsWith("\n");
          if (y !== void 0 && !sameLine && !text.endsWith("\n")) text += "\n";
          if (
            sameLine &&
            right !== void 0 &&
            item.str.trim() &&
            item.transform[4] - right > Math.max(18, Math.abs(item.transform[0]) * 1.8)
          )
            text += " | ";
          text += item.str + (item.hasEOL ? "\n" : " ");
          y = nextY;
          right = item.transform[4] + item.width;
        }
        pages.push(text);
        page.cleanup();
      }
      const text = pages.join("\n");
      if (text.trim().length < 20)
        throw new Error("This CV has no readable text. Please upload a text-based PDF or DOCX CV.");
      return text;
    } finally {
      try {
        await task.destroy();
      } finally {
        worker?.destroy();
        port?.terminate();
        if (workerUrl.startsWith("blob:")) URL.revokeObjectURL(workerUrl);
      }
    }
  }
  throw new Error(
    "Please upload a text-based PDF or DOCX CV; convert older DOC files to DOCX or PDF first.",
  );
}
// src/job-portal/account-controls.ts
async function accountAction(action, extra = {}) {
  let {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw new Error("Please sign in again to switch accounts.");
  if ((session.expires_at || 0) * 1e3 < Date.now() + 6e4) {
    const refreshed = await supabase.auth.refreshSession();
    if (refreshed.error || !refreshed.data.session)
      throw new Error("Please sign in again to switch accounts.");
    session = refreshed.data.session;
  }
  const { data, error } = await supabase.functions.invoke("account-control", {
    headers: { Authorization: `Bearer ${session.access_token}` },
    body: {
      action,
      ...extra,
    },
    signal: AbortSignal.timeout(2e4),
  });
  if (error) {
    let detail = "Account service is unavailable. Please retry.";
    try {
      const payload = await error.context?.json();
      if (payload?.error) detail = payload.error;
    } catch {}
    throw new Error(detail);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}
var pendingLink;
function completePendingAccountLink() {
  if (pendingLink) return pendingLink;
  pendingLink = finishLink().finally(() => {
    pendingLink = void 0;
  });
  return pendingLink;
}
async function finishLink() {
  const raw = sessionStorage.getItem("hrwala-account-link");
  if (!raw) return;
  const request = JSON.parse(raw);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || user.id === request.source) return;
  if (Date.now() > request.expires) {
    sessionStorage.removeItem("hrwala-account-link");
    throw new Error("Account linking expired. Start again from Account settings.");
  }
  await accountAction("complete", { ticket: request.ticket });
  sessionStorage.removeItem("hrwala-account-link");
}
// src/job-portal/captcha-loader.ts
/** One in-flight provider script, shared by auth forms. Slow downloads are not abandoned at 15s. */
function createCaptchaLoader(provider, timeoutMs = 6e4) {
  let pending;
  return function load() {
    const api = window[provider];
    if (typeof api?.render === "function") return Promise.resolve(api);
    if (pending) return pending;
    pending = new Promise((resolve, reject) => {
      if (!["turnstile", "hcaptcha"].includes(provider)) {
        reject(/* @__PURE__ */ new Error("Unsupported CAPTCHA provider"));
        return;
      }
      const script = document.createElement("script");
      script.src =
        provider === "hcaptcha"
          ? "https://js.hcaptcha.com/1/api.js?render=explicit"
          : "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      const timer = window.setTimeout(() => {
        script.remove();
        reject(
          /* @__PURE__ */ new Error(
            "Verification connection timed out. Retry when your connection is available.",
          ),
        );
      }, timeoutMs);
      script.onload = () => {
        window.clearTimeout(timer);
        const ready = window[provider];
        if (typeof ready?.render === "function") resolve(ready);
        else {
          script.remove();
          reject(/* @__PURE__ */ new Error("Verification did not initialize."));
        }
      };
      script.onerror = () => {
        window.clearTimeout(timer);
        script.remove();
        reject(/* @__PURE__ */ new Error("Verification could not connect."));
      };
      document.head.appendChild(script);
    }).catch((error) => {
      pending = void 0;
      throw error;
    });
    return pending;
  };
}
// src/job-portal/AuthCaptcha.tsx
var provider = "turnstile";
var sitekey = "0x4AAAAAAGhc_XkgBgKa9z0A";
var captchaEnabled = Boolean(sitekey);
var loadCaptcha = createCaptchaLoader(provider);
function AuthCaptcha({ onToken }) {
  const container = useRef(null),
    tokenCallback = useRef(onToken),
    retries = useRef(0);
  tokenCallback.current = onToken;
  const [failed, setFailed] = useState(false),
    [loading, setLoading] = useState(true),
    [slow, setSlow] = useState(false),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const online = () => {
      retries.current = 0;
      setAttempt((n) => n + 1);
    };
    window.addEventListener("online", online);
    return () => window.removeEventListener("online", online);
  }, []);
  useEffect(() => {
    let active = true,
      cleanup,
      retryTimer;
    tokenCallback.current("");
    setFailed(false);
    setLoading(true);
    setSlow(false);
    const slowTimer = window.setTimeout(() => {
      if (active) setSlow(true);
    }, 12e3);
    const failedConnection = () => {
      if (!active) return;
      setFailed(true);
      setLoading(false);
      if (retries.current < 2) {
        retries.current++;
        retryTimer = window.setTimeout(() => {
          if (active) setAttempt((n) => n + 1);
        }, 2e3 * retries.current);
      }
    };
    loadCaptcha()
      .then((api) => {
        if (!active || !container.current) return;
        const id = api.render(container.current, {
          sitekey,
          size: "flexible",
          theme: "light",
          retry: "auto",
          "retry-interval": 8e3,
          "refresh-expired": "auto",
          "refresh-timeout": "auto",
          callback: (token) => {
            if (active) {
              window.clearTimeout(slowTimer);
              setFailed(false);
              setLoading(false);
              setSlow(false);
              retries.current = 0;
              tokenCallback.current(token);
            }
          },
          "expired-callback": () => {
            if (active) {
              tokenCallback.current("");
              setLoading(true);
            }
          },
          "timeout-callback": () => {
            if (active) {
              tokenCallback.current("");
              setSlow(true);
            }
          },
          "error-callback": () => {
            if (active) {
              tokenCallback.current("");
              setFailed(true);
              setLoading(false);
            }
          },
        });
        cleanup = () => api.remove(id);
      })
      .catch(failedConnection);
    return () => {
      active = false;
      window.clearTimeout(slowTimer);
      window.clearTimeout(retryTimer);
      cleanup?.();
    };
  }, [attempt]);
  return /* @__PURE__ */ jsxs("div", {
    className: "portal-auth-captcha",
    children: [
      /* @__PURE__ */ jsx("div", { ref: container }),
      failed || slow
        ? /* @__PURE__ */ jsxs("p", {
            role: "status",
            children: [
              navigator.onLine === false
                ? "You are offline. Verification will retry when you reconnect."
                : failed
                  ? "Verification could not connect. Retrying is available."
                  : "Verification is taking a little longer.",
              " ",
              /* @__PURE__ */ jsx("button", {
                type: "button",
                onClick: () => {
                  retries.current = 0;
                  setAttempt((n) => n + 1);
                },
                children: "Retry verification",
              }),
            ],
          })
        : loading &&
          /* @__PURE__ */ jsx("p", {
            role: "status",
            children: "Preparing security verification...",
          }),
    ],
  });
}
// src/job-portal/password-policy.ts
var PASSWORD_REQUIREMENTS =
  "Use at least 6 characters with an uppercase letter, a lowercase letter, a number and a symbol.";
function validNewPassword(password) {
  return (
    password.length >= 6 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9\s]/.test(password)
  );
}
function passwordErrorMessage(error) {
  if (error.code !== "weak_password") return error.message;
  if (error.reasons?.includes("pwned") || /leaked|breach|pwned/i.test(error.message))
    return "This password was rejected by the account service's leaked-password check. Please choose a different combination.";
  return (
    error.message ||
    "Use at least 6 characters with an uppercase letter, a lowercase letter, a number and a symbol."
  );
}
// src/job-portal/PortalLoginPage.tsx
var assets = "/assets/portal-account/";
function readIntent() {
  return new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).get(
    "intent",
  ) === "post"
    ? "post"
    : "find";
}
function pendingJobReturnUrl() {
  try {
    const jobUrl = sessionStorage.getItem("hrwala-return-url");
    return jobUrl?.startsWith("/jobs") ? jobUrl : "";
  } catch {
    return "";
  }
}
function readPostLoginRedirect(role, consume) {
  try {
    const target = sessionStorage.getItem("hrwala-post-login-redirect") || "";
    if (
      !(role === "employer"
        ? target.startsWith("/employer-dashboard")
        : target.startsWith("/dashboard"))
    )
      return "";
    if (consume) sessionStorage.removeItem("hrwala-post-login-redirect");
    return target;
  } catch {
    return "";
  }
}
function readStoredDraft(key) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
}
function PortalLoginPage({ initialMode = "login", initialIntent }) {
  const intent = initialIntent || readIntent();
  const employer = intent === "post";
  const targetRole = employer ? "employer" : "candidate";
  const employerDestination =
    new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).get("next") ===
    "job-post"
      ? "/employer-dashboard?tab=job-post"
      : "/employer-dashboard";
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loginEmail, setLoginEmail] = useState(() =>
    typeof window !== "undefined" && new URLSearchParams(window.location.search).has("link")
      ? ""
      : readRememberedLogin(targetRole).email,
  );
  const [rememberMe, setRememberMe] = useState(() => readRememberedLogin(targetRole).remember);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginErrorKind, setLoginErrorKind] = useState("");
  const [cvFile, setCvFile] = useState(null);
  const [cvReading, setCvReading] = useState(false);
  const [cvScanNotice, setCvScanNotice] = useState("");
  const cvReadVersion = useRef(0);
  const cvAutofill = useRef({});
  const [cvError, setCvError] = useState(false);
  const [message, setMessage] = useState(() =>
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("password") === "updated"
      ? "Password updated. Please log in with your new password."
      : "",
  );
  const [busy, setBusy] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaAttempt, setCaptchaAttempt] = useState(0);
  const signupInFlight = useRef(false);
  useEffect(() => {
    const remembered = readRememberedLogin(targetRole);
    setLoginEmail(new URLSearchParams(window.location.search).has("link") ? "" : remembered.email);
    setRememberMe(remembered.remember);
    setLoginPassword("");
  }, [targetRole]);
  useEffect(() => {
    const pendingError = consumePendingAuthError();
    if (pendingError) {
      setMessage(pendingError);
      return;
    }
    let active = true;
    getVerifiedAuthUser().then(async (user) => {
      const data = { user };
      if (!active || !data.user || !data.user.email_confirmed_at) return;
      if (await redirectPlatformAdmin(data.user)) return;
      const metaRole = data.user.user_metadata?.portal_role;
      if (metaRole !== "candidate" && metaRole !== "employer") return;
      const existingRole = resolveUserRole(data.user);
      if (existingRole && existingRole !== targetRole) return;
      if (sessionStorage.getItem("hrwala-account-link")) {
        try {
          await completePendingAccountLink();
        } catch (error) {
          if (active)
            setMessage(
              error instanceof Error ? error.message : "Could not link accounts. Please try again.",
            );
          return;
        }
        if (!active) return;
      }
      if (data.user.email) registerAccountRole(data.user.email, targetRole);
      localStorage.setItem("hrwala-portal-role", targetRole);
      const destination =
        readPostLoginRedirect(targetRole, true) ||
        (employer ? employerDestination : pendingJobReturnUrl() || "/dashboard");
      history.replaceState({}, "", destination);
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    return () => {
      active = false;
    };
  }, [employer, targetRole]);
  function forgotPassword() {
    history.pushState(
      { recoveryEmail: loginEmail.trim() },
      "",
      `/forgot-password?intent=${intent}`,
    );
    window.dispatchEvent(new PopStateEvent("popstate"));
  }
  function syncDraftOnAuth(resolvedEmail, fullName, userCompanyName = "", role = targetRole) {
    if (role === "employer") {
      localStorage.setItem("hrwala-portal-role", "employer");
      const existing = readStoredDraft("hrwala-employer-draft");
      const existingOwner = String(existing.accountEmail || existing.email || "").toLowerCase();
      const sameAccount = Boolean(existingOwner) && existingOwner === resolvedEmail.toLowerCase();
      const companyName = (sameAccount && existing.companyName) || userCompanyName || fullName;
      localStorage.setItem(
        "hrwala-employer-draft",
        JSON.stringify({
          ...(sameAccount ? existing : {}),
          companyName,
          email: (sameAccount && existing.email) || resolvedEmail,
          accountEmail: resolvedEmail.toLowerCase(),
        }),
      );
      window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
      history.pushState({}, "", readPostLoginRedirect("employer", true) || employerDestination);
    } else {
      localStorage.setItem("hrwala-portal-role", "candidate");
      const existing = readStoredDraft("hrwala-candidate-draft");
      const sameAccount =
        typeof existing.email === "string" &&
        existing.email.toLowerCase() === resolvedEmail.toLowerCase();
      const resolvedName = (sameAccount && existing.fullName) || fullName;
      localStorage.setItem(
        "hrwala-candidate-draft",
        JSON.stringify({
          ...(sameAccount ? existing : {}),
          fullName: resolvedName,
          email: resolvedEmail,
        }),
      );
      window.dispatchEvent(new CustomEvent("hrwala-profile-updated"));
      history.pushState(
        {},
        "",
        readPostLoginRedirect("candidate", true) || pendingJobReturnUrl() || "/dashboard",
      );
    }
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }
  async function login(event) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") || "").trim();
    const password = String(fields.get("password") || "");
    if (captchaEnabled && !captchaToken) {
      setMessage("Please complete the security verification.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const emailCheck =
        email.trim().toLowerCase() === "adminhrwala@gmail.com"
          ? { ok: true }
          : await validateRoleEmail(email, targetRole);
      if (!emailCheck.ok) {
        setBusy(false);
        setMessage(emailCheck.message);
        return;
      }
      saveRememberedLogin(targetRole, email, rememberMe);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
        options: { captchaToken },
      });
      if (error) {
        setBusy(false);
        setLoginErrorKind("");
        if (error.code === "email_not_confirmed") {
          setMessage(
            "Email verification is temporarily disabled for new signups. This account still needs confirmation in Supabase before it can sign in.",
          );
          return;
        }
        if (
          error.code === "invalid_credentials" ||
          /invalid login credentials/i.test(error.message)
        ) {
          setMessage("Wrong password");
          setLoginErrorKind("wrong-password");
          return;
        }
        setMessage(passwordErrorMessage(error));
        return;
      }
      if (await redirectPlatformAdmin(data.user)) return;
      const existingRole = resolveUserRole(data.user);
      if (existingRole && existingRole !== targetRole) {
        if (sessionStorage.getItem("hrwala-account-link")) {
          setMessage(`Please sign in to your ${targetRole} account to link it.`);
          return;
        }
        const name = String(
          data.user?.user_metadata?.full_name || data.user?.user_metadata?.name || "",
        );
        registerAccountRole(data.user?.email || email, existingRole);
        saveRememberedLogin(existingRole, email, rememberMe);
        syncDraftOnAuth(
          data.user?.email || email,
          name,
          String(data.user?.user_metadata?.company_name || ""),
          existingRole,
        );
        return;
      }
      const resolvedRole = existingRole || targetRole;
      if (data.user && !data.user.user_metadata?.portal_role)
        await supabase.auth.updateUser({ data: { portal_role: resolvedRole } }).catch(() => {});
      await completePendingAccountLink();
      const resolvedEmail = data.user?.email || email;
      registerAccountRole(resolvedEmail, targetRole);
      setBusy(false);
      syncDraftOnAuth(
        resolvedEmail,
        data.user?.user_metadata?.full_name || data.user?.user_metadata?.name || "",
        data.user?.user_metadata?.company_name || "",
      );
    } catch {
      setMessage("Unable to sign in. Check your connection and try again.");
    } finally {
      setBusy(false);
      setCaptchaToken("");
      setCaptchaAttempt((n) => n + 1);
    }
  }
  async function loginWithGoogle() {
    if (busy) return;
    setBusy(true);
    setMessage("");
    localStorage.setItem("hrwala-portal-role", targetRole);
    saveOAuthIntent(targetRole);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}${readPostLoginRedirect(targetRole, false) || (employer ? employerDestination : pendingJobReturnUrl() || "/dashboard")}`,
      },
    });
    if (error) {
      clearOAuthIntent();
      setMessage(error.message);
      setBusy(false);
    }
  }
  function showAuthMode(nextMode) {
    setMessage("");
    setLoginPassword("");
    setCvFile(null);
    cvReadVersion.current += 1;
    cvAutofill.current = {};
    setCvReading(false);
    setCvError(false);
    const route = nextMode === "signup" ? "/signup" : "/login";
    history.pushState({}, "", `${route}${window.location.search}`);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }
  async function handleCvChange(file) {
    if (!file) return;
    const version = ++cvReadVersion.current;
    cvAutofill.current = {};
    setCvReading(false);
    setCvError(false);
    setMessage("");
    if (!/\.(pdf|docx)$/i.test(file.name) || file.size === 0 || file.size > 4194304) {
      setCvFile(null);
      setCvError(true);
      setMessage(
        "Please upload a readable PDF or Word (.docx) CV up to 4 MB. Convert older .doc files to .docx or PDF first.",
      );
      return;
    }
    setCvFile(file);
    setCvReading(true);
    setCvScanNotice("Preparing CV reader...");
    try {
      const scan = async () => {
        const [
          text,
          [{ parseCvText }, { applyExecutiveProfile }, { extractCvSections }, { profileCities }],
        ] = await Promise.all([
          readCvText(file, (message) => {
            if (version === cvReadVersion.current) setCvScanNotice(message);
          }),
          Promise.all([
            import("./assets/cv-profile-parser-xEyTTJH7.js"),
            import("./assets/cv-executive-profile-Dbyt3zEQ.js"),
            import("./assets/cv-extra-sections-D24-STuV.js"),
            Promise.resolve().then(() => personal_details_exports),
          ]),
        ]);
        if (version !== cvReadVersion.current) return {};
        setCvScanNotice("Matching your profile fields...");
        await new Promise((resolve) => window.setTimeout(resolve, 0));
        if (text.trim().length < 20)
          throw new Error(
            "This CV has no readable text. Please upload a text-based PDF or DOCX CV.",
          );
        const extracted = parseCvText(text, profileCities, true);
        const sections = applyExecutiveProfile(text, extracted, extractCvSections(text));
        if (sections.length) extracted.cvSections = JSON.stringify(sections);
        if (!Object.keys(extracted).length)
          throw new Error(
            "No profile information could be identified in this CV. Please choose a readable CV with clear section headings.",
          );
        return extracted;
      };
      const extracted = await scan();
      if (version !== cvReadVersion.current) return;
      cvAutofill.current = {
        ...extracted,
        cvFetched: "true",
      };
      setCvScanNotice("Scan complete");
    } catch (error) {
      if (version === cvReadVersion.current) {
        cvAutofill.current = {};
        setCvError(true);
        setCvScanNotice("Scan incomplete. Retry scanning or choose another readable CV.");
        setMessage(
          error instanceof Error &&
            /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk|module script/i.test(
              error.message,
            )
            ? "The website was updated while this page was open. Refresh the page once, then select your CV again."
            : error instanceof Error
              ? error.message
              : "Unable to scan this CV. Please retry or choose another file.",
        );
      }
    } finally {
      if (version === cvReadVersion.current) setCvReading(false);
    }
  }
  async function createProfile(event) {
    event.preventDefault();
    if (busy || signupInFlight.current || cvReading) return;
    if (!employer && !cvFile) {
      setCvError(true);
      setMessage("Please upload your CV before creating your profile.");
      return;
    }
    if (!employer && cvAutofill.current.cvFetched !== "true") {
      setCvError(true);
      setMessage(
        "Please complete CV scanning before creating your profile. Retry scanning or upload a readable PDF or DOCX CV.",
      );
      return;
    }
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") || "")
      .trim()
      .toLowerCase();
    const companyName = String(fields.get("company") || "").trim();
    const fullName = String(fields.get("name") || "").trim();
    const password = String(fields.get("password") || "");
    const confirmation = String(fields.get("confirmPassword") || "");
    if (employer ? !companyName : !fullName) {
      setMessage(employer ? "Please enter your company name." : "Please enter your full name.");
      return;
    }
    if (!validNewPassword(password)) {
      setMessage(PASSWORD_REQUIREMENTS);
      return;
    }
    if (password !== confirmation) {
      setMessage("Passwords do not match.");
      return;
    }
    if (captchaEnabled && !captchaToken) {
      setMessage("Please complete the security verification.");
      return;
    }
    signupInFlight.current = true;
    setBusy(true);
    setMessage("");
    try {
      const emailCheck = await validateRoleEmail(email, targetRole);
      if (!emailCheck.ok) {
        setMessage(emailCheck.message);
        return;
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          captchaToken,
          data: employer
            ? {
                portal_role: "employer",
                company_name: companyName,
                full_name: companyName,
              }
            : {
                portal_role: "candidate",
                full_name: fullName,
              },
          emailRedirectTo: `${window.location.origin}/login?intent=${intent}`,
        },
      });
      setCaptchaToken("");
      setCaptchaAttempt((n) => n + 1);
      if (
        (error && /already.*(registered|exists|in use)/i.test(error.message)) ||
        (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0)
      ) {
        setMessage("Account already exists with this email. Please log in.");
        return;
      }
      if (error) {
        setMessage(
          error.code === "over_email_send_rate_limit" || /email rate limit/i.test(error.message)
            ? "We could not reach the signup service cleanly right now. Please try again shortly, or log in if you already registered."
            : error.status === 429
              ? "Too many requests. Please wait a moment before trying again."
              : passwordErrorMessage(error),
        );
        return;
      }
      if (!employer) {
        if (cvFile)
          try {
            await saveCandidateCvs(email, [cvFile]);
          } catch {}
        const { mergeCvDraft } = await import("./assets/cv-profile-parser-xEyTTJH7.js");
        localStorage.setItem(
          "hrwala-candidate-draft",
          JSON.stringify({
            ...mergeCvDraft(
              {
                fullName,
                email,
              },
              cvAutofill.current,
              true,
            ),
            cvFetched: cvAutofill.current.cvFetched || "",
            fullName,
            email,
          }),
        );
      } else
        localStorage.setItem(
          "hrwala-employer-draft",
          JSON.stringify({
            companyName,
            email,
            accountEmail: email.toLowerCase(),
          }),
        );
      if (!data.session || !data.user?.email_confirmed_at) {
        setMessage(
          "OTP entry is disabled for now, but account creation is still waiting for Supabase email confirmation. In Supabase, open Authentication → Sign In / Providers → Email and turn off Confirm email, then new accounts can go straight to Create Profile.",
        );
        return;
      }
      syncDraftOnAuth(email, employer ? companyName : fullName, companyName);
    } catch {
      setMessage(
        "We could not reach the signup service. Please check your connection and try again.",
      );
    } finally {
      signupInFlight.current = false;
      setBusy(false);
    }
  }
  const signup = initialMode === "signup";
  return /* @__PURE__ */ jsxs("div", {
    className: `portal-login-page${signup ? " is-signup" : ""}`,
    "data-node-id": signup ? "622:40" : "622:2",
    children: [
      /* @__PURE__ */ jsx("div", {
        className: "design-page portal-shared-header",
        children: /* @__PURE__ */ jsx(SiteHeader, {
          logoSrc: signup ? `${assets}signup-logo.png` : void 0,
        }),
      }),
      /* @__PURE__ */ jsxs("main", {
        className: "portal-login-main",
        children: [
          /* @__PURE__ */ jsx("img", {
            className: "portal-login-photo",
            src: `${assets}${signup ? "signup-professionals.png" : "professionals.png"}`,
            alt: signup
              ? "Three HRwala professionals"
              : "Chef, engineer and healthcare professional",
          }),
          /* @__PURE__ */ jsxs("section", {
            className: "portal-login-content",
            "aria-labelledby": "portal-login-heading",
            children: [
              /* @__PURE__ */ jsx("h1", {
                id: "portal-login-heading",
                children: signup
                  ? /* @__PURE__ */ jsxs(Fragment, {
                      children: [
                        "Put Your ",
                        /* @__PURE__ */ jsx("span", { children: "Talent Forward" }),
                      ],
                    })
                  : /* @__PURE__ */ jsxs(Fragment, {
                      children: [
                        "Your Next Move ",
                        /* @__PURE__ */ jsx("span", { children: "Starts Here" }),
                      ],
                    }),
              }),
              /* @__PURE__ */ jsx("p", {
                className: "portal-login-tagline",
                children: signup
                  ? "Your skills could be exactly what someone is looking for. Let them be seen."
                  : "Bring what you’ve learned to a role that challenges you to grow.",
              }),
              signup
                ? /* @__PURE__ */ jsxs("form", {
                    className: `portal-login-form portal-signup-form${employer ? " is-employer" : ""}`,
                    onSubmit: (event) => void createProfile(event),
                    children: [
                      /* @__PURE__ */ jsx("h2", { children: "Create Your HRwala Profile" }),
                      /* @__PURE__ */ jsx("p", {
                        className: "portal-login-intro",
                        children: employer
                          ? "Start building your company profile."
                          : "Start building your HRwala profile.",
                      }),
                      /* @__PURE__ */ jsxs("div", {
                        className: "portal-signup-contact",
                        children: [
                          /* @__PURE__ */ jsxs("div", {
                            className: "portal-signup-fields",
                            children: [
                              /* @__PURE__ */ jsxs("label", {
                                className: "portal-login-field",
                                children: [
                                  employer ? "Company Name" : "Full Name",
                                  /* @__PURE__ */ jsx("input", {
                                    type: "text",
                                    name: employer ? "company" : "name",
                                    autoComplete: employer ? "organization" : "name",
                                    placeholder: employer
                                      ? "Enter your company name"
                                      : "Enter your full name",
                                    required: true,
                                  }),
                                ],
                              }),
                              /* @__PURE__ */ jsxs("label", {
                                className: "portal-login-field",
                                children: [
                                  "Email Address",
                                  /* @__PURE__ */ jsx("input", {
                                    type: "email",
                                    id: "login-email",
                                    name: "email",
                                    autoComplete: "email",
                                    placeholder: "Enter your email (e.g. name@gmail.com)",
                                    required: true,
                                  }),
                                ],
                              }),
                            ],
                          }),
                          !employer &&
                            /* @__PURE__ */ jsxs("label", {
                              className: `portal-cv-upload${cvFile ? " is-uploaded" : ""}${cvError ? " is-error" : ""}${cvReading ? " is-scanning" : ""}`,
                              children: [
                                /* @__PURE__ */ jsx("input", {
                                  type: "file",
                                  name: "cv",
                                  disabled: busy || cvReading,
                                  "aria-required": "true",
                                  accept:
                                    ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                                  onChange: (event) => {
                                    const selected = event.target.files?.[0];
                                    event.target.value = "";
                                    handleCvChange(selected);
                                  },
                                }),
                                cvReading
                                  ? /* @__PURE__ */ jsxs("span", {
                                      className: "portal-cv-scanning",
                                      role: "status",
                                      children: [
                                        /* @__PURE__ */ jsx("span", {
                                          className: "portal-cv-scan-document",
                                          "aria-hidden": "true",
                                        }),
                                        /* @__PURE__ */ jsx("strong", {
                                          children: "Scanning CV...",
                                        }),
                                        /* @__PURE__ */ jsx("small", {
                                          children: cvScanNotice || "Preparing your CV...",
                                        }),
                                      ],
                                    })
                                  : cvFile
                                    ? /* @__PURE__ */ jsxs(Fragment, {
                                        children: [
                                          !cvError &&
                                            /* @__PURE__ */ jsx("span", {
                                              className: "portal-cv-upload-check",
                                              "aria-hidden": "true",
                                              children: /* @__PURE__ */ jsx("svg", {
                                                width: "15",
                                                height: "15",
                                                viewBox: "0 0 24 24",
                                                fill: "none",
                                                children: /* @__PURE__ */ jsx("path", {
                                                  d: "m5 12 4 4L19 6",
                                                  stroke: "white",
                                                  strokeWidth: "3",
                                                  strokeLinecap: "round",
                                                  strokeLinejoin: "round",
                                                }),
                                              }),
                                            }),
                                          /* @__PURE__ */ jsx("strong", {
                                            children: cvError
                                              ? "CV scan incomplete"
                                              : "CV Uploaded",
                                          }),
                                          /* @__PURE__ */ jsx("span", {
                                            className: "portal-cv-filename",
                                            title: cvFile.name,
                                            children: cvFile.name,
                                          }),
                                          /* @__PURE__ */ jsx("small", {
                                            role: "status",
                                            children: cvScanNotice || "Click to change",
                                          }),
                                        ],
                                      })
                                    : /* @__PURE__ */ jsxs(Fragment, {
                                        children: [
                                          /* @__PURE__ */ jsx("img", {
                                            src: `${assets}upload-cv.svg`,
                                            alt: "",
                                            width: "24",
                                            height: "25",
                                          }),
                                          /* @__PURE__ */ jsxs("strong", {
                                            children: [
                                              "Upload CV ",
                                              /* @__PURE__ */ jsx("span", {
                                                className: "portal-cv-required",
                                                children: "*",
                                              }),
                                            ],
                                          }),
                                          /* @__PURE__ */ jsx("span", { children: "Max 4 MB" }),
                                        ],
                                      }),
                              ],
                            }),
                          !employer &&
                            cvFile &&
                            cvError &&
                            !cvReading &&
                            /* @__PURE__ */ jsx("button", {
                              type: "button",
                              className: "portal-cv-retry",
                              disabled: busy,
                              onClick: () => void handleCvChange(cvFile),
                              children: "Retry CV scanning",
                            }),
                        ],
                      }),
                      /* @__PURE__ */ jsxs("label", {
                        className: "portal-login-field",
                        children: [
                          "Password",
                          /* @__PURE__ */ jsxs("span", {
                            className: "portal-login-password",
                            children: [
                              /* @__PURE__ */ jsx("input", {
                                type: showPassword ? "text" : "password",
                                name: "password",
                                "aria-label": "Password",
                                autoComplete: "new-password",
                                placeholder: "Create a password",
                                minLength: 6,
                                required: true,
                              }),
                              /* @__PURE__ */ jsx("button", {
                                type: "button",
                                onClick: () => setShowPassword((value) => !value),
                                "aria-label": showPassword ? "Hide password" : "Show password",
                                "aria-pressed": showPassword,
                                children: showPassword ? "Hide" : "Show",
                              }),
                            ],
                          }),
                        ],
                      }),
                      /* @__PURE__ */ jsxs("label", {
                        className: "portal-login-field",
                        children: [
                          "Confirm Password",
                          /* @__PURE__ */ jsxs("span", {
                            className: "portal-login-password",
                            children: [
                              /* @__PURE__ */ jsx("input", {
                                type: showConfirmation ? "text" : "password",
                                name: "confirmPassword",
                                "aria-label": "Confirm password",
                                autoComplete: "new-password",
                                placeholder: "Re-enter your password",
                                minLength: 6,
                                required: true,
                              }),
                              /* @__PURE__ */ jsx("button", {
                                type: "button",
                                onClick: () => setShowConfirmation((value) => !value),
                                "aria-label": showConfirmation
                                  ? "Hide confirm password"
                                  : "Show confirm password",
                                "aria-pressed": showConfirmation,
                                children: showConfirmation ? "Hide" : "Show",
                              }),
                            ],
                          }),
                        ],
                      }),
                      /* @__PURE__ */ jsxs("label", {
                        className: "portal-signup-terms",
                        children: [
                          /* @__PURE__ */ jsx("input", {
                            type: "checkbox",
                            name: "terms",
                            required: true,
                          }),
                          /* @__PURE__ */ jsxs("span", {
                            children: [
                              "I agree to the ",
                              /* @__PURE__ */ jsx("a", {
                                href: "/terms",
                                target: "_blank",
                                rel: "noopener noreferrer",
                                children: "Terms of Service",
                              }),
                              " and ",
                              /* @__PURE__ */ jsx("a", {
                                href: "/privacy-policy",
                                target: "_blank",
                                rel: "noopener noreferrer",
                                children: "Privacy Policy",
                              }),
                            ],
                          }),
                        ],
                      }),
                      /* @__PURE__ */ jsx(
                        AuthCaptcha,
                        { onToken: setCaptchaToken },
                        `${initialMode}:${captchaAttempt}`,
                      ),
                      /* @__PURE__ */ jsx("button", {
                        className: "portal-login-submit",
                        type: "submit",
                        disabled: busy || cvReading || (captchaEnabled && !captchaToken),
                        children: busy
                          ? "Creating Profile..."
                          : cvReading
                            ? "Scanning CV..."
                            : "Create Profile",
                      }),
                      message &&
                        /* @__PURE__ */ jsx("p", {
                          className: `portal-login-message${message === "Password updated. Please log in with your new password." ? " is-success" : ""}`,
                          role: "status",
                          children: message,
                        }),
                      /* @__PURE__ */ jsxs("p", {
                        className: "portal-login-switch",
                        children: [
                          "Already have an account?",
                          /* @__PURE__ */ jsx("button", {
                            type: "button",
                            onClick: () => showAuthMode("login"),
                            children: "Log in",
                          }),
                        ],
                      }),
                    ],
                  })
                : /* @__PURE__ */ jsxs("form", {
                    className: "portal-login-form",
                    autoComplete: rememberMe ? "on" : "off",
                    onSubmit: (event) => void login(event),
                    children: [
                      /* @__PURE__ */ jsx("h2", { children: "Log in to HRwala" }),
                      /* @__PURE__ */ jsx("p", {
                        className: "portal-login-intro",
                        children: "Access your profile",
                      }),
                      /* @__PURE__ */ jsxs("label", {
                        className: "portal-login-field",
                        children: [
                          "Email Address",
                          /* @__PURE__ */ jsx("input", {
                            type: "email",
                            name: "email",
                            autoComplete: "email",
                            value: loginEmail,
                            onChange: (event) => {
                              setLoginEmail(event.target.value);
                              if (loginErrorKind === "missing-account") {
                                setLoginErrorKind("");
                                setMessage("");
                              }
                            },
                            placeholder: "Enter your email (e.g. name@gmail.com)",
                            required: true,
                          }),
                        ],
                      }),
                      /* @__PURE__ */ jsxs("label", {
                        className: "portal-login-field",
                        children: [
                          "Password",
                          /* @__PURE__ */ jsxs("span", {
                            className: "portal-login-password",
                            children: [
                              /* @__PURE__ */ jsx("input", {
                                type: showPassword ? "text" : "password",
                                id: "login-password",
                                name: "password",
                                "aria-label": "Password",
                                "aria-invalid": loginErrorKind === "wrong-password",
                                className:
                                  loginErrorKind === "wrong-password" ? "has-login-error" : void 0,
                                autoComplete: rememberMe ? "current-password" : "off",
                                value: loginPassword,
                                onChange: (event) => {
                                  setLoginPassword(event.target.value);
                                  if (loginErrorKind) {
                                    setLoginErrorKind("");
                                    setMessage("");
                                  }
                                },
                                placeholder: "Enter your password",
                                required: true,
                              }),
                              /* @__PURE__ */ jsx("button", {
                                type: "button",
                                onClick: () => setShowPassword((value) => !value),
                                "aria-label": showPassword ? "Hide password" : "Show password",
                                "aria-pressed": showPassword,
                                children: showPassword ? "Hide" : "Show",
                              }),
                            ],
                          }),
                        ],
                      }),
                      /* @__PURE__ */ jsxs("div", {
                        className: "portal-login-options",
                        children: [
                          /* @__PURE__ */ jsxs("label", {
                            children: [
                              /* @__PURE__ */ jsx("input", {
                                type: "checkbox",
                                name: "remember",
                                checked: rememberMe,
                                onChange: (event) => {
                                  const nextChecked = event.target.checked;
                                  setRememberMe(nextChecked);
                                  if (!nextChecked) setLoginPassword("");
                                  saveRememberedLogin(targetRole, loginEmail, nextChecked);
                                },
                              }),
                              "Remember me",
                            ],
                          }),
                          /* @__PURE__ */ jsx("button", {
                            type: "button",
                            onClick: forgotPassword,
                            children: "Forgot password?",
                          }),
                        ],
                      }),
                      /* @__PURE__ */ jsx(
                        AuthCaptcha,
                        { onToken: setCaptchaToken },
                        `${initialMode}:${captchaAttempt}`,
                      ),
                      /* @__PURE__ */ jsx("button", {
                        className: "portal-login-submit",
                        type: "submit",
                        disabled: busy || (captchaEnabled && !captchaToken),
                        children: busy ? "Logging in..." : "Log In",
                      }),
                      /* @__PURE__ */ jsxs("button", {
                        className: "portal-login-google",
                        type: "button",
                        onClick: () => void loginWithGoogle(),
                        disabled: busy,
                        children: [
                          /* @__PURE__ */ jsx("img", {
                            src: `${assets}google.svg`,
                            alt: "",
                          }),
                          "Log in with Google",
                        ],
                      }),
                      /* @__PURE__ */ jsxs("p", {
                        className: "portal-login-switch",
                        children: [
                          "New to HRwala?",
                          /* @__PURE__ */ jsx("button", {
                            type: "button",
                            onClick: () => showAuthMode("signup"),
                            children: "Sign in",
                          }),
                        ],
                      }),
                      message &&
                        /* @__PURE__ */ jsx("p", {
                          className: `portal-login-message${message === "Password updated. Please log in with your new password." ? " is-success" : ""}`,
                          role: "status",
                          children: message,
                        }),
                    ],
                  }),
            ],
          }),
        ],
      }),
    ],
  });
}
// src/job-portal/PublicContentPage.tsx
function PublicContentPage({ path }) {
  const page = publicPages.find((p) => p.path === path);
  return /* @__PURE__ */ jsxs("div", {
    className: "job-portal-page",
    children: [
      /* @__PURE__ */ jsx(PublicPageHeader, {}),
      /* @__PURE__ */ jsxs("main", {
        className: "public-content-page",
        children: [
          /* @__PURE__ */ jsxs("nav", {
            "aria-label": "Breadcrumb",
            children: [
              /* @__PURE__ */ jsx("a", {
                href: "/",
                children: "Home",
              }),
              " / ",
              page.title,
            ],
          }),
          /* @__PURE__ */ jsxs("article", {
            children: [
              /* @__PURE__ */ jsx("h1", { children: page.title }),
              /* @__PURE__ */ jsx("p", { children: page.description }),
              page.sections.map((section) =>
                /* @__PURE__ */ jsxs(
                  "section",
                  {
                    children: [
                      /* @__PURE__ */ jsx("h2", { children: section.heading }),
                      /* @__PURE__ */ jsx("p", { children: section.text }),
                    ],
                  },
                  section.heading,
                ),
              ),
              path === "/blog" &&
                /* @__PURE__ */ jsx("ul", {
                  children: publicPages
                    .filter((p) => p.path.startsWith("/blog/"))
                    .map((p) =>
                      /* @__PURE__ */ jsxs(
                        "li",
                        {
                          children: [
                            /* @__PURE__ */ jsx("a", {
                              href: p.path,
                              children: p.title,
                            }),
                            /* @__PURE__ */ jsx("p", { children: p.description }),
                          ],
                        },
                        p.path,
                      ),
                    ),
                }),
              path === "/contact" &&
                /* @__PURE__ */ jsxs("p", {
                  children: [
                    /* @__PURE__ */ jsx("a", {
                      href: "mailto:hello@hrwala.net",
                      children: "Email HRwala",
                    }),
                    " |",
                    " ",
                    /* @__PURE__ */ jsx("a", {
                      href: "https://wa.me/923055243737",
                      children: "WhatsApp HRwala",
                    }),
                  ],
                }),
            ],
          }),
          /* @__PURE__ */ jsx("nav", {
            className: "public-content-links",
            "aria-label": "Useful pages",
            children: ["/about", "/contact", "/blog", "/privacy-policy", "/terms"].map((path) =>
              /* @__PURE__ */ jsx(
                "a",
                {
                  href: path,
                  children: publicPages.find((p) => p.path === path)?.title,
                },
                path,
              ),
            ),
          }),
        ],
      }),
    ],
  });
}
// src/prerender.tsx
function renderPublicRoute(path, jobs = [], job = null, intent = "find") {
  if (path === "/")
    return renderToString(/* @__PURE__ */ jsx(JobPortalPage, { initialJobs: jobs }));
  if ([...cityPages, ...sectorPages].some((page) => page.path === path))
    return renderToString(
      /* @__PURE__ */ jsx(JobLandingPage, {
        path,
        initialJobs: jobs,
      }),
    );
  if (path.startsWith("/jobs/"))
    return renderToString(
      /* @__PURE__ */ jsx(JobDetailPage, {
        path,
        initialJob: job,
      }),
    );
  if (path === "/discover") return renderToString(/* @__PURE__ */ jsx(App, {}));
  if (path === "/jobs")
    return renderToString(/* @__PURE__ */ jsx(AllJobsPage, { initialJobs: jobs }));
  if (path === "/select-profile") return renderToString(/* @__PURE__ */ jsx(SelectProfilePage, {}));
  if (path === "/login")
    return renderToString(/* @__PURE__ */ jsx(PortalLoginPage, { initialIntent: intent }));
  if (path === "/signup")
    return renderToString(
      /* @__PURE__ */ jsx(PortalLoginPage, {
        initialMode: "signup",
        initialIntent: intent,
      }),
    );
  if (publicPages.some((page) => page.path === path))
    return renderToString(/* @__PURE__ */ jsx(PublicContentPage, { path }));
  if (path === "/dashboard" || path === "/employer-dashboard")
    return renderToString(
      /* @__PURE__ */ jsxs(Fragment, {
        children: [
          /* @__PURE__ */ jsx(PublicPageHeader, {}),
          /* @__PURE__ */ jsx("main", {
            "aria-busy": "true",
            style: {
              minHeight: "70vh",
              background: "#eff5ff",
              borderRadius: 28,
              margin: 20,
            },
          }),
        ],
      }),
    );
  return null;
}
export { renderPublicRoute };
