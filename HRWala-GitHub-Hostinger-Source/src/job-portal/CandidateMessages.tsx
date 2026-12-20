import { compactApplicationStatusCopy } from "./application-status-copy";
import { isUnreadMessage, rememberReadMessages } from "./message-read-state";
import { loadDirectConversations } from "./direct-messages";
import { readConversationCache, storeConversationCache } from "./conversation-cache";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { supabase } from "../supabase";
import { loadRemoteApplications } from "./live-jobs";
import { loadMessages, sendMessage, subscribeMessages, type PortalMessage } from "./messages";
import { subscribeApplications, type JobApplication } from "./applications";
import { PREFS_UPDATED_EVENT, readCandidatePrefs, readEmployerPrefs } from "./dashboard-prefs";
import {
  loadProfilePhoto,
  storeProfilePhoto,
  profilePhotoUrl,
  dataUrlToFile,
} from "./profile-photo";
import { listEmployerProfiles } from "./live-employers";
import { evaluateMessagePolicy } from "./message-policy";
import "./candidate-messages.css";
import CompanyProfileDialog from "./CompanyProfileDialog";

type Props = {
  onOpenCandidateProfile?: (application: JobApplication) => void;
  mode?: "candidate" | "employer";
  applications?: JobApplication[];
  active?: boolean;
};

type Conversation = {
  key: string;
  application: JobApplication;
  applicationIds: string[];
  replyApplicationId: string;
  messages: PortalMessage[];
  latest: PortalMessage;
};

function formatMessageTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function CandidateMessages({
  onOpenCandidateProfile,
  mode = "candidate",
  applications: suppliedApplications,
  active = true,
}: Props) {
  const [cached] = useState(() => readConversationCache(mode));
  const [applications, setApplications] = useState<JobApplication[]>(
    suppliedApplications?.length ? suppliedApplications : cached?.applications || [],
  );
  const [messages, setMessages] = useState<PortalMessage[]>(cached?.messages || []);
  const [userId, setUserId] = useState(cached?.userId || "");
  const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>(() =>
    new URLSearchParams(window.location.search).get("conversation"),
  );
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(!cached);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [photoMap, setPhotoMap] = useState<Record<string, string>>({});
  const [companyProfile, setCompanyProfile] = useState<JobApplication | null>(null);
  const [enterToSend, setEnterToSend] = useState(() =>
    mode === "candidate" ? readCandidatePrefs().enterToSend : readEmployerPrefs().enterToSend,
  );
  const sendingRef = useRef(false);
  const bubbleList = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncPrefs = () => {
      setEnterToSend(
        mode === "candidate" ? readCandidatePrefs().enterToSend : readEmployerPrefs().enterToSend,
      );
    };
    syncPrefs();
    window.addEventListener(PREFS_UPDATED_EVENT, syncPrefs);
    return () => window.removeEventListener(PREFS_UPDATED_EVENT, syncPrefs);
  }, [mode]);
  const knownMessageIds = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (suppliedApplications)
      setApplications((current) => [
        ...suppliedApplications,
        ...current.filter((application) => application.id.startsWith("direct:")),
      ]);
  }, [suppliedApplications]);

  useEffect(() => {
    let active = true;
    async function loadAvatars() {
      const next: Record<string, string> = {};
      if (mode === "employer") {
        for (const app of applications) {
          const direct = app.avatarUrl || app.profile?.photoUrl || "";
          if (direct) {
            next[app.id] = direct;
            const file = dataUrlToFile(direct, "candidate-avatar");
            if (file && userId && app.candidateId)
              void storeProfilePhoto(
                `conversation-candidate:${userId}:${app.candidateId}`,
                file,
              ).catch(() => {});
          }
        }
        if (active) setPhotoMap((current) => ({ ...current, ...next }));
        await Promise.all(
          applications.map(async (app) => {
            if (next[app.id] || !app.candidateId || !userId) return;
            const photo = await loadProfilePhoto(
              `conversation-candidate:${userId}:${app.candidateId}`,
            ).catch(() => undefined);
            if (photo) {
              next[app.id] = await profilePhotoUrl(photo);
              if (active) setPhotoMap((current) => ({ ...current, [app.id]: next[app.id] }));
            }
          }),
        );
        const missing = applications.filter((app) => !next[app.id] && app.candidateId);
        const ids = Array.from(new Set(missing.map((app) => app.candidateId!)));
        const batches: string[][] = [];
        for (let index = 0; index < ids.length; index += 5)
          batches.push(ids.slice(index, index + 5));
        let cursor = 0;
        await Promise.allSettled(
          Array.from({ length: Math.min(3, batches.length) }, async () => {
            while (active && cursor < batches.length) {
              const batch = batches[cursor++];
              const { data, error } = await supabase
                .from("hrwala_employee_directory")
                .select("id,photo_data")
                .in("id", batch)
                .abortSignal(AbortSignal.timeout(30000));
              if (!error && data && active) {
                const byId = new Map(
                  data
                    .filter((row) => row.photo_data)
                    .map((row) => [row.id, String(row.photo_data)]),
                );
                for (const [id, photo] of byId) {
                  const file = dataUrlToFile(photo, "candidate-avatar");
                  if (file && userId)
                    void storeProfilePhoto(`conversation-candidate:${userId}:${id}`, file).catch(
                      () => {},
                    );
                }
                for (const app of missing) {
                  const photo = byId.get(app.candidateId!);
                  if (photo) next[app.id] = photo;
                }
                setPhotoMap((current) => ({ ...current, ...next }));
              }
            }
          }),
        );
      } else {
        try {
          // Restore the small avatar from device storage before waiting for the directory.
          await Promise.all(
            applications.map(async (app) => {
              const key = `conversation-logo:${userId}:${app.id}`;
              const cached = await loadProfilePhoto(key).catch(() => undefined);
              if (cached) next[app.id] = await profilePhotoUrl(cached);
            }),
          );
          if (active) setPhotoMap((current) => ({ ...current, ...next }));
          const directory = await listEmployerProfiles();
          const byId = new Map(directory.map((profile) => [profile.id, profile.logoUrl]));
          const byCompany = new Map(
            directory
              .filter((profile) => profile.logoUrl)
              .map((profile) => [profile.companyName.trim().toLowerCase(), profile.logoUrl]),
          );
          for (const app of applications) {
            const employerId = messages.find(
              (message) => message.applicationId === app.id && message.senderId !== userId,
            )?.senderId;
            const remoteLogo =
              (employerId ? byId.get(employerId) : "") ||
              byCompany.get(app.companyName.trim().toLowerCase());
            if (remoteLogo) {
              next[app.id] = remoteLogo;
              if (remoteLogo.startsWith("data:")) {
                const logoFile = dataUrlToFile(remoteLogo, "employer-logo");
                if (logoFile)
                  void storeProfilePhoto(`conversation-logo:${userId}:${app.id}`, logoFile).catch(
                    () => {},
                  );
              } else {
                void fetch(remoteLogo)
                  .then((response) => response.blob())
                  .then((blob) =>
                    storeProfilePhoto(
                      `conversation-logo:${userId}:${app.id}`,
                      new File([blob], "employer-logo", { type: blob.type }),
                    ),
                  )
                  .catch(() => {
                    /* The current avatar still renders if device caching is unavailable. */
                  });
              }
            }
          }
          const employerDraft = JSON.parse(localStorage.getItem("hrwala-employer-draft") || "{}");
          const employerEmail =
            typeof employerDraft?.email === "string" ? employerDraft.email.toLowerCase() : "";
          const employerName =
            typeof employerDraft?.companyName === "string"
              ? employerDraft.companyName.trim().toLowerCase()
              : "";
          const logoBlob = await loadProfilePhoto(
            `employer-logo:${employerEmail || "default"}`,
          ).catch(() => undefined);
          const localLogo = logoBlob ? await profilePhotoUrl(logoBlob).catch(() => "") : "";
          if (localLogo) {
            for (const app of applications) {
              if (
                !next[app.id] &&
                employerName &&
                app.companyName.trim().toLowerCase() === employerName
              ) {
                next[app.id] = localLogo;
              }
            }
          }
        } catch {}
      }
      if (active) setPhotoMap((current) => ({ ...current, ...next }));
    }
    if (applications.length) void loadAvatars();
    return () => {
      active = false;
    };
  }, [applications, mode === "candidate" ? messages : null, mode, userId]);

  useEffect(() => {
    let active = true;
    let version = 0;

    async function refresh() {
      const request = ++version;
      try {
        setError("");
        const [{ data, error: userError }, jobApplications, directConversations] =
          await Promise.all([
            supabase.auth.getSession(),
            loadRemoteApplications(),
            loadDirectConversations(),
          ]);
        if (userError || !data.session?.user)
          throw new Error("Please sign in again to view messages.");
        if (!active || request !== version) return;
        setUserId(data.session.user.id);
        const loadedApplications = [...jobApplications, ...directConversations];
        setApplications(loadedApplications);
        const loadedMessages = await loadMessages(loadedApplications.map((app) => app.id));
        if (active && request === version) {
          const currentIds = new Set(loadedMessages.map((message) => message.id));
          const previousIds = knownMessageIds.current;
          knownMessageIds.current = currentIds;
          setMessages(loadedMessages);
        }
      } catch (reason) {
        if (active && request === version) {
          setError(reason instanceof Error ? reason.message : "Messages could not be loaded.");
        }
      } finally {
        if (active && request === version) setLoading(false);
      }
    }

    void refresh();
    const unsubscribe = subscribeMessages(() => void refresh());
    const unsubscribeApps = subscribeApplications(() => void refresh());
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      unsubscribe();
      unsubscribeApps();
      window.removeEventListener("focus", onFocus);
    };
  }, [mode]);

  useEffect(() => {
    if (!loading) storeConversationCache(mode, userId, applications, messages);
  }, [mode, userId, applications, messages, loading]);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session || (userId && session.user.id !== userId)) {
        setApplications([]);
        setMessages([]);
        setPhotoMap({});
        setUserId("");
      }
    });
    return () => data.subscription.unsubscribe();
  }, [userId]);

  const conversations = useMemo<Conversation[]>(() => {
    const groups = new Map<
      string,
      { application: JobApplication; applicationIds: Set<string>; messages: PortalMessage[] }
    >();
    for (const application of applications) {
      const thread = messages.filter((message) => message.applicationId === application.id);
      if (!thread.length) continue;
      const otherParty = thread.find((message) => message.senderId !== userId)?.senderId;
      const identity =
        mode === "candidate"
          ? otherParty ||
            (application.companyName.trim()
              ? `company:${application.companyName.trim().toLowerCase()}`
              : application.id)
          : application.candidateId ||
            (application.candidateEmail.trim()
              ? `email:${application.candidateEmail.trim().toLowerCase()}`
              : application.id);
      const key = `${mode}:${identity}`;
      const current = groups.get(key) || {
        application,
        applicationIds: new Set<string>(),
        messages: [],
      };
      current.applicationIds.add(application.id);
      current.messages.push(...thread);
      groups.set(key, current);
    }
    return [...groups.entries()]
      .map(([key, group]) => {
        const ordered = group.messages.sort(
          (a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
        );
        const latest = ordered[ordered.length - 1];
        const latestApplication =
          applications.find((application) => application.id === latest.applicationId) ||
          group.application;
        return {
          key,
          application: latestApplication,
          applicationIds: [...group.applicationIds],
          replyApplicationId: latest.applicationId,
          messages: ordered,
          latest,
        };
      })
      .sort((a, b) => b.latest.createdAt.localeCompare(a.latest.createdAt));
  }, [applications, messages, mode, userId]);

  useEffect(() => {
    if (loading) return;
    const selectedConversation = conversations.find(
      (item) =>
        item.key === selectedApplicationId ||
        item.applicationIds.includes(selectedApplicationId || ""),
    );
    if (selectedConversation) {
      if (selectedConversation.key !== selectedApplicationId)
        setSelectedApplicationId(selectedConversation.key);
      return;
    }
    setSelectedApplicationId(conversations[0]?.key || null);
  }, [conversations, selectedApplicationId, loading]);

  const selected =
    conversations.find(
      (item) =>
        item.key === selectedApplicationId ||
        item.applicationIds.includes(selectedApplicationId || ""),
    ) || null;
  const [readMessages, setReadMessages] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem("hrwala-read-messages") || "{}") as Record<
        string,
        string
      >;
    } catch {
      return {};
    }
  });

  useEffect(() => {
    if (!active || !selected?.latest || !userId) return;
    const keys = [selected.key, ...selected.applicationIds];
    rememberReadMessages(userId, selected.messages);
    if (keys.every((key) => (readMessages[key] || "") >= selected.latest.createdAt)) {
      const unread = conversations.some((conversation) =>
        conversation.messages.some((message) => isUnreadMessage(message, userId, readMessages)),
      );
      window.dispatchEvent(new CustomEvent("hrwala-messages-read", { detail: { mode, unread } }));
      return;
    }
    let stored: Record<string, string> = {};
    try {
      stored = JSON.parse(localStorage.getItem("hrwala-read-messages") || "{}");
    } catch {}
    const next = { ...stored, ...readMessages };
    for (const key of keys)
      next[key] = [stored[key] || "", readMessages[key] || "", selected.latest.createdAt]
        .sort()
        .at(-1)!;
    localStorage.setItem("hrwala-read-messages", JSON.stringify(next));
    setReadMessages(next);
    const unread = conversations.some((conversation) =>
      conversation.messages.some((message) => isUnreadMessage(message, userId, next)),
    );
    window.dispatchEvent(new CustomEvent("hrwala-messages-read", { detail: { mode, unread } }));
  }, [active, readMessages, selected, userId, conversations, mode]);

  useEffect(() => {
    const list = bubbleList.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [selectedApplicationId, selected?.latest?.id]);

  async function sendCurrentReply() {
    if (!selected || sendingRef.current || !reply.trim()) return;
    sendingRef.current = true;
    setSending(true);
    setError("");
    try {
      const created = await sendMessage(selected.replyApplicationId, reply);
      setMessages((current) => [...current.filter((item) => item.id !== created.id), created]);
      setReply("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your message could not be sent.");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  async function submitReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await sendCurrentReply();
  }

  const heading = mode === "candidate" ? "Employer Conversations" : "Candidate Conversations";

  function renderAvatar(application: JobApplication, name: string, size: "sm" | "lg" = "sm") {
    const src =
      photoMap[application.id] ||
      (mode === "employer" ? application.avatarUrl || application.profile?.photoUrl : "");
    const initials =
      name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase() || "HR";
    return src ? (
      <img className={`candidate-message-avatar is-${size}`} src={src} alt={`${name} profile`} />
    ) : (
      <span className={`candidate-message-initials is-${size}`} aria-hidden="true">
        {initials}
      </span>
    );
  }

  return (
    <section className="candidate-messages" aria-label={heading}>
      {companyProfile && (
        <CompanyProfileDialog
          jobId={companyProfile.jobId}
          fallback={{ companyName: companyProfile.companyName, city: companyProfile.jobLocation }}
          onClose={() => setCompanyProfile(null)}
        />
      )}
      <h2>{heading}</h2>
      <div className="candidate-messages-divider" />

      {loading ? (
        <div
          className="candidate-conversations-placeholder"
          aria-busy="true"
          aria-label="Conversations"
        >
          {[0, 1, 2].map((row) => (
            <div key={row}>
              <span />
              <span />
            </div>
          ))}
        </div>
      ) : conversations.length === 0 ? (
        <div className="candidate-messages-empty">
          <h3>No messages yet</h3>
          <p>
            {mode === "employer"
              ? "Open a candidate profile and select Message Candidate to start a conversation."
              : "Messages from employers will appear here."}
          </p>
        </div>
      ) : (
        <div className="candidate-messages-workspace">
          <div className="candidate-message-list" aria-label="Conversations">
            {conversations.map(({ key, application, latest, messages: threadMessages }) => {
              const unread = threadMessages.some((message) =>
                isUnreadMessage(message, userId, readMessages),
              );
              const latestPolicy = latest ? evaluateMessagePolicy(latest.body) : null;
              return (
                <button
                  type="button"
                  className={`candidate-message-row${selectedApplicationId === key ? " is-open" : ""}${unread ? " is-unread" : ""}`}
                  key={key}
                  onClick={() => setSelectedApplicationId(key)}
                >
                  <span className="candidate-message-row-main">
                    {renderAvatar(
                      application,
                      mode === "candidate" ? application.companyName : application.candidateName,
                      "sm",
                    )}
                    <span className="candidate-message-row-text">
                      <strong>
                        {mode === "candidate" ? application.companyName : application.candidateName}
                        {unread && (
                          <span className="conversation-unread-dot" aria-label="Unread messages" />
                        )}
                      </strong>
                      <small>{application.jobTitle}</small>
                      {latestPolicy?.blocked ? (
                        <span className="candidate-message-preview is-policy-blocked">
                          Message hidden &mdash; against our policies
                        </span>
                      ) : (
                        <span className="candidate-message-preview">{latest?.body}</span>
                      )}
                    </span>
                  </span>
                  <span className="candidate-message-meta">
                    <time dateTime={latest?.createdAt}>
                      {latest ? formatMessageTime(latest.createdAt) : ""}
                    </time>
                    {unread ? <span className="candidate-message-unread">New</span> : null}
                  </span>
                </button>
              );
            })}
          </div>

          {selected ? (
            <div className="candidate-conversation-panel">
              <div className="candidate-message-thread">
                <header>
                  {renderAvatar(
                    selected.application,
                    mode === "candidate"
                      ? selected.application.companyName
                      : selected.application.candidateName,
                    "lg",
                  )}
                  <div>
                    <h3>
                      {mode === "employer" && onOpenCandidateProfile ? (
                        <button
                          type="button"
                          className="candidate-chat-profile-link"
                          onClick={() =>
                            onOpenCandidateProfile({
                              ...selected.application,
                              avatarUrl:
                                photoMap[selected.application.id] || selected.application.avatarUrl,
                            })
                          }
                          aria-label={`Open ${selected.application.candidateName} profile`}
                        >
                          {selected.application.candidateName}
                        </button>
                      ) : mode === "candidate" ? (
                        <button
                          type="button"
                          className="candidate-chat-profile-link"
                          onClick={() => setCompanyProfile(selected.application)}
                          aria-label={`Open ${selected.application.companyName} company profile`}
                        >
                          {selected.application.companyName}
                        </button>
                      ) : (
                        selected.application.candidateName
                      )}
                    </h3>
                    <p>{selected.application.jobTitle}</p>
                  </div>
                </header>
                <div ref={bubbleList} className="candidate-message-bubbles" aria-live="polite">
                  {selected.messages.map((message) => {
                    const mine = message.senderId === userId;
                    const policy = evaluateMessagePolicy(message.body);
                    return (
                      <div
                        className={`candidate-message-bubble${mine ? " is-mine" : ""}${policy.blocked ? " is-policy-blocked" : ""}${message.applicationStatus ? " is-status-update" : ""}`}
                        key={message.id}
                      >
                        {message.applicationStatus && (
                          <span className="candidate-status-message-label">
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              aria-hidden="true"
                            >
                              <path d="m5 12 4 4L19 6" />
                            </svg>
                            Application update &middot; {message.applicationStatus}
                          </span>
                        )}
                        {policy.blocked ? (
                          <>
                            <p className="candidate-message-blurred" aria-hidden="true">
                              {policy.blurredMask}
                            </p>
                            <div className="candidate-message-policy-alert" role="status">
                              <strong>This message is against our policies.</strong>
                              <span>{policy.reason}</span>
                              <span className="candidate-message-policy-links">
                                View{" "}
                                <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">
                                  Privacy Policy
                                </a>{" "}
                                &middot;{" "}
                                <a href="/terms" target="_blank" rel="noopener noreferrer">
                                  Terms &amp; Conditions
                                </a>
                              </span>
                            </div>
                          </>
                        ) : message.applicationStatus ? (
                          <div className="candidate-status-copy">
                            {compactApplicationStatusCopy(message.body)
                              .split("\n")
                              .filter(Boolean)
                              .map((line, index) => (
                                <p
                                  key={index}
                                  className={
                                    /^Best regards/i.test(line)
                                      ? "candidate-status-signature"
                                      : index === 0
                                        ? "candidate-status-greeting"
                                        : undefined
                                  }
                                >
                                  {line}
                                </p>
                              ))}
                          </div>
                        ) : (
                          <p>{message.body}</p>
                        )}
                        <time dateTime={message.createdAt}>
                          {formatMessageTime(message.createdAt)}
                        </time>
                      </div>
                    );
                  })}
                </div>
                <form className="candidate-message-reply" onSubmit={submitReply}>
                  <textarea
                    aria-label="Write a reply"
                    value={reply}
                    maxLength={5000}
                    rows={1}
                    placeholder={
                      enterToSend ? "Write a message... (Enter to send)" : "Write a message..."
                    }
                    onChange={(event) => setReply(event.target.value)}
                    onKeyDown={(event) => {
                      if (
                        enterToSend &&
                        event.key === "Enter" &&
                        !event.shiftKey &&
                        !event.nativeEvent.isComposing
                      ) {
                        event.preventDefault();
                        void sendCurrentReply();
                      }
                    }}
                  />
                  <button type="submit" disabled={sending || !reply.trim()}>
                    {sending ? "Sending..." : "Send"}
                  </button>
                </form>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {selected && (
        <div className="candidate-message-policy-bar">
          <span>
            Keep communication on HRwala. Sharing phone/WhatsApp numbers or emails is blurred
            automatically &mdash;{" "}
          </span>
          <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">
            Privacy Policy
          </a>{" "}
          &middot;{" "}
          <a href="/terms" target="_blank" rel="noopener noreferrer">
            Terms &amp; Conditions
          </a>
        </div>
      )}

      {error ? (
        <p className="candidate-messages-error" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
