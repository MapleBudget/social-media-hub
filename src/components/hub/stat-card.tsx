import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export function StatCard({ label, value, change, hint, title }: { label: string; value: string; change?: number; hint?: string; title?: string }) {
  const up = (change ?? 0) >= 0
  return (
    <Card className="gap-1.5 px-4 py-4" title={title}>
      <div className="text-xs font-medium text-muted-foreground">{label}</div>
      <div className="flex items-baseline gap-2">
        <div className="text-2xl font-semibold tracking-tight tabular-nums">{value}</div>
        {change !== undefined && Number.isFinite(change) && (
          <span className={cn("inline-flex items-center rounded-md px-1.5 py-0.5 text-xs font-medium",
            up ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-red-500/10 text-red-600 dark:text-red-400")}>
            {up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
            {Math.abs(change * 100).toFixed(1)}%
          </span>
        )}
      </div>
      <div className="text-xs text-muted-foreground">{hint ?? " "}</div>
    </Card>
  )
}
