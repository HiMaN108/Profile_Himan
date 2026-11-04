"use client";

import { Eye } from "lucide-react";
import { useEffect, useState } from "react";

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n.toLocaleString() + (s[(v - 20) % 10] || s[v] || s[0]);
}

export default function VisitorCount() {
  const [data, setData] = useState<{ unique: number; visits: number; firstVisit: boolean } | null>(null);

  useEffect(() => {
    let firstVisit = false;
    let newSession = false;
    try {
      firstVisit = !localStorage.getItem("hm_visited");
      newSession = !sessionStorage.getItem("hm_session_counted");
      localStorage.setItem("hm_visited", "1");
      sessionStorage.setItem("hm_session_counted", "1");
    } catch {}

    fetch("/api/visitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ firstVisit, newSession }),
    })
      .then((r) => r.json())
      .then((d) => d.unique != null && setData({ ...d, firstVisit }))
      .catch(() => {});
  }, []);

  if (!data) return <span className="inline-block h-5 w-48 animate-pulse rounded bg-[var(--surface-strong)]" />;

  return (
    <span className="comic-chip !gap-1.5 !bg-[var(--surface)] !px-3 !py-1 !text-sm">
      <Eye className="size-4" aria-hidden />
      {data.firstVisit ? (
        <>
          You&apos;re the <strong className="text-[var(--foreground)]">{ordinal(data.unique)}</strong> visitor — welcome! 👋
        </>
      ) : (
        <>
          Welcome back! <strong className="text-[var(--foreground)]">{data.unique.toLocaleString()}</strong> people have
          visited · {data.visits.toLocaleString()} total visits
        </>
      )}
    </span>
  );
}
