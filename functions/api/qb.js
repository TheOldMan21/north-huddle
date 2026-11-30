// GET /api/qb?abbr=CAR — a team's starting quarterback (first QB on ESPN's depth chart) with jersey number
// and headshot, for the home "face-off" next-game banner. Cached at the edge for 6 hours.
const A = "https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams/";
const FIX = { WAS: "WSH", LA: "LAR" };
const UA = { "user-agent": "Mozilla/5.0 (NorthHuddle)" };
const json = (o, s = 200, cc = "no-store") => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": cc } });
async function get(u) { try { const r = await fetch(u, { headers: UA }); return r.ok ? await r.json() : null; } catch (e) { return null; } }
export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  let abbr = (url.searchParams.get("abbr") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  if (!abbr) return json({ error: "abbr" }, 400);
  abbr = FIX[abbr] || abbr;
  const key = new Request(url.origin + "/api/qb?v=1&abbr=" + abbr), cache = caches.default;
  const hit = await cache.match(key); if (hit) return hit;
  const t = abbr.toLowerCase();
  const [dc, ros] = await Promise.all([get(A + t + "/depthcharts"), get(A + t + "/roster")]);
  if (!dc && !ros) return json({ error: "upstream" }, 502);
  const qbs = (ros?.athletes || []).flatMap((g) => g.items || []);
  const first = (dc?.depthchart || []).map((d) => d.positions?.qb?.athletes?.[0]).find(Boolean);
  const a = (first && qbs.find((x) => x.id === first.id)) || qbs.find((x) => x.position?.abbreviation === "QB");
  if (!a) return json({ error: "none" }, 404);
  const out = { abbr, name: a.displayName || first?.displayName || "", jersey: a.jersey || "", photo: a.headshot?.href || `https://a.espncdn.com/i/headshots/nfl/players/full/${a.id}.png` };
  const res = json(out, 200, "public, max-age=21600");
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
