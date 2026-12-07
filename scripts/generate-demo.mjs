// Generates The Made-Up Demo Data In data/demo/. Everything Here Is Fictional: No Real Creators, Brands Or Numbers.
// Run: node scripts/generate-demo.mjs
import { mkdirSync, writeFileSync } from "node:fs"

let seed = 20261207
const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
const between = (lo, hi) => Math.round(lo + rand() * (hi - lo))
const iso = (d) => d.toISOString().slice(0, 10)
const addDays = (d, n) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() + n); return x }

const TODAY = new Date(Date.UTC(2026, 11, 7))
const PLATFORMS = ["instagram", "tiktok", "youtube"]
const SCALE = { instagram: 1, tiktok: 0.55, youtube: 0.3 }

// 90 Days Of Account-Level Numbers With A Gentle Upward Trend And Weekly Rhythm
const daily = []
for (let i = 89; i >= 0; i--) {
  const day = addDays(TODAY, -i)
  const trend = 1 + (89 - i) / 140
  const weekday = [0.8, 1.15, 1.05, 1, 1.1, 0.95, 0.85][day.getUTCDay()]
  const spike = rand() < 0.07 ? 2.6 + rand() * 2 : 1
  for (const p of PLATFORMS) {
    const views = Math.round(9000 * SCALE[p] * trend * weekday * spike * (0.8 + rand() * 0.4))
    daily.push({
      date: iso(day), platform: p, views,
      reach: Math.round(views * (0.62 + rand() * 0.1)),
      engaged: Math.round(views * (0.045 + rand() * 0.02)),
      followersGained: Math.round(views * (0.0042 + rand() * 0.002)),
      followersLost: Math.round(views * (0.0009 + rand() * 0.0006)),
    })
  }
}

const TOPICS = [
  "I Turned My Notes App Into A Second Brain", "3 AI Tools I Use Every Morning", "How I Plan A Week Of Content In 1 Hour",
  "This Free Tool Writes Better Hooks Than Me", "Stop Editing Videos Like It's 2020", "My $0 Content Studio Setup",
  "How I Batch Film 10 Videos In One Afternoon", "The Only Analytics Number That Matters", "I Let AI Run My Calendar For A Week",
  "Turn Any Blog Post Into 5 Short Videos", "The Desk Setup That Doubled My Output", "How I Pitch Brands As A Small Creator",
  "Make Thumbnails People Actually Click", "My Exact Posting Schedule", "Build A Portfolio Site In 20 Minutes",
  "Why Your Hook Is Losing People At 2 Seconds", "The Folder System I Use For Every Video", "How I Write Scripts On My Phone",
  "3 Free Fonts That Make Videos Look Expensive", "How I Track Every Brand Deal", "The Caption Formula I Use Every Time",
  "I Tried Posting Every Day For 30 Days", "Turn Voice Memos Into Scripts", "The Lighting Trick For Under $30",
  "How I Reply To Every Comment In 10 Minutes", "My Content Pillars, Explained", "Edit Faster With These 5 Shortcuts",
  "What I Learned From My Worst Video", "How To Repurpose One Video Everywhere", "The Tool That Plans My Posts For Me",
]
const posts = []
for (let i = 0; i < 30; i++) {
  const date = addDays(TODAY, -Math.round(i * 2.9 + rand() * 2))
  date.setUTCHours(between(13, 22), between(0, 59))
  const platform = i % 5 === 3 ? "youtube" : i % 3 === 1 ? "tiktok" : "instagram"
  const hit = rand() < 0.15
  const views = Math.round((hit ? between(60000, 180000) : between(4000, 26000)) * SCALE[platform] ** 0.5)
  const durationSec = between(24, 88)
  posts.push({
    id: `post-${String(i + 1).padStart(2, "0")}`, platform, title: TOPICS[i], date: date.toISOString(), durationSec, views,
    reach: Math.round(views * (0.7 + rand() * 0.15)),
    likes: Math.round(views * (0.03 + rand() * 0.03)),
    comments: Math.round(views * (0.002 + rand() * 0.004)),
    shares: Math.round(views * (0.004 + rand() * (hit ? 0.012 : 0.006))),
    saves: Math.round(views * (0.006 + rand() * (hit ? 0.02 : 0.008))),
    avgWatchSec: Math.round(durationSec * (0.25 + rand() * 0.3) * 10) / 10,
    url: "https://example.com/post",
  })
}

const metrics = {
  mode: "demo", generatedAt: TODAY.toISOString(),
  creator: { name: "Nelson Lee", handle: "@nelsonxlee" },
  followers: { instagram: 48210, tiktok: 21940, youtube: 9875 },
  daily, posts,
  audience: {
    countries: [
      { label: "United States", share: 0.34 }, { label: "Canada", share: 0.12 }, { label: "United Kingdom", share: 0.09 },
      { label: "India", share: 0.08 }, { label: "Australia", share: 0.05 }, { label: "Other", share: 0.32 },
    ],
    ages: [
      { label: "18 To 24", share: 0.21 }, { label: "25 To 34", share: 0.39 }, { label: "35 To 44", share: 0.24 },
      { label: "45 To 54", share: 0.11 }, { label: "55+", share: 0.05 },
    ],
  },
}

// Brand Deals: Fictional Brands Only
const deals = [
  ["Pixelpine", "Sam (Partnerships)", 1800, "USD", "prospect", "1 Instagram Reel", 30, "Asked for rates and a media kit."],
  ["Quillbox", "Priya (Creator Team)", 1200, "USD", "prospect", "2 TikToks", 34, "Inbound from the contact form."],
  ["Tidepool Coffee", "Marco", 950, "CAD", "quoted", "1 Reel + 3 Stories", 21, "Sent a quote with 30 days of usage."],
  ["Lumen Audio", "Jordan (Agency)", 2400, "USD", "quoted", "1 YouTube Short + 1 Reel", 18, "Waiting on the brand to approve the budget."],
  ["Cadence CRM", "Ava", 2100, "USD", "contract", "1 Reel, 60 days usage", 12, "Contract out for signature."],
  ["Orbit Fitness", "Leo", 1500, "USD", "production", "1 Reel", 6, "Script approved, filming Thursday."],
  ["Northwind Travel", "Mia (Agency)", 3200, "USD", "production", "2 Reels + link in bio", 9, "Draft 1 due Friday."],
  ["Sparrow Mail", "Noah", 1100, "USD", "posted", "1 TikTok", -4, "Posted. Invoice sent, net 30."],
  ["Mosaic Fonts", "Ivy", 800, "USD", "posted", "1 Reel", -12, "Posted. Payment overdue, follow up."],
  ["Arcfield AI", "Ethan", 2600, "USD", "paid", "1 Reel + partnership ads", -20, "Paid in full."],
  ["Pebble Notes", "Zoe", 1400, "CAD", "paid", "1 Reel", -31, "Paid."],
  ["Brightline Studio", "Kai", 2000, "USD", "lost", "2 Reels", -15, "Went with a bigger creator."],
].map(([brand, contact, value, currency, stage, deliverable, dueIn, notes], i) => ({
  id: `deal-${String(i + 1).padStart(2, "0")}`, brand, contact, value, currency, stage, deliverable, dueDate: iso(addDays(TODAY, dueIn)), notes,
}))

// Posting Calendar: This Month, Mixed Statuses
const STATUS_BY_OFFSET = (o) => (o < 0 ? "posted" : o < 3 ? "scheduled" : o < 8 ? "editing" : o < 14 ? "filming" : "idea")
const calendar = []
const ideas = TOPICS.slice(0, 20)
for (let i = 0; i < 20; i++) {
  const offset = -8 + Math.round(i * 1.4)
  const plats = i % 4 === 0 ? ["instagram", "tiktok", "youtube"] : i % 2 ? ["instagram", "tiktok"] : ["instagram"]
  calendar.push({ id: `cal-${String(i + 1).padStart(2, "0")}`, title: ideas[i], date: iso(addDays(TODAY, offset)), status: STATUS_BY_OFFSET(offset), platforms: plats })
}
calendar[9].dealId = "deal-06"; calendar[9].title = "Orbit Fitness Sponsored Reel"
calendar[12].dealId = "deal-07"; calendar[12].title = "Northwind Travel Sponsored Reel"

// Covers: Placeholder Art Lives In public/demo/covers
const ACCENTS = ["#e5484d", "#2f6bff", "#16a34a", "#f59e0b", "#8b5cf6", "#0ea5e9", "#e5484d", "#2f6bff"]
const LABELS = ["FREE GUIDE", "AI TOOL", "MY STORY", "FREE TEMPLATE", "TUTORIAL", "FREE PROMPT", "BEHIND THE SCENES", "TOOLKIT"]
const covers = TOPICS.slice(0, 8).map((t, i) => {
  const words = t.split(" "); const a = Math.ceil(words.length / 3), b = Math.ceil((2 * words.length) / 3)
  return { id: `cover-${i + 1}`, label: LABELS[i], title: [words.slice(0, a).join(" "), words.slice(a, b).join(" "), words.slice(b).join(" ")].filter(Boolean), image: `/demo/covers/scene-${i + 1}.svg`, accent: ACCENTS[i], updatedAt: iso(addDays(TODAY, -i * 3)) }
})

mkdirSync("data/demo", { recursive: true })
for (const [name, value] of Object.entries({ metrics, deals, calendar, covers })) writeFileSync(`data/demo/${name}.json`, JSON.stringify(value, null, 2) + "\n")
console.log(`demo data: ${daily.length} daily points, ${posts.length} posts, ${deals.length} deals, ${calendar.length} calendar items, ${covers.length} covers`)
