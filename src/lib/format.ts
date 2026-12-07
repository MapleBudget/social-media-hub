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

// Fixed Demo Exchange Rates To USD, So Deal Totals In Mixed Currencies Add Up. Edit These For Your Own Books.
export const USD_RATE: Record<string, number> = { USD: 1, CAD: 0.72, EUR: 1.08, GBP: 1.27 }
export const toUsd = (value: number, currency: string) => value * (USD_RATE[currency] ?? 1)
export const RATE_NOTE = "Totals in USD at fixed demo rates: 1 CAD = 0.72 USD, 1 EUR = 1.08 USD, 1 GBP = 1.27 USD"
