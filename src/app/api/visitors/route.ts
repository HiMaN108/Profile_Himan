import { NextResponse } from "next/server";
import { pipeline } from "@/lib/kv";

export const dynamic = "force-dynamic";

const UNIQUE = "portfolio:visitors:unique";
const VISITS = "portfolio:visits:total";

/**
 * POST { firstVisit: boolean, newSession: boolean }
 * The browser remembers whether it has been here before (localStorage) and
 * whether this tab session was already counted (sessionStorage), so reloads
 * don't inflate the numbers.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      firstVisit?: boolean;
      newSession?: boolean;
    };
    const cmds: (string | number)[][] = [];
    cmds.push(body.firstVisit ? ["INCR", UNIQUE] : ["GET", UNIQUE]);
    cmds.push(body.newSession ? ["INCR", VISITS] : ["GET", VISITS]);
    const [unique, visits] = await pipeline(cmds);
    return NextResponse.json({ unique: Number(unique ?? 0), visits: Number(visits ?? 0) });
  } catch (error) {
    console.error("visitors:", error);
    return NextResponse.json({ unique: null, visits: null }, { status: 500 });
  }
}
