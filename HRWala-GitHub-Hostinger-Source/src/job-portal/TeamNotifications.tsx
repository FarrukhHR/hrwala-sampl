import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../supabase";
import { playNotificationSound } from "./notifications";
import "./team-notifications.css";
export type TeamNotice = {
  id: string;
  title: string;
  message: string;
  created_at: string;
  read_at: string | null;
  deleted_at: string | null;
};
export function useTeamNotifications(role: "candidate" | "employer") {
  const [items, setItems] = useState<TeamNotice[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const user = useRef("");
  const known = useRef<Set<string> | null>(null);
  const refresh = useCallback(async () => {
    if (!user.current) return;
    const { data, error } = await supabase
      .from("hrwala_profile_notices")
      .select("id,title,message,created_at,read_at,deleted_at")
      .eq("user_id", user.current)
      .is("deleted_at", null)
      .order("created_at", { ascending: false });
    if (error) {
      setError("Notifications could not be loaded. Please try again.");
      setLoading(false);
      return;
    }
    const rows = (data || []) as TeamNotice[];
    let played: string[] = [];
    try {
      played = JSON.parse(
        localStorage.getItem(`hrwala-team-notice-sounds:${user.current}`) || "[]",
      );
    } catch {}
    const fresh = rows.filter(
      (row) =>
        !row.read_at && !played.includes(row.id) && (!known.current || !known.current.has(row.id)),
    );
    if (fresh.length) {
      void playNotificationSound(role, "team");
      try {
        localStorage.setItem(
          `hrwala-team-notice-sounds:${user.current}`,
          JSON.stringify([...new Set([...played, ...fresh.map((row) => row.id)])].slice(-500)),
        );
      } catch {}
    }
    known.current = new Set(rows.map((row) => row.id));
    setItems(rows);
    setError("");
    setLoading(false);
  }, [role]);
  useEffect(() => {
    let active = true;
    let channel: ReturnType<typeof supabase.channel> | undefined;
    void supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      user.current = data.session?.user.id || "";
      if (!user.current) {
        setLoading(false);
        return;
      }
      await refresh();
      if (!active) return;
      channel = supabase
        .channel(`team-notices-${role}-${crypto.randomUUID()}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "hrwala_profile_notices",
            filter: `user_id=eq.${user.current}`,
          },
          () => void refresh(),
        )
        .subscribe();
    });
    const poll = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 30000);
    const focus = () => void refresh();
    window.addEventListener("focus", focus);
    return () => {
      active = false;
      window.clearInterval(poll);
      window.removeEventListener("focus", focus);
      if (channel) void supabase.removeChannel(channel);
    };
  }, [refresh, role]);
  const markRead = async (id: string) => {
    const stamp = new Date().toISOString();
    const { error } = await supabase
      .from("hrwala_profile_notices")
      .update({ read_at: stamp })
      .eq("id", id)
      .eq("user_id", user.current);
    if (!error)
      setItems((current) =>
        current.map((row) => (row.id === id ? { ...row, read_at: stamp } : row)),
      );
  };
  const remove = async (id: string) => {
    const { error } = await supabase
      .from("hrwala_profile_notices")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", user.current);
    if (error) throw new Error("Notification could not be deleted. Please try again.");
    setItems((current) => current.filter((row) => row.id !== id));
  };
  return {
    items,
    error,
    loading,
    refresh,
    markRead,
    remove,
    unread: items.some((row) => !row.read_at),
  };
}
export default function TeamNotifications({
  feed,
}: {
  feed: ReturnType<typeof useTeamNotifications>;
}) {
  const [selected, setSelected] = useState<TeamNotice | null>(null);
  const [removing, setRemoving] = useState<string[]>([]);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (selected) dialog.current?.showModal();
  }, [selected]);
  return (
    <section className="team-notifications">
      <header>
        <h2>Notifications</h2>
      </header>
      {feed.loading ? (
        <p role="status">Loading notifications...</p>
      ) : feed.error ? (
        <p role="alert">
          {feed.error} <button onClick={() => void feed.refresh()}>Try again</button>
        </p>
      ) : !feed.items.length ? (
        <div className="team-notice-empty">You have no notifications.</div>
      ) : (
        <div className="team-notice-list">
          {feed.items.map((row) => (
            <article
              key={row.id}
              className={`team-notice-row${removing.includes(row.id) ? " is-removing" : ""}`}
            >
              <button
                className="team-notice-open"
                onClick={() => {
                  setSelected(row);
                  if (!row.read_at) void feed.markRead(row.id);
                }}
              >
                <img src="/assets/portal-account/dashboard-logo.png" alt="HRwala" />
                <span>
                  <strong>
                    {row.title || "Profile update"}
                    {!row.read_at && (
                      <i className="dashboard-nav-dot" aria-label="Unread notification" />
                    )}
                  </strong>
                  <small>
                    {new Date(row.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </small>
                  <p>{row.message}</p>
                </span>
              </button>
              <button
                className="team-notice-delete"
                disabled={removing.includes(row.id)}
                aria-label={`Delete ${row.title || "notification"}`}
                onClick={async () => {
                  setError("");
                  setRemoving((current) => [...current, row.id]);
                  try {
                    await new Promise((resolve) => setTimeout(resolve, 220));
                    await feed.remove(row.id);
                  } catch (reason) {
                    setError(reason instanceof Error ? reason.message : "Delete failed.");
                    setRemoving((current) => current.filter((id) => id !== row.id));
                  }
                }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />
                </svg>
              </button>
            </article>
          ))}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      <dialog ref={dialog} className="team-notice-dialog" onClose={() => setSelected(null)}>
        <header>
          <button aria-label="Close notification" onClick={() => dialog.current?.close()}>
            ×
          </button>
        </header>
        <h2>{selected?.title || "Profile update"}</h2>
        <div>
          {selected?.message
            .split(/\n\s*\n/)
            .map((block, index) =>
              /^#{1,3}\s/.test(block) ? (
                <h3 key={index}>{block.replace(/^#{1,3}\s+/, "")}</h3>
              ) : (
                <p key={index}>{block}</p>
              ),
            )}
        </div>
        <button className="team-notice-close" onClick={() => dialog.current?.close()}>
          Close
        </button>
      </dialog>
    </section>
  );
}
