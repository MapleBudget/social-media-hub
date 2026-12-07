"use client"
import { cn } from "@/lib/utils"

export function Segmented<T extends string | number>({ value, onChange, options, className }: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: React.ReactNode }[]
  className?: string
}) {
  return (
    <div className={cn("inline-flex items-center gap-0.5 rounded-lg border bg-muted/50 p-0.5", className)}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
            value === o.value && "bg-background text-foreground shadow-xs ring-1 ring-border"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
