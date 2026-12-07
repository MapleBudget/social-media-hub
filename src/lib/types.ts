// Shared Types For Metrics, Deals, Calendar Items And Covers

export type Platform = "instagram" | "tiktok" | "youtube"

export type DailyPoint = {
  date: string // YYYY-MM-DD
  platform: Platform
  views: number
  reach: number
  engaged: number
  followersGained: number
  followersLost: number
}

export type Post = {
  id: string
  platform: Platform
  title: string
  date: string // ISO
  durationSec: number
  views: number
  reach: number
  likes: number
  comments: number
  shares: number
  saves: number
  avgWatchSec: number
  url: string
}

export type Metrics = {
  mode: "demo" | "live"
  generatedAt: string
  creator: { name: string; handle: string }
  followers: Record<Platform, number>
  daily: DailyPoint[]
  posts: Post[]
  audience: { countries: { label: string; share: number }[]; ages: { label: string; share: number }[] }
}

export type DealStage = "prospect" | "quoted" | "contract" | "production" | "posted" | "paid" | "lost"

export type Deal = {
  id: string
  brand: string
  contact: string
  value: number
  currency: "USD" | "CAD" | "EUR" | "GBP"
  stage: DealStage
  deliverable: string
  dueDate: string // YYYY-MM-DD, when the payment or deliverable is due
  notes: string
}

export type ContentStatus = "idea" | "filming" | "editing" | "scheduled" | "posted"

export type CalendarItem = {
  id: string
  title: string
  date: string // YYYY-MM-DD
  status: ContentStatus
  platforms: Platform[]
  dealId?: string
}

export type Cover = {
  id: string
  label: string
  title: string[]
  image: string // URL or data URL of the photo under the title panel
  accent: string
  updatedAt: string
}
