import { useEffect, useRef, useState } from "react";
import { supabase } from "../supabase";
import AuthCaptcha, { captchaEnabled } from "./AuthCaptcha";
import {
  adminRequest,
  checkPlatformAdmin,
  type AdminPage,
  type AdminUser,
  type AdminDetail,
} from "./admin-api";
import AdminUserPanel from "./AdminUserPanel";
import SiteHeader from "../SiteHeader";
import DashboardNavIcon from "./DashboardNavIcon";
import "./candidate-dashboard.css";
import "./admin-dashboard.css";
type Workspace = { nonce: string; user: AdminUser };
export default function AdminDashboard() {
  const [access, setAccess] = useState("loading"),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [token, setToken] = useState("");
  const [email, setEmail] = useState("adminhrwala@gmail.com"),
    [password, setPassword] = useState("");
  const [filter, setFilter] = useState("overview"),
    [search, setSearch] = useState(""),
    [page, setPage] = useState(0),
    [data, setData] = useState<AdminPage | null>(null),
    [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<AdminUser | null>(null),
    [detail, setDetail] = useState<AdminDetail | null>(null),
    [audit, setAudit] = useState<Record<string, unknown>[]>([]);
  const [workspace, setWorkspace] = useState<Workspace | null>(null),
    [workspaceError, setWorkspaceError] = useState("");
  const frame = useRef<HTMLIFrameElement>(null),
    starting = useRef(""),
    activeWorkspace = useRef("");
  activeWorkspace.current = workspace?.nonce || "";
  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        if (active) setAccess("login");
        return;
      }
      try {
        const ok = await checkPlatformAdmin();
        if (active) setAccess(ok ? "allowed" : "denied");
      } catch (e) {
        if (active) {
          setAccess("denied");
          setError(String(e instanceof Error ? e.message : e));
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (access !== "allowed") return;
    let active = true;
    const timer = setTimeout(() => {
      setBusy(true);
      setError("");
      if (filter === "audit") {
        void adminRequest<{ entries: Record<string, unknown>[] }>("audit")
          .then((r) => {
            if (active) setAudit(r.entries);
          })
          .catch((e) => {
            if (active) setError(e.message);
          })
          .finally(() => {
            if (active) setBusy(false);
          });
        return;
      }
      void adminRequest<AdminPage>("users", {
        search,
        role: filter === "overview" ? "all" : filter,
        offset: page * 30,
        limit: 30,
      })
        .then((r) => {
          if (active) setData(r);
        })
        .catch((e) => {
          if (active) setError(e.message);
        })
        .finally(() => {
          if (active) setBusy(false);
        });
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [access, filter, search, page, revision]);
  async function loadDetail(user: AdminUser) {
    setSelected(user);
    setDetail(null);
    setError("");
    try {
      setDetail(await adminRequest<AdminDetail>("detail", { target: user.id }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Account could not be loaded.");
    }
  }
  async function closeWorkspace() {
    if (!workspace) return;
    const nonce = workspace.nonce;
    activeWorkspace.current = "";
    setWorkspace(null);
    starting.current = "";
    try {
      await adminRequest("end_session", { sessionKey: nonce });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Session cleanup failed.");
    } finally {
      const prefix = `hrwala-admin-workspace:${nonce}:`;
      Object.keys(sessionStorage)
        .filter((k) => k.startsWith(prefix))
        .forEach((k) => sessionStorage.removeItem(k));
      setRevision((v) => v + 1);
    }
  }
  useEffect(() => {
    if (!workspace) return;
    const receive = async (event: MessageEvent) => {
      if (
        event.origin !== location.origin ||
        event.source !== frame.current?.contentWindow ||
        event.data?.nonce !== workspace.nonce
      )
        return;
      try {
        if (event.data.type === "HRWALA_ADMIN_READY" && starting.current !== workspace.nonce) {
          starting.current = workspace.nonce;
          const result = await adminRequest<Record<string, unknown>>("start_session", {
            target: workspace.user.id,
            sessionKey: workspace.nonce,
          });
          frame.current?.contentWindow?.postMessage(
            { type: "HRWALA_ADMIN_START", nonce: workspace.nonce, ...result },
            location.origin,
          );
        } else if (event.data.type === "HRWALA_ADMIN_STARTED") {
          await adminRequest("confirm_session", {
            target: workspace.user.id,
            sessionKey: workspace.nonce,
            targetToken: event.data.targetToken,
          });
          if (activeWorkspace.current !== workspace.nonce)
            await adminRequest("end_session", { sessionKey: workspace.nonce });
        } else if (event.data.type === "HRWALA_ADMIN_ERROR")
          setWorkspaceError("The user dashboard could not be opened. Close and retry.");
      } catch (e) {
        setWorkspaceError(e instanceof Error ? e.message : "Dashboard unavailable.");
      }
    };
    window.addEventListener("message", receive);
    const timer = setTimeout(() => void closeWorkspace(), 15 * 60 * 1000);
    return () => {
      window.removeEventListener("message", receive);
      clearTimeout(timer);
    };
  }, [workspace]);
  async function login(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
        options: { captchaToken: token },
      });
      if (error) throw error;
      if (!(await checkPlatformAdmin()))
        throw Error("This account does not have administrator access.");
      setPassword("");
      setAccess("allowed");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed.");
    } finally {
      setBusy(false);
    }
  }
  const signOut = async () => {
    await supabase.auth.signOut({ scope: "local" });
    setAccess("login");
    setData(null);
    setDetail(null);
    setSelected(null);
  };
  if (access === "loading")
    return <main className="admin-auth">Checking administrator access...</main>;
  if (access !== "allowed")
    return (
      <main className="admin-auth">
        <form onSubmit={login}>
          <a href="/">
            HRwala<span>.net</span>
          </a>
          <h1>Admin Dashboard</h1>
          {access === "denied" ? (
            <>
              <p>This account cannot access administrator tools.</p>
              <button type="button" onClick={() => void signOut()}>
                Use admin account
              </button>
            </>
          ) : (
            <>
              <p>Sign in with your administrator account.</p>
              <label>
                Email address
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              <AuthCaptcha onToken={setToken} />
              <button disabled={busy || (captchaEnabled && !token)}>
                {busy ? "Signing in..." : "Log in"}
              </button>
            </>
          )}
          {error && <p role="alert">{error}</p>}
        </form>
      </main>
    );
  return (
    <div className="admin-dashboard-page">
      <div className="design-page dashboard-shared-header">
        <SiteHeader logoSrc="/assets/portal-account/dashboard-logo.png" />
      </div>
      <div className="platform-admin dashboard-shell">
        <aside className="admin-sidebar">
          <h1>Admin Dashboard</h1>
          <nav aria-label="Admin navigation">
            {[
              ["overview", "Overview"],
              ["all", "All registered users"],
              ["employer", "Employers"],
              ["candidate", "Employees"],
              ["audit", "Activity log"],
            ].map(([key, text]) => (
              <button
                key={key}
                className={filter === key ? "active" : ""}
                onClick={() => {
                  setFilter(key);
                  setPage(0);
                  setSelected(null);
                  setDetail(null);
                }}
              >
                <DashboardNavIcon
                  item={
                    (
                      {
                        overview: "Jobs",
                        all: "My Communities",
                        employer: "Company Profile",
                        candidate: "Profile",
                        audit: "CV",
                      } as Record<string, string>
                    )[key]
                  }
                />
                <span>{text}</span>
              </button>
            ))}
          </nav>
          <button className="admin-text-button" onClick={() => void signOut()}>
            Sign out
          </button>
        </aside>
        <main>
          <header>
            <div>
              <h2>
                {selected
                  ? "Account details"
                  : filter === "audit"
                    ? "Activity log"
                    : filter === "employer"
                      ? "Employers"
                      : filter === "candidate"
                        ? "Employees"
                        : filter === "overview"
                          ? "Overview"
                          : "All Registered Users"}
              </h2>
            </div>
            <button
              className="admin-secondary"
              onClick={() => {
                setRevision((v) => v + 1);
                if (selected) void loadDetail(selected);
              }}
            >
              Refresh
            </button>
          </header>
          {error && (
            <div className="admin-notice" role="alert">
              <strong>Accounts could not be loaded</strong>
              <p>{error}</p>
              <button onClick={() => setRevision((v) => v + 1)}>Try again</button>
            </div>
          )}
          {!selected && data && (
            <div className="admin-stats">
              {[
                ["Total registered users", data.stats.total, "all"],
                ["Employers", data.stats.employers, "employer"],
                ["Employees", data.stats.employees, "candidate"],
                ["Pending profiles", data.stats.unassigned, "unassigned"],
              ].map(([text, count, key]) => (
                <button
                  key={String(key)}
                  onClick={() => {
                    setFilter(String(key));
                    setPage(0);
                  }}
                >
                  <span>{text}</span>
                  <strong>{count}</strong>
                </button>
              ))}
            </div>
          )}
          {selected ? (
            detail ? (
              <AdminUserPanel
                key={selected.id + detail.candidate?.updated_at + detail.employer?.updated_at}
                user={selected}
                detail={detail}
                onBack={() => {
                  setSelected(null);
                  setDetail(null);
                }}
                onRefresh={() => loadDetail(selected)}
                onOpenDashboard={() => {
                  setWorkspaceError("");
                  setWorkspace({ nonce: crypto.randomUUID(), user: selected });
                }}
              />
            ) : (
              <p role="status">{error ? "Use Refresh to retry." : "Loading account details..."}</p>
            )
          ) : filter === "audit" ? (
            <div className="admin-audit">
              {audit.map((entry, i) => (
                <article key={String(entry.id || i)}>
                  <strong>{String(entry.action)}</strong>
                  <time>{new Date(String(entry.created_at)).toLocaleString()}</time>
                  <p>Account: {String(entry.target_id || "Platform")}</p>
                </article>
              ))}
            </div>
          ) : (
            <>
              <div className="admin-list-tools">
                <label>
                  Search users
                  <input
                    type="search"
                    placeholder="Name, email or city"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(0);
                    }}
                  />
                </label>
                <p>
                  {data
                    ? `${data.count} accounts`
                    : busy
                      ? "Loading accounts..."
                      : "Accounts unavailable"}{" "}
                  {busy ? " / Updating..." : ""}
                </p>
              </div>
              <div className="admin-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Registered user</th>
                      <th>Account type</th>
                      <th>Registered</th>
                      <th>Profile</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.users.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <button className="admin-user-name" onClick={() => void loadDetail(user)}>
                            {user.name || "Unnamed account"}
                          </button>
                          <span>{user.email}</span>
                        </td>
                        <td>{user.role === "candidate" ? "Employee" : user.role}</td>
                        <td>{new Date(user.created_at).toLocaleDateString()}</td>
                        <td>{user.profile_complete ? "Available" : "Incomplete"}</td>
                        <td>
                          <button className="admin-secondary" onClick={() => void loadDetail(user)}>
                            View account
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!busy && data?.count === 0 && <p>No matching accounts.</p>}
              </div>
              <footer>
                <button disabled={busy || page === 0} onClick={() => setPage((v) => v - 1)}>
                  Previous
                </button>
                <span>Page {page + 1}</span>
                <button
                  disabled={busy || !data || (page + 1) * 30 >= data.count}
                  onClick={() => setPage((v) => v + 1)}
                >
                  Next
                </button>
              </footer>
            </>
          )}
        </main>
        {workspace && (
          <section className="admin-workspace" aria-label="User dashboard">
            <header>
              <div>
                <strong>{workspace.user.name} - user dashboard</strong>
                <p>
                  Changes save to this user's account. Your administrator session stays separate.
                </p>
              </div>
              <button onClick={() => void closeWorkspace()}>Close dashboard</button>
            </header>
            {workspaceError && <p role="alert">{workspaceError}</p>}
            <iframe
              ref={frame}
              title="Editable user dashboard"
              name={"hrwala-admin-workspace:" + workspace.nonce}
              src="/admin-session"
            />
          </section>
        )}
      </div>
    </div>
  );
}
