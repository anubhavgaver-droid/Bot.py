CLOUDFLARE PINGER

Files you need (only these two, in the same folder / repo root):
  1. worker.js      the code (your URL is at the top)
  2. wrangler.toml  the settings (name, entry file, and the cron schedule: every 2 minutes)

A) Deploy from GitHub / "Workers Builds" (the Deploy command screen):
   - Upload worker.js and wrangler.toml to the repo root.
   - Build command: leave empty
   - Deploy command: npx wrangler deploy
   - Root directory: /
   The 2-minute schedule is already inside wrangler.toml, nothing else to set.

B) Deploy by hand in the dashboard (no wrangler.toml needed):
   - Workers & Pages -> Create -> Worker -> Edit code -> paste worker.js -> Deploy.
   - Settings -> Triggers -> Cron Triggers -> add   */2 * * * *

Test: open the worker's own link (https://render-pinger.<your-name>.workers.dev). It should show  "ok": true.
Use the plain /health URL, not /health?deep=1.
