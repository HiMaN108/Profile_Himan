import { NextResponse } from "next/server";
import { pairs, pipeline } from "@/lib/kv";

export const dynamic = "force-dynamic";

const KEY = "portfolio:presence";
const STALE_MS = 12_000;

export type Presence = {
  id: string;
  name: string;
  color: string;
  /** 0..1 across the viewport width */
  x: number;
  /** 0..1 down the full page height */
  y: number;
  section: string;
  /** false for touch devices / pointer outside the window: counted, not drawn */
  active: boolean;
  ts: number;
};

const clamp01 = (n: unknown) => Math.min(1, Math.max(0, Number(n) || 0));
const clean = (s: unknown, max: number) => String(s ?? "").replace(/[<>]/g, "").slice(0, max);

/**
 * Heartbeat: store my cursor, get everyone else's back.
 * Called about once a second per open tab.
 */
export async function POST(request: Request) {
  try {
    const raw = (await request.json()) as Partial<Presence> & { leave?: boolean };
    const id = clean(raw.id, 40);
    if (!id) return NextResponse.json({ error: "missing id" }, { status: 400 });

    if (raw.leave) {
      await pipeline([["HDEL", KEY, id]]);
      return NextResponse.json({ others: [], online: 0 });
    }

    const me: Presence = {
      id,
      name: clean(raw.name, 24) || "Anonymous",
      color: /^#[0-9a-f]{6}$/i.test(String(raw.color)) ? String(raw.color) : "#2647b8",
      x: clamp01(raw.x),
      y: clamp01(raw.y),
      section: clean(raw.section, 20),
      active: Boolean(raw.active),
      ts: Date.now(),
    };

    const [, all] = await pipeline([
      ["HSET", KEY, id, JSON.stringify(me)],
      ["HGETALL", KEY],
    ]);

    const now = Date.now();
    const live: Presence[] = [];
    const stale: string[] = [];
    for (const [field, value] of pairs(all)) {
      try {
        const p = JSON.parse(value) as Presence;
        if (now - p.ts > STALE_MS) stale.push(field);
        else live.push(p);
      } catch {
        stale.push(field);
      }
    }
    if (stale.length) await pipeline([["HDEL", KEY, ...stale]]);

    return NextResponse.json({
      others: live.filter((p) => p.id !== id),
      online: live.length,
    });
  } catch (error) {
    console.error("presence:", error);
    return NextResponse.json({ others: [], online: 1 }, { status: 500 });
  }
}
