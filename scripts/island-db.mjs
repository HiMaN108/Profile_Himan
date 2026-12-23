// Local development only. Start a real mongod on loopback with persistent storage.
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server-core";

const dbPath = resolve(".island-db");
await mkdir(dbPath, { recursive: true });
const server = new MongoMemoryServer({
  instance: { ip: "127.0.0.1", port: 27189, dbPath, storageEngine: "wiredTiger" },
});
await server.start(true);
console.log("Island leaderboard database listening on 127.0.0.1:27189");
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, async () => {
    await server.stop({ doCleanup: false });
    process.exit(0);
  });
}
