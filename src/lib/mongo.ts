import { createHash } from "node:crypto";
import { MongoClient, type Db } from "mongodb";

/**
 * One shared MongoDB connection for the island leaderboard and visitor counter.
 * Development falls back to the local database from `npm run dev:db`.
 */
const uri =
  process.env.MONGODB_URI ||
  (process.env.NODE_ENV === "development" ? "mongodb://127.0.0.1:27189/himanshu_island" : "");

async function connect() {
  const client = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 3500 });
  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB || "himanshu_island");
    await db.collection("island_scores").createIndex({ points: -1, ticks: 1, createdAt: 1 });
    return db;
  } catch (error) {
    await client.close();
    throw error;
  }
}

// Kept on globalThis so hot reloads reuse the connection. The key changes with the settings.
const cache = globalThis as typeof globalThis & { portfolioDb?: { key: string; db: Promise<Db> } };

export async function database(): Promise<Db> {
  if (!uri) throw new Error("Missing MongoDB configuration");
  const key = createHash("sha256")
    .update(uri + "\0" + (process.env.MONGODB_DB ?? ""))
    .digest("hex");
  if (cache.portfolioDb?.key === key) return cache.portfolioDb.db;
  const db = connect().catch((error) => {
    if (cache.portfolioDb?.key === key) delete cache.portfolioDb;
    throw error;
  });
  cache.portfolioDb = { key, db };
  return db;
}
