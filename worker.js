// Cloudflare Worker: pings your URL(s) every 2 minutes so a free Render service never goes idle.
// It runs on Cloudflare, completely separate from your bot.
//
// 1) Put your URL(s) below.  2) Deploy.  3) Add the cron trigger  */2 * * * *  (see README.txt).

const URLS = [
  "https://ac-advance-sharing-bot.onrender.com/health",
  "https://story-seller-bot-0jtb.onrender.com/ping",
  "https://p-search-bot.onrender.com",
  "https://new-version-v7-x03w.onrender.com",
  "https://cccccc-lgdx.onrender.com",
  // "https://another-service.onrender.com/health",   // add more lines like this if you need them
];

export default {
  // runs on the cron schedule
  async scheduled(event, env, ctx) {
    ctx.waitUntil(run());
  },
  // open the worker's own link in a browser to test it by hand
  async fetch() {
    return new Response(JSON.stringify(await run(), null, 2), { headers: { "content-type": "application/json" } });
  },
};

const run = () => Promise.all(URLS.map(ping));

// a sleeping Render service needs up to ~50 seconds to wake up, so wait long and retry
async function ping(url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const t0 = Date.now();
    try {
      const res = await fetch(url, {
        headers: { "user-agent": "cloudflare-pinger/1.0", "cache-control": "no-cache" },
        signal: AbortSignal.timeout(45000),
      });
      await res.arrayBuffer();
      const ms = Date.now() - t0;
      if (res.ok) return { url, ok: true, status: res.status, ms, attempt };
      console.log(`ping ${url} -> HTTP ${res.status} (${ms} ms), attempt ${attempt}`);
    } catch (e) {
      console.log(`ping ${url} failed: ${e}, attempt ${attempt}`);
    }
    await new Promise((r) => setTimeout(r, 3000 * attempt));
  }
  return { url, ok: false };
}
