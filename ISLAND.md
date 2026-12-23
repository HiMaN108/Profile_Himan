# Himanshu’s Island

Open /#play in the existing portfolio. The game needs WebGL 2. Travel east from Sunrise Beach through Whisper Jungle, Skyblock Cliffs, Old Stone Ruins and Ember Volcano to Last Harbor. The camera follows you across five bridges. Each island has a crystal that unlocks points and offers a shortcut to its portfolio section. You can also read any section from the journal.

In Battle, defeat each island’s guards to open its bridge and recover one heart. Cleared areas stay open for backtracking. Defeat Crownclaw at Last Harbor and reach the red flag within three minutes to win. In Explore, all bridges are open and you can wander freely without enemies or a timer. The flag at the harbor opens Contact.

Move with WASD, the arrows or the touch stick. Hold Space, J or the sword to slash. Press Shift, K or lightning to dash. Use E to open the journal, M to toggle audio and Escape to pause or close a panel.

## Leaderboard

Run the app with Node 24 and npm. For local development without Atlas, start the database with `npm run dev:db` and run `npm run dev` in another terminal. The database script downloads mongod on first use. It listens only on 127.0.0.1 port 27189 and keeps its files in the ignored .island-db directory between starts.

To use Atlas, set the server-only environment variable `MONGODB_URI` in .env.local for local use and in the deployment environment for production. Use the Atlas connection string with a URL-encoded password. Restart development or redeploy when changing it. Give the database user read/write access to the game database and allow network access from the application server. Do not commit credentials or expose them via NEXT_PUBLIC_ variables.

The default database is `himanshu_island`. Set `MONGODB_DB` to select another. The collection is `island_scores`. The site’s visitor counter uses the same database, in `site_stats`: production counts are in the `visitors` document, and other environments count separately in `visitors:<environment>`. If MongoDB is unavailable the game still runs. Production never falls back to a developer machine. Local scores are not migrated to Atlas.

The POST handler replays the six input bits for each 60 Hz tick and independently calculates the score. It rejects unfinished runs, zero-kill runs and duplicate replays. A replay digest serves as the unique key. The game stores the chosen display name, optional company, points, kill count, outcome, elapsed ticks and submission time. It does not store the input trace. The GET handler returns the best 20 results, using shorter game time to break ties. Display names and company names are self-reported. Replay validation does not establish identity or prevent automated play.

## Checks

Run `node --test tests/island.test.mjs` to verify bridge locks, backtracking, boss completion, replay validation, defeat scoring and the six crystals. Run `npm run build` for the production build.
