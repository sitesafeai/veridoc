"use client";

import { useEffect, useMemo, useState } from "react";

type TabId = "overview" | "users" | "payments" | "security" | "settings";

function Spinner() {
  return (
    <div
      className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-200 border-t-emerald-600 dark:border-zinc-700 dark:border-t-emerald-400"
      role="status"
      aria-label="Loading"
    />
  );
}

const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "users", label: "Users" },
  { id: "payments", label: "Payments" },
  { id: "security", label: "Security" },
  { id: "settings", label: "System settings" },
];

export default function AdminPage() {
  const [tab, setTab] = useState<TabId>("overview");
  const [token, setToken] = useState("");
  const [authed, setAuthed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [kpis, setKpis] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);

  async function tryFetchAll() {
    setError(null);
    setLoading(true);
    try {
      const [k, u] = await Promise.all([
        fetch("/api/admin/kpis").then(async (r) => ({
          ok: r.ok,
          json: await r.json(),
        })),
        fetch("/api/admin/users").then(async (r) => ({
          ok: r.ok,
          json: await r.json(),
        })),
      ]);
      if (!k.ok || !u.ok) {
        setAuthed(false);
        setError("Admin access required.");
        return;
      }
      setKpis(k.json);
      setUsers(u.json.users ?? []);
      setAuthed(true);
    } catch {
      setError("Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void tryFetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (!res.ok) {
        setError("Invalid admin token.");
        setAuthed(false);
        return;
      }
      setToken("");
      await tryFetchAll();
    } catch {
      setError("Login failed.");
    } finally {
      setLoading(false);
    }
  }

  const content = useMemo(() => {
    if (tab === "overview") {
      return (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Classifications (7d)
            </p>
            <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {kpis?.classifications7d ?? "—"}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Classifications (24h)
            </p>
            <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {kpis?.classifications24h ?? "—"}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Users (first 50)
            </p>
            <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {users?.length ?? 0}
            </p>
          </div>
        </div>
      );
    }

    if (tab === "users") {
      return (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Users
            </h2>
            <p className="text-xs text-zinc-500">Showing up to 50</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-xs text-zinc-500 dark:border-zinc-800">
                  <th className="py-2 pr-4 font-medium">Email</th>
                  <th className="py-2 pr-4 font-medium">Created</th>
                  <th className="py-2 pr-4 font-medium">Last sign-in</th>
                  <th className="py-2 pr-4 font-medium">User ID</th>
                </tr>
              </thead>
              <tbody className="text-zinc-800 dark:text-zinc-200">
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-zinc-100 dark:border-zinc-900"
                  >
                    <td className="py-2 pr-4">{u.email ?? "—"}</td>
                    <td className="py-2 pr-4 tabular-nums">
                      {u.created_at ? new Date(u.created_at).toLocaleString() : "—"}
                    </td>
                    <td className="py-2 pr-4 tabular-nums">
                      {u.last_sign_in_at
                        ? new Date(u.last_sign_in_at).toLocaleString()
                        : "—"}
                    </td>
                    <td className="py-2 pr-4 font-mono text-xs">{u.id}</td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td className="py-6 text-sm text-zinc-500" colSpan={4}>
                      No users returned (or Supabase admin not configured).
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (tab === "payments") {
      return (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Payments
          </h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            No payment provider is wired yet. This section is a placeholder for
            Stripe (plans, invoices, MRR, failed charges) once connected.
          </p>
        </div>
      );
    }

    if (tab === "security") {
      return (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Security
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
            <li>
              - Admin access is protected by <span className="font-mono">ADMIN_TOKEN</span>{" "}
              (cookie-based, httpOnly).
            </li>
            <li>
              - Supabase server operations use{" "}
              <span className="font-mono">SUPABASE_SERVICE_ROLE_KEY</span>.
            </li>
          </ul>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          System settings
        </h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          MVP placeholder. Next: toggles for logging, rate limits, model
          selection, and feature flags.
        </p>
      </div>
    );
  }, [kpis, tab, users]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Admin dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Users, KPIs, and system controls.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void tryFetchAll()}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow-sm hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900"
        >
          {loading ? <Spinner /> : null}
          Refresh
        </button>
      </div>

      {!authed && (
        <form
          onSubmit={onLogin}
          className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
        >
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Admin access required
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Enter the admin token to continue.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="ADMIN_TOKEN"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
            <button
              type="submit"
              disabled={loading || !token.trim()}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {loading ? <Spinner /> : null}
              Enter
            </button>
          </div>
          {error && (
            <p
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-100"
              role="alert"
            >
              {error}
            </p>
          )}
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={
                active
                  ? "rounded-lg bg-zinc-200 px-3 py-1.5 text-sm font-medium text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50"
                  : "rounded-lg px-3 py-1.5 text-sm text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
              }
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {authed ? content : null}
    </div>
  );
}

