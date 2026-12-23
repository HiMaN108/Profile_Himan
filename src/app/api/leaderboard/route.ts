import { createHash } from "node:crypto";
import { MongoServerError } from "mongodb";
import { LIMIT, verifyRun, type Score } from "@/game/arena/battle";
import { database } from "@/lib/mongo";

export const runtime = "nodejs";
type Entry = Score & { _id: string; createdAt: Date };
const order = { points: -1, ticks: 1, createdAt: 1 } as const;

async function collection() {
  return (await database()).collection<Entry>("island_scores");
}

function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

function offline() {
  return error("Leaderboard unavailable. You can still play.", 503);
}

export async function GET() {
  try {
    const board = await collection();
    const scores = await board
      .find(
        {},
        {
          projection: { _id: 0, name: 1, company: 1, points: 1, kills: 1, ticks: 1, outcome: 1 },
        },
      )
      .sort(order)
      .limit(20)
      .toArray();
    return Response.json({ scores }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return offline();
  }
}

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const text = value.trim().normalize("NFC");
  if (text.length > max || /[\p{Cc}\p{Cf}<>]/u.test(text)) return null;
  return text.replace(/\s+/gu, " ");
}

// Bound replay work on each process. Mongo's unique key also handles concurrent retries.
let windowStart = 0;
let posts = 0;
export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return error("Expected JSON.", 415);
  if (Date.now() - windowStart >= 60000) {
    windowStart = Date.now();
    posts = 0;
  }
  if (++posts > 120) return error("Too many submissions. Try again in a minute.", 429);
  const limit = LIMIT + 1024;
  if (Number(request.headers.get("content-length")) > limit) return error("Run too large.", 413);
  let data;
  try {
    const reader = request.body?.getReader();
    if (!reader) return error("Missing run.", 400);
    const chunks = [];
    let bytes = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel();
        return error("Run too large.", 413);
      }
      chunks.push(value);
    }
    data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return error("Invalid submission.", 400);
  }
  const name = clean(data?.name, 24);
  const company = clean(data?.company ?? "", 48);
  if (!name || company === null) return error("Enter a display name and check the company field.", 400);
  const result = verifyRun(data?.inputs);
  if (!result) return error("Only completed battles with at least one enemy defeated can be ranked.", 422);
  const id = createHash("sha256").update(data.inputs).digest("hex");
  try {
    const board = await collection();
    await board.insertOne({
      _id: id,
      name,
      ...(company ? { company } : {}),
      ...result,
      createdAt: new Date(),
    });
    return Response.json({ result }, { status: 201 });
  } catch (cause) {
    if (cause instanceof MongoServerError && cause.code === 11000)
      return error("This run is already ranked.", 409);
    return offline();
  }
}
