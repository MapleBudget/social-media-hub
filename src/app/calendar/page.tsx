"use client"
import { useMemo, useState } from "react"
import { DndContext, PointerSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core"
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek } from "date-fns"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { PageHeader } from "@/components/hub/page-header"
import { PlatformIcon } from "@/components/hub/platform-icon"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { STATUS, statusOf } from "@/lib/content"
import { seedCalendar } from "@/lib/seed"
import { useStored } from "@/lib/store"
import type { CalendarItem, ContentStatus, Platform } from "@/lib/types"
import { cn } from "@/lib/utils"

const key = (d: Date) => format(d, "yyyy-MM-dd")
const PLATFORMS: Platform[] = ["instagram", "tiktok", "youtube"]

function Chip({ item, onOpen }: { item: CalendarItem; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: item.id })
  const s = statusOf(item.status)
  return (
    <button
      ref={setNodeRef} {...attributes} {...listeners} type="button" onClick={onOpen}
      style={transform ? { transform: `translate(${transform.x}px, ${transform.y}px)` } : undefined}
      className={cn("flex w-full items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-[11px] font-medium leading-tight", s.chip, isDragging && "z-10 opacity-80 shadow-lg")}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", s.dot)} />
      <span className="line-clamp-2">{item.title}</span>
    </button>
  )
}

function Day({ date, inMonth, items, onOpen, onAdd }: { date: Date; inMonth: boolean; items: CalendarItem[]; onOpen: (i: CalendarItem) => void; onAdd: () => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: key(date) })
  const today = key(date) === key(new Date())
  return (
    <div ref={setNodeRef} className={cn("group flex min-h-24 flex-col gap-1 border-b border-r p-1.5 md:min-h-32", !inMonth && "bg-muted/40", isOver && "bg-primary/5")}>
      <div className="flex items-center justify-between">
        <span className={cn("grid size-6 place-items-center rounded-full text-xs", today ? "bg-primary font-semibold text-primary-foreground" : inMonth ? "text-foreground" : "text-muted-foreground")}>{format(date, "d")}</span>
        <button type="button" onClick={onAdd} aria-label="Add post" className="hidden size-5 place-items-center rounded text-muted-foreground hover:bg-muted group-hover:grid"><Plus className="size-3.5" /></button>
      </div>
      <div className="flex flex-col gap-1">{items.map((i) => <Chip key={i.id} item={i} onOpen={() => onOpen(i)} />)}</div>
    </div>
  )
}

export default function CalendarPage() {
  const [items, setItems] = useStored<CalendarItem[]>("calendar", seedCalendar)
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [editing, setEditing] = useState<CalendarItem | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }))
  const days = useMemo(() => eachDayOfInterval({ start: startOfWeek(startOfMonth(month)), end: endOfWeek(endOfMonth(month)) }), [month])
  const byDay = useMemo(() => {
    const m = new Map<string, CalendarItem[]>()
    for (const i of items) m.set(i.date, [...(m.get(i.date) ?? []), i])
    return m
  }, [items])
  const counts = STATUS.map((s) => ({ ...s, n: items.filter((i) => i.status === s.key && isSameMonth(new Date(`${i.date}T12:00:00`), month)).length }))

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over) return
    setItems((all) => all.map((i) => (i.id === e.active.id ? { ...i, date: String(e.over!.id) } : i)))
  }
  const save = (item: CalendarItem) => {
    setItems((all) => (all.some((i) => i.id === item.id) ? all.map((i) => (i.id === item.id ? item : i)) : [...all, item]))
    setEditing(null)
  }
  const remove = (id: string) => { setItems((all) => all.filter((i) => i.id !== id)); setEditing(null) }
  const newItem = (date: string): CalendarItem => ({ id: `cal-${Date.now()}`, title: "", date, status: "idea", platforms: ["instagram"] })

  return (
    <>
      <PageHeader title="Calendar" subtitle="Plan, film, edit and post. Drag a post to another day to reschedule it.">
        <Button onClick={() => setEditing(newItem(key(new Date())))}><Plus />New Post</Button>
      </PageHeader>
      <div className="grid gap-4 px-4 pb-8 md:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" aria-label="Previous month" onClick={() => setMonth((m) => addMonths(m, -1))}><ChevronLeft /></Button>
            <Button variant="outline" size="icon" aria-label="Next month" onClick={() => setMonth((m) => addMonths(m, 1))}><ChevronRight /></Button>
          </div>
          <h2 className="text-lg font-semibold">{format(month, "MMMM yyyy")}</h2>
          <div className="ml-auto flex flex-wrap gap-3 text-xs text-muted-foreground">
            {counts.map((c) => <span key={c.key} className="inline-flex items-center gap-1.5"><span className={cn("size-2 rounded-full", c.dot)} />{c.label} {c.n}</span>)}
          </div>
        </div>
        <div className="overflow-x-auto rounded-xl border bg-card">
          <div className="min-w-[44rem]">
            <div className="grid grid-cols-7 border-b text-xs font-medium text-muted-foreground">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="border-r px-2 py-2 last:border-r-0">{d}</div>)}
            </div>
            <DndContext id="calendar-board" sensors={sensors} onDragEnd={onDragEnd}>
              <div className="grid grid-cols-7 [&>*:nth-child(7n)]:border-r-0">
                {days.map((d) => (
                  <Day key={key(d)} date={d} inMonth={isSameMonth(d, month)} items={byDay.get(key(d)) ?? []} onOpen={setEditing} onAdd={() => setEditing(newItem(key(d)))} />
                ))}
              </div>
            </DndContext>
          </div>
        </div>
      </div>
      <PostDialog item={editing} onClose={() => setEditing(null)} onSave={save} onDelete={remove} />
    </>
  )
}

function PostDialog({ item, onClose, onSave, onDelete }: { item: CalendarItem | null; onClose: () => void; onSave: (i: CalendarItem) => void; onDelete: (id: string) => void }) {
  const [draft, setDraft] = useState<CalendarItem | null>(item)
  const [prev, setPrev] = useState(item)
  if (item !== prev) { setPrev(item); setDraft(item) }
  if (!draft) return null
  const toggle = (p: Platform) => setDraft({ ...draft, platforms: draft.platforms.includes(p) ? draft.platforms.filter((x) => x !== p) : [...draft.platforms, p] })
  return (
    <Dialog open={Boolean(item)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{draft.title ? "Edit Post" : "New Post"}</DialogTitle></DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-1.5"><Label htmlFor="t">Title</Label><Input id="t" value={draft.title} placeholder="What's the video about?" onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></div>
          <div className="grid gap-1.5"><Label htmlFor="d">Date</Label><Input id="d" type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></div>
          <div className="grid gap-1.5">
            <Label>Status</Label>
            <div className="flex flex-wrap gap-1.5">
              {STATUS.map((s) => (
                <button key={s.key} type="button" onClick={() => setDraft({ ...draft, status: s.key as ContentStatus })}
                  className={cn("inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium", draft.status === s.key ? "border-primary bg-primary/5" : "text-muted-foreground")}>
                  <span className={cn("size-1.5 rounded-full", s.dot)} />{s.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label>Platforms</Label>
            <div className="flex gap-1.5">
              {PLATFORMS.map((p) => (
                <button key={p} type="button" onClick={() => toggle(p)} aria-label={p}
                  className={cn("grid size-8 place-items-center rounded-md border", draft.platforms.includes(p) ? "border-primary bg-primary/5 text-foreground" : "text-muted-foreground")}>
                  <PlatformIcon platform={p} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter className="gap-2">
          {item && item.title && <Button variant="ghost" className="mr-auto text-destructive" onClick={() => onDelete(draft.id)}>Delete</Button>}
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={!draft.title.trim()} onClick={() => onSave(draft)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
