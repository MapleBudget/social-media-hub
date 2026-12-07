"use client"
import { useMemo, useState } from "react"
import { DndContext, PointerSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core"
import { CalendarClock, Plus } from "lucide-react"
import { PageHeader } from "@/components/hub/page-header"
import { StatCard } from "@/components/hub/stat-card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RATE_NOTE, money, shortDate, toUsd } from "@/lib/format"
import { seedDeals } from "@/lib/seed"
import { useStored } from "@/lib/store"
import type { Deal, DealStage } from "@/lib/types"
import { cn } from "@/lib/utils"

const COLUMNS: { key: DealStage; label: string; tone: string }[] = [
  { key: "prospect", label: "Prospect", tone: "bg-zinc-400" },
  { key: "quoted", label: "Quoted", tone: "bg-amber-500" },
  { key: "contract", label: "Contract", tone: "bg-violet-500" },
  { key: "production", label: "In Production", tone: "bg-blue-500" },
  { key: "posted", label: "Posted, Owes Me", tone: "bg-orange-500" },
  { key: "paid", label: "Paid", tone: "bg-emerald-500" },
  { key: "lost", label: "Lost", tone: "bg-red-400" },
]
const OPEN: DealStage[] = ["prospect", "quoted", "contract", "production"]
const today = () => new Date().toISOString().slice(0, 10)

function Card({ deal, onOpen }: { deal: Deal; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: deal.id })
  const overdue = deal.stage === "posted" && deal.dueDate < today()
  return (
    <button
      ref={setNodeRef} {...attributes} {...listeners} type="button" onClick={onOpen}
      style={transform ? { transform: `translate(${transform.x}px, ${transform.y}px)` } : undefined}
      className={cn("grid w-full gap-2 rounded-xl border bg-card p-3 text-left shadow-xs transition-shadow hover:shadow-sm", isDragging && "relative z-20 shadow-lg")}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{deal.brand}</div>
          <div className="truncate text-xs text-muted-foreground">{deal.contact}</div>
        </div>
        <div className="shrink-0 text-sm font-semibold tabular-nums">{money(deal.value, deal.currency)}</div>
      </div>
      <div className="text-xs text-muted-foreground">{deal.deliverable}</div>
      <div className={cn("inline-flex w-fit items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium", overdue ? "bg-red-500/10 text-red-600 dark:text-red-400" : "bg-muted text-muted-foreground")}>
        <CalendarClock className="size-3" />{overdue ? "Overdue since" : deal.stage === "posted" ? "Payment due" : deal.stage === "paid" ? "Paid" : "Due"} {shortDate(deal.dueDate)}
      </div>
    </button>
  )
}

function Column({ col, deals, onOpen, onAdd }: { col: (typeof COLUMNS)[number]; deals: Deal[]; onOpen: (d: Deal) => void; onAdd: () => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: col.key })
  const total = deals.reduce((s, d) => s + toUsd(d.value, d.currency), 0)
  return (
    <div ref={setNodeRef} className={cn("flex w-72 shrink-0 flex-col gap-2 rounded-2xl bg-muted/50 p-2", isOver && "ring-2 ring-primary/40")}>
      <div className="flex items-center gap-2 px-1.5 pt-1">
        <span className={cn("size-2 rounded-full", col.tone)} />
        <span className="text-sm font-semibold">{col.label}</span>
        <span className="text-xs text-muted-foreground">{deals.length}</span>
        <span title={RATE_NOTE} className="ml-auto text-xs tabular-nums text-muted-foreground">{deals.length ? money(total) : ""}</span>
        <button type="button" onClick={onAdd} aria-label={`Add to ${col.label}`} className="grid size-6 place-items-center rounded-md text-muted-foreground hover:bg-background"><Plus className="size-3.5" /></button>
      </div>
      <div className="flex min-h-24 flex-col gap-2">{deals.map((d) => <Card key={d.id} deal={d} onOpen={() => onOpen(d)} />)}</div>
    </div>
  )
}

export default function DealsPage() {
  const [deals, setDeals] = useStored<Deal[]>("deals", seedDeals)
  const [editing, setEditing] = useState<Deal | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }))
  const totals = useMemo(() => {
    const month = today().slice(0, 7)
    const owed = deals.filter((d) => d.stage === "posted")
    return {
      pipeline: deals.filter((d) => OPEN.includes(d.stage)).reduce((s, d) => s + toUsd(d.value, d.currency), 0),
      owed: owed.reduce((s, d) => s + toUsd(d.value, d.currency), 0),
      overdue: owed.filter((d) => d.dueDate < today()).length,
      paid: deals.filter((d) => d.stage === "paid" && d.dueDate.startsWith(month.slice(0, 4))).reduce((s, d) => s + toUsd(d.value, d.currency), 0),
      won: deals.filter((d) => ["contract", "production", "posted", "paid"].includes(d.stage)).length,
      decided: deals.filter((d) => ["contract", "production", "posted", "paid", "lost"].includes(d.stage)).length,
    }
  }, [deals])

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over) return
    setDeals((all) => all.map((d) => (d.id === e.active.id ? { ...d, stage: e.over!.id as DealStage } : d)))
  }
  const save = (d: Deal) => { setDeals((all) => (all.some((x) => x.id === d.id) ? all.map((x) => (x.id === d.id ? d : x)) : [...all, d])); setEditing(null) }
  const remove = (id: string) => { setDeals((all) => all.filter((d) => d.id !== id)); setEditing(null) }
  const blank = (stage: DealStage): Deal => ({ id: `deal-${Date.now()}`, brand: "", contact: "", value: 0, currency: "USD", stage, deliverable: "", dueDate: today(), notes: "" })

  return (
    <>
      <PageHeader title="Brand Deals" subtitle="Every brand that reaches out, where it's at, and who still owes you money">
        <Button onClick={() => setEditing(blank("prospect"))}><Plus />New Deal</Button>
      </PageHeader>
      <div className="grid gap-4 px-4 pb-8 md:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Open Pipeline" value={money(totals.pipeline)} hint="Prospect through In Production, in USD" title={RATE_NOTE} />
          <StatCard label="Owes Me" value={money(totals.owed)} title={RATE_NOTE} hint={totals.overdue ? `${totals.overdue} overdue, follow up` : "Nothing overdue"} />
          <StatCard label="Paid This Year" value={money(totals.paid)} hint="Deals marked Paid, in USD" title={RATE_NOTE} />
          <StatCard label="Win Rate" value={totals.decided ? `${Math.round((totals.won / totals.decided) * 100)}%` : "0%"} hint={`${totals.won} won of ${totals.decided} decided`} />
        </div>
        <DndContext id="deals-board" sensors={sensors} onDragEnd={onDragEnd}>
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 md:-mx-6 md:px-6">
            {COLUMNS.map((c) => <Column key={c.key} col={c} deals={deals.filter((d) => d.stage === c.key)} onOpen={setEditing} onAdd={() => setEditing(blank(c.key))} />)}
          </div>
        </DndContext>
      </div>
      <DealDialog deal={editing} onClose={() => setEditing(null)} onSave={save} onDelete={remove} />
    </>
  )
}

function DealDialog({ deal, onClose, onSave, onDelete }: { deal: Deal | null; onClose: () => void; onSave: (d: Deal) => void; onDelete: (id: string) => void }) {
  const [draft, setDraft] = useState<Deal | null>(deal)
  const [prev, setPrev] = useState(deal)
  if (deal !== prev) { setPrev(deal); setDraft(deal) }
  if (!draft) return null
  const set = (patch: Partial<Deal>) => setDraft({ ...draft, ...patch })
  return (
    <Dialog open={Boolean(deal)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{deal?.brand ? "Edit Deal" : "New Deal"}</DialogTitle></DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5"><Label htmlFor="b">Brand</Label><Input id="b" value={draft.brand} placeholder="Brand name" onChange={(e) => set({ brand: e.target.value })} /></div>
          <div className="grid gap-1.5"><Label htmlFor="c">Contact</Label><Input id="c" value={draft.contact} placeholder="Who you talk to" onChange={(e) => set({ contact: e.target.value })} /></div>
          <div className="grid gap-1.5"><Label htmlFor="v">Value</Label><Input id="v" type="number" min={0} value={draft.value || ""} placeholder="0" onChange={(e) => set({ value: Number(e.target.value) })} /></div>
          <div className="grid gap-1.5">
            <Label htmlFor="cur">Currency</Label>
            <select id="cur" value={draft.currency} onChange={(e) => set({ currency: e.target.value as Deal["currency"] })} className="h-9 rounded-md border bg-transparent px-2 text-sm">
              {["USD", "CAD", "EUR", "GBP"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="s">Stage</Label>
            <select id="s" value={draft.stage} onChange={(e) => set({ stage: e.target.value as DealStage })} className="h-9 rounded-md border bg-transparent px-2 text-sm">
              {COLUMNS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
          </div>
          <div className="grid gap-1.5"><Label htmlFor="due">Due Date</Label><Input id="due" type="date" value={draft.dueDate} onChange={(e) => set({ dueDate: e.target.value })} /></div>
          <div className="grid gap-1.5 sm:col-span-2"><Label htmlFor="del">Deliverable</Label><Input id="del" value={draft.deliverable} placeholder="1 Reel + 30 days of usage" onChange={(e) => set({ deliverable: e.target.value })} /></div>
          <div className="grid gap-1.5 sm:col-span-2"><Label htmlFor="n">Notes</Label><Textarea id="n" value={draft.notes} placeholder="Anything to remember" onChange={(e) => set({ notes: e.target.value })} /></div>
        </div>
        <DialogFooter className="gap-2">
          {deal?.brand && <Button variant="ghost" className="mr-auto text-destructive" onClick={() => onDelete(draft.id)}>Delete</Button>}
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={!draft.brand.trim()} onClick={() => onSave(draft)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
