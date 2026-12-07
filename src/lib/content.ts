import type { ContentStatus } from "@/lib/types"

export const STATUS: { key: ContentStatus; label: string; dot: string; chip: string }[] = [
  { key: "idea", label: "Idea", dot: "bg-zinc-400", chip: "bg-zinc-500/10 text-zinc-700 dark:text-zinc-300" },
  { key: "filming", label: "Filming", dot: "bg-amber-500", chip: "bg-amber-500/12 text-amber-700 dark:text-amber-300" },
  { key: "editing", label: "Editing", dot: "bg-violet-500", chip: "bg-violet-500/12 text-violet-700 dark:text-violet-300" },
  { key: "scheduled", label: "Scheduled", dot: "bg-blue-500", chip: "bg-blue-500/12 text-blue-700 dark:text-blue-300" },
  { key: "posted", label: "Posted", dot: "bg-emerald-500", chip: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" },
]
export const statusOf = (k: ContentStatus) => STATUS.find((s) => s.key === k) ?? STATUS[0]
