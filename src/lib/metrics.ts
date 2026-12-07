// Turns The Raw Metrics File Into What The Home Page Shows: Totals, Deltas, Weekly Series And Rankings
import raw from "@/generated/metrics.json"
import type { DailyPoint, Metrics, Platform, Post } from "@/lib/types"

export const metrics = raw as Metrics
export const PLATFORMS: Platform[] = ["instagram", "tiktok", "youtube"]
export const PLATFORM_LABEL: Record<Platform, string> = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube" }

export type Filter = { platform: Platform | "all"; days: 7 | 30 | 90 }

const inPlatform = (f: Filter) => (p: { platform: Platform }) => f.platform === "all" || p.platform === f.platform
const lastDate = () => metrics.daily.reduce((m, d) => (d.date > m ? d.date : m), "")
const dayIndex = (date: string) => Math.round((Date.parse(lastDate()) - Date.parse(date)) / 864e5)

function window(f: Filter, offset: number) {
  return metrics.daily.filter(inPlatform(f)).filter((d) => {
    const i = dayIndex(d.date)
    return i >= offset && i < offset + f.days
  })
}

const sum = (rows: DailyPoint[], k: keyof DailyPoint) => rows.reduce((s, r) => s + (Number(r[k]) || 0), 0)

export function summary(f: Filter) {
  const now = window(f, 0), before = window(f, f.days)
  const net = (rows: DailyPoint[]) => sum(rows, "followersGained") - sum(rows, "followersLost")
  const posts = postsIn(f)
  const earlier = postsBetween(f, f.days, f.days * 2)
  const eng = (ps: Post[]) => {
    const v = ps.reduce((s, p) => s + p.views, 0)
    return v ? ps.reduce((s, p) => s + p.likes + p.comments + p.shares + p.saves, 0) / v : 0
  }
  const shares = posts.reduce((s, p) => s + p.shares, 0), saves = posts.reduce((s, p) => s + p.saves, 0)
  const reach = posts.reduce((s, p) => s + p.reach, 0)
  return {
    views: { now: sum(now, "views"), before: sum(before, "views") },
    engagement: { now: eng(posts), before: eng(earlier) },
    net: { now: net(now), before: net(before) },
    sends: { now: reach ? ((shares + saves) / reach) * 1000 : 0 },
    followers: f.platform === "all" ? PLATFORMS.reduce((s, p) => s + (metrics.followers[p] ?? 0), 0) : metrics.followers[f.platform] ?? 0,
    posts: posts.length,
  }
}

export function series(f: Filter) {
  const byDate = new Map<string, { date: string; views: number; net: number }>()
  for (const d of window(f, 0)) {
    const r = byDate.get(d.date) ?? { date: d.date, views: 0, net: 0 }
    r.views += d.views
    r.net += d.followersGained - d.followersLost
    byDate.set(d.date, r)
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date))
}

export function postsBetween(f: Filter, fromDaysAgo: number, toDaysAgo: number): Post[] {
  const end = Date.parse(lastDate()) + 864e5
  return metrics.posts.filter(inPlatform(f)).filter((p) => {
    const age = (end - Date.parse(p.date)) / 864e5
    return age >= fromDaysAgo && age < toDaysAgo
  })
}

export const postsIn = (f: Filter): Post[] => postsBetween(f, 0, f.days)

export function bestDay(f: Filter) {
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  const buckets = DAYS.map((label) => ({ label: label.slice(0, 3), full: label, views: 0, posts: 0 }))
  for (const p of postsIn({ ...f, days: 90 })) {
    const b = buckets[new Date(p.date).getUTCDay()]
    b.views += p.views
    b.posts += 1
  }
  const rows = buckets.map((b) => ({ ...b, avg: b.posts ? Math.round(b.views / b.posts) : 0 }))
  const best = rows.reduce((m, r) => (r.avg > m.avg ? r : m), rows[0])
  return { rows, best }
}

export const watchRate = (p: Post) => (p.durationSec ? p.avgWatchSec / p.durationSec : 0)
export const sendsPer1k = (p: Post) => (p.reach ? ((p.shares + p.saves) / p.reach) * 1000 : 0)
