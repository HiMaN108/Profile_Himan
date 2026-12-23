"use client";

import { Eye } from "lucide-react";
import { useEffect, useState } from "react";

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n.toLocaleString() + (s[(v - 20) % 10] || s[v] || s[0]);
}

type Count = { unique: number; visits: number; firstVisit: boolean };

const VISITED = "hm_visited_v2"; // v2: counts moved to MongoDB and started again
const COUNTED = "hm_session_counted_v2";

async function countVisit(): Promise<Count> {
  let firstVisit = false;
  let newSession = false;
  try {
    firstVisit = !localStorage.getItem(VISITED);
    newSession = !sessionStorage.getItem(COUNTED);
  } catch {}

  const res = await fetch("/api/visitors", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ firstVisit, newSession }),
  });
  if (!res.ok) throw new Error(`visitors: ${res.status}`);
  const data = (await res.json()) as { unique: number; visits: number };

  // Remember the visit only once it is saved, so a failed request is counted next time.
  try {
    localStorage.setItem(VISITED, "1");
    sessionStorage.setItem(COUNTED, "1");
  } catch {}
  return { ...data, firstVisit };
}

// One request per page load, even if the component mounts twice.
let pending: Promise<Count> | undefined;

export default function VisitorCount() {
  const [data, setData] = useState<Count | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    pending ??= countVisit();
    pending.then(
      (count) => active && setData(count),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, []);

  if (failed) return null;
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
