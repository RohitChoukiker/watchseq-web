"use client";

import { FormEvent, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { Icon } from "@/components/icons";
import { apiFetch } from "@/lib/api";

export default function AccountPage() {
  const { user, deleteAccount } = useAuth();
  const [showDelete, setShowDelete] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState<"download" | "delete" | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function downloadData() {
    setBusy("download");
    setError("");
    setMessage("");
    try {
      const data = await apiFetch<Record<string, unknown>>("/auth/me/export");
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `watchseq-data-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
      setMessage("Your data export has been downloaded.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not download your data.");
    } finally {
      setBusy(null);
    }
  }

  async function confirmDeletion(event: FormEvent) {
    event.preventDefault();
    if (confirmation !== "DELETE" || !password) return;
    setBusy("delete");
    setError("");
    setMessage("");
    try {
      await deleteAccount(password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete your account.");
      setBusy(null);
    }
  }

  return <>
    <div>
      <p className="eyebrow">Account</p>
      <h1 className="display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
        Your data
      </h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Download everything associated with your account or permanently remove it.
      </p>
    </div>

    {error && <p className="mt-6 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
    {message && <p className="mt-6 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary" role="status">{message}</p>}

    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      <section className="card p-7 sm:p-8 lg:col-span-2">
        <p className="eyebrow">Current account</p>
        <dl className="mt-5 grid gap-5 sm:grid-cols-2">
          <div><dt className="text-xs uppercase tracking-wider text-muted-foreground">Email</dt><dd className="mt-2 break-all font-medium">{user?.email}</dd></div>
          <div><dt className="text-xs uppercase tracking-wider text-muted-foreground">Plan</dt><dd className="mt-2"><span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-primary">{user?.plan || "free"}</span></dd></div>
        </dl>
      </section>

      <section className="card p-7 sm:p-8">
        <span className="icon-box"><Icon name="file" className="size-5"/></span>
        <h2 className="display mt-5 text-2xl font-semibold">Download my data</h2>
        <p className="mt-3 leading-7 text-muted-foreground">
          Get your profile, monitors and event history, extractions, sessions,
          and billing records as one JSON file.
        </p>
        <button
          type="button"
          disabled={busy !== null}
          onClick={downloadData}
          className="btn-secondary mt-7"
        >
          {busy === "download" ? "Preparing export…" : "Download JSON"}
          {busy !== "download" && <Icon name="extract" className="size-4"/>}
        </button>
      </section>

      <section className="rounded-2xl border border-destructive/30 bg-destructive/[.055] p-7 sm:p-8">
        <span className="flex size-10 items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive">
          <Icon name="trash" className="size-5"/>
        </span>
        <h2 className="display mt-5 text-2xl font-semibold">Delete my account</h2>
        <p className="mt-3 leading-7 text-muted-foreground">
          Permanently deletes {user?.email}&apos;s monitors, history,
          extractions, sessions, and account. Active billing is cancelled first.
        </p>

        {!showDelete ? (
          <button
            type="button"
            className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full border border-destructive/40 px-5 text-sm font-semibold text-destructive hover:bg-destructive/10"
            onClick={() => { setShowDelete(true); setError(""); }}
          >
            Continue to deletion
          </button>
        ) : (
          <form onSubmit={confirmDeletion} className="mt-7 border-t border-destructive/20 pt-6">
            <label className="block">
              <span className="mb-2 block text-sm font-medium">
                Type DELETE to confirm
              </span>
              <input
                className="input"
                required
                autoComplete="off"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                placeholder="DELETE"
              />
            </label>
            <label className="mt-5 block">
              <span className="mb-2 block text-sm font-medium">
                Re-enter your current password
              </span>
              <input
                className="input"
                required
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              This action cannot be undone.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                className="btn-secondary"
                disabled={busy !== null}
                onClick={() => { setShowDelete(false); setPassword(""); setConfirmation(""); setError(""); }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy !== null || confirmation !== "DELETE" || !password}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-destructive px-5 text-sm font-semibold text-white hover:brightness-110"
              >
                {busy === "delete" ? "Deleting account…" : "Permanently delete"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  </>;
}
