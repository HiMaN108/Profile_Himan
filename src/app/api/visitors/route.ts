import { NextResponse } from "next/server";
import { database } from "@/lib/mongo";

export const dynamic = "force-dynamic";

type Stats = { _id: string; unique: number; visits: number };

// Local and preview visits are counted apart, so they never inflate the live numbers.
const env = process.env.VERCEL_ENV || "development";
const STATS_ID = env === "production" ? "visitors" : `visitors:${env}`;

/**
 * POST { firstVisit: boolean, newSession: boolean }
 * The browser remembers whether it has been here before (localStorage) and
 * whether this tab session was already counted (sessionStorage), so reloads
 * don't inflate the numbers. Totals are stored in MongoDB.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      firstVisit?: boolean;
      newSession?: boolean;
    } | null;
    const stats = (await database()).collection<Stats>("site_stats");
    const saved = await stats.findOneAndUpdate(
      { _id: STATS_ID },
      { $inc: { unique: body?.firstVisit === true ? 1 : 0, visits: body?.newSession === true ? 1 : 0 } },
      { upsert: true, returnDocument: "after" },
    );
    return NextResponse.json({ unique: saved?.unique ?? 0, visits: saved?.visits ?? 0 });
  } catch (error) {
    console.error("visitors:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ unique: null, visits: null }, { status: 503 });
  }
}
