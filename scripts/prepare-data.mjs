// Picks The Data The App Builds With. Demo By Default; DATA_MODE=live Uses data/live/metrics.json From `npm run sync`.
import { copyFileSync, existsSync, mkdirSync } from "node:fs"
const live = process.env.DATA_MODE === "live" && existsSync("data/live/metrics.json")
if (process.env.DATA_MODE === "live" && !live) console.warn("DATA_MODE=live but data/live/metrics.json is missing. Run `npm run sync` first. Using demo data.")
mkdirSync("src/generated", { recursive: true })
copyFileSync(live ? "data/live/metrics.json" : "data/demo/metrics.json", "src/generated/metrics.json")
console.log(`metrics: ${live ? "live" : "demo"}`)
