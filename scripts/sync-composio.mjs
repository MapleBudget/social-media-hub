// Pulls Your Real Metrics Through Composio Into data/live/metrics.json. Run: npm run sync
// Two ways to connect (see the README):
//   1. The Composio CLI (easiest): `composio login`, then link Instagram/YouTube. No key needed here.
//   2. A Composio project API key: COMPOSIO_API_KEY in .env.local, with accounts connected in the Composio dashboard.
import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"

if (existsSync(".env.local")) for (const line of readFileSync(".env.local", "utf8").split("\n")) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "")
}
const apiKey = process.env.COMPOSIO_API_KEY
const cli = (args) => execFileSync("composio", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
let hasCli = false
try { cli(["--version"]); hasCli = true } catch {}
if (!apiKey && !hasCli) { console.error("Install and log in to the Composio CLI, or set COMPOSIO_API_KEY in .env.local (see the README)."); process.exit(1) }
const composio = apiKey ? new (await import("@composio/core")).Composio({ apiKey }) : null
console.log(`Using the Composio ${composio ? "SDK (COMPOSIO_API_KEY)" : "CLI"}`)

const days = Number(process.env.SYNC_DAYS || 30)

let cliAccounts = null
async function account(toolkit) {
  if (composio) {
    const r = await composio.connectedAccounts.list({ toolkitSlugs: [toolkit], statuses: ["ACTIVE"] })
    return r.items?.[0] ?? null
  }
  cliAccounts ??= JSON.parse(cli(["connections", "list"]))
  const a = (cliAccounts[toolkit] ?? []).find((c) => c.status === "ACTIVE")
  return a ? { cli: a.alias || a.word_id } : null
}
async function run(acct, slug, args) {
  if (acct.cli) {
    let r = JSON.parse(cli(["execute", slug, "--account", acct.cli, "-d", JSON.stringify(args)]))
    if (r.storedInFile && r.outputFilePath) r = JSON.parse(readFileSync(r.outputFilePath, "utf8"))
    if (r.successful === false) throw new Error(`${slug}: ${JSON.stringify(r.error ?? "failed").slice(0, 120)}`)
    return r.data ?? r
  }
  const r = await composio.tools.execute(slug, { userId: acct.userId ?? acct.user_id, connectedAccountId: acct.id, arguments: args, dangerouslySkipVersionCheck: true })
  if (!r.successful) throw new Error(`${slug}: ${r.error ?? "failed"}`)
  return r.data
}
const rows = (d) => d?.data ?? d?.response_data?.data ?? []

const out = {
  mode: "live", generatedAt: new Date().toISOString(), creator: { name: "", handle: "" },
  followers: { instagram: 0, tiktok: 0, youtube: 0 }, daily: [], posts: [],
  audience: { countries: [], ages: [] },
}

const ig = await account("instagram")
if (ig) {
  console.log("Instagram: connected")
  const me = await run(ig, "INSTAGRAM_GET_USER_INFO", { ig_user_id: "me", fields: "id,username,name,followers_count" })
  out.creator = { name: me.name || me.username, handle: `@${me.username}` }
  out.followers.instagram = me.followers_count ?? 0
  const until = new Date(), since = new Date(Date.now() - days * 864e5)
  const byDay = {}
  const series = async (metric, extra = {}) => {
    try {
      const d = await run(ig, "INSTAGRAM_GET_USER_INSIGHTS", { metric: [metric], period: "day", since: Math.floor(since / 1000), until: Math.floor(until / 1000), ...extra })
      for (const m of rows(d)) for (const v of m.values ?? []) {
        const k = String(v.end_time).slice(0, 10); byDay[k] ??= {}; byDay[k][metric] = (byDay[k][metric] ?? 0) + (Number(v.value) || 0)
      }
    } catch (e) { console.warn(`  ${metric}: unavailable (${e.message.slice(0, 80)})`) }
  }
  await series("reach"); await series("follower_count")
  for (const [date, v] of Object.entries(byDay).sort()) {
    out.daily.push({ date, platform: "instagram", views: v.reach ?? 0, reach: v.reach ?? 0, engaged: 0, followersGained: v.follower_count ?? 0, followersLost: 0 })
  }
  const media = await run(ig, "INSTAGRAM_GET_IG_USER_MEDIA", { ig_user_id: "me", limit: 25, fields: "id,caption,media_type,media_product_type,timestamp,like_count,comments_count,permalink" })
  for (const p of rows(media).filter((p) => p.media_type === "VIDEO")) {
    let ins = {}
    try {
      const r = await run(ig, "INSTAGRAM_GET_IG_MEDIA_INSIGHTS", { ig_media_id: p.id, metric: ["views", "reach", "shares", "saved", "ig_reels_avg_watch_time"] })
      for (const m of rows(r)) ins[m.name] = Number(m.values?.[0]?.value ?? m.total_value?.value ?? 0)
    } catch {}
    out.posts.push({
      id: p.id, platform: "instagram", title: String(p.caption ?? "Untitled").split("\n")[0].slice(0, 90), date: p.timestamp, durationSec: 0,
      views: ins.views ?? 0, reach: ins.reach ?? 0, likes: p.like_count ?? 0, comments: p.comments_count ?? 0,
      shares: ins.shares ?? 0, saves: ins.saved ?? 0, avgWatchSec: Math.round((ins.ig_reels_avg_watch_time ?? 0) / 100) / 10, url: p.permalink,
    })
  }
  console.log(`  ${out.daily.length} days, ${out.posts.length} Reels`)
} else console.log("Instagram: not connected (skipped)")

const yt = await account("youtube")
if (yt) {
  console.log("YouTube: connected")
  try {
    const d = await run(yt, "YOUTUBE_GET_CHANNEL_STATISTICS", { mine: true, part: "snippet,statistics" })
    const ch = (d.items ?? d.response_data?.items ?? [])[0]
    out.followers.youtube = Number(ch?.statistics?.subscriberCount ?? 0)
    if (!out.creator.name) out.creator = { name: ch?.snippet?.title ?? "", handle: ch?.snippet?.customUrl ?? "" }
    console.log(`  ${out.followers.youtube} subscribers`)
  } catch (e) { console.warn(`  channel stats unavailable (${e.message.slice(0, 80)})`) }
} else console.log("YouTube: not connected (skipped)")

mkdirSync("data/live", { recursive: true })
writeFileSync("data/live/metrics.json", JSON.stringify(out, null, 2))
console.log("Saved data/live/metrics.json. Start the app with `npm run dev:live`.")
