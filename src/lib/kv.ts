/**
 * Tiny key-value layer for live cursors. (The visitor counter lives in MongoDB.)
 *
 * In production it talks to Upstash Redis over its REST API (provision it from
 * the Vercel Marketplace; it sets KV_REST_API_URL / KV_REST_API_TOKEN or the
 * UPSTASH_REDIS_REST_* equivalents). Without those env vars it falls back to an
 * in-process store, which is fine for `next dev` but is NOT shared between
 * serverless instances — so cursors won't be reliable in prod.
 */

type Command = (string | number)[];

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const kvIsPersistent = Boolean(url && token);

/* ---------- in-memory fallback (dev only) ---------- */

const g = globalThis as unknown as {
  __kvMem?: { counters: Map<string, number>; hashes: Map<string, Map<string, string>> };
};
const mem = (g.__kvMem ??= { counters: new Map(), hashes: new Map() });

function runInMemory(cmd: Command): unknown {
  const [op, key, ...rest] = cmd.map(String);
  switch (op.toUpperCase()) {
    case "INCR": {
      const next = (mem.counters.get(key) ?? 0) + 1;
      mem.counters.set(key, next);
      return next;
    }
    case "GET":
      return mem.counters.has(key) ? String(mem.counters.get(key)) : null;
    case "HSET": {
      const h = mem.hashes.get(key) ?? new Map<string, string>();
      for (let i = 0; i < rest.length; i += 2) h.set(rest[i], rest[i + 1]);
      mem.hashes.set(key, h);
      return 1;
    }
    case "HGETALL": {
      const h = mem.hashes.get(key);
      return h ? [...h.entries()].flat() : [];
    }
    case "HDEL": {
      const h = mem.hashes.get(key);
      rest.forEach((f) => h?.delete(f));
      return rest.length;
    }
    default:
      throw new Error(`kv: unsupported command ${op}`);
  }
}

/** Run several commands in one round trip and return their results in order. */
export async function pipeline(commands: Command[]): Promise<unknown[]> {
  if (!kvIsPersistent) return commands.map(runInMemory);

  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`kv: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { result?: unknown; error?: string }[];
  return data.map((d) => {
    if (d.error) throw new Error(`kv: ${d.error}`);
    return d.result;
  });
}

/** Redis returns HGETALL as a flat [field, value, field, value…] list. */
export function pairs(flat: unknown): [string, string][] {
  const list = Array.isArray(flat) ? (flat as string[]) : [];
  const out: [string, string][] = [];
  for (let i = 0; i + 1 < list.length; i += 2) out.push([list[i], list[i + 1]]);
  return out;
}
