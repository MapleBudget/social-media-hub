// Number, Date And Money Formatting Used Across The Hub

export const compact = (n: number) => {
  const a = Math.abs(n)
  if (a >= 1e6) return `${(n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, "")}M`
  if (a >= 1e4) return `${Math.round(n / 1e3)}K`
  if (a >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, "")}K`
  return Math.round(n).toLocaleString("en-US")
}

export const pct = (f: number, digits = 1) => `${(f * 100).toFixed(digits)}%`

export const money = (n: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(n)

export const shortDate = (d: string) =>
  new Date(d.length === 10 ? `${d}T12:00:00Z` : d).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

export const delta = (now: number, before: number) => (before ? (now - before) / before : 0)
