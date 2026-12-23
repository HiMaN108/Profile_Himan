"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Crown, Trophy } from "lucide-react";
import { HZ, type Score } from "@/game/arena/battle";

export const clock = (seconds: number) =>
  Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");

export function Leaderboard() {
  const [rows, setRows] = useState<Score[] | null>(null);
  const [error, setError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const ac = new AbortController();
    fetch("/api/leaderboard", { signal: ac.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!ac.signal.aborted) setRows(data.scores);
      })
      .catch(() => {
        if (!ac.signal.aborted) setError(true);
      });
    return () => ac.abort();
  }, [refresh]);
  return (
    <>
      <p className="arena-caption">
        <Trophy size={17} /> Top 20 runs · Highest score wins
      </p>
      <h2>Leaderboard</h2>
      {error ? (
        <>
          <p>The leaderboard is offline. You can still play.</p>
          <button
            onClick={() => {
              setError(false);
              setRefresh((n) => n + 1);
            }}
          >
            Try again
          </button>
        </>
      ) : rows === null ? (
        <p>Loading rankings…</p>
      ) : !rows.length ? (
        <p>No scores yet. Defeat at least one enemy and post your run to claim the first spot.</p>
      ) : (
        <table aria-label="Top island runs">
          <thead>
            <tr>
              <th>#</th>
              <th>Player</th>
              <th>Time</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>
                  {row.name}{" "}
                  {row.outcome === "victory" && (
                    <Crown className="inline" aria-label="Boss defeated" size={16} />
                  )}
                  {row.company && <small>{row.company}</small>}
                </td>
                <td>{clock(row.ticks / HZ)}</td>
                <td>{row.points.toLocaleString("en-US")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="arena-note">Faster runs break ties. A crown marks a victory over Crownclaw.</p>
    </>
  );
}

export function PublishRun({ inputs, onSaved }: { inputs: string; onSaved: () => void }) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const fields = new FormData(event.currentTarget);
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fields.get("name"), company: fields.get("company"), inputs }),
      });
      const data = await response.json();
      if (response.ok) onSaved();
      else setError(data.error || "Could not post this run.");
    } catch {
      setError("Could not reach the leaderboard. Try again.");
    } finally {
      setSending(false);
    }
  }
  return (
    <form onSubmit={send}>
      <p className="arena-note">Posting shares your display name, optional company and result publicly.</p>
      <div className="arena-fields">
        <label>
          Display name
          <input required name="name" autoComplete="off" maxLength={24} placeholder="Your nickname" />
        </label>
        <label>
          Company (optional)
          <input name="company" autoComplete="off" maxLength={48} placeholder="Company name" />
        </label>
      </div>
      {error && <p role="alert">{error}</p>}
      <button className="arena-primary" disabled={sending}>
        <Trophy size={18} />
        {sending ? "Saving…" : "Post score"}
      </button>
    </form>
  );
}
