// The Starting Data For Deals, Calendar And Covers (Your Edits Are Saved In The Browser On Top Of This)
import calendar from "../../data/demo/calendar.json"
import covers from "../../data/demo/covers.json"
import deals from "../../data/demo/deals.json"
import type { CalendarItem, Cover, Deal } from "@/lib/types"

export const seedDeals = deals as Deal[]
export const seedCalendar = calendar as CalendarItem[]
export const seedCovers = covers as Cover[]
