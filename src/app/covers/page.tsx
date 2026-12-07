"use client"
import { useEffect, useRef, useState } from "react"
import { Download, ImagePlus, Plus, Video } from "lucide-react"
import { PageHeader } from "@/components/hub/page-header"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { H, W, drawCover, loadImage, type CoverSpec } from "@/lib/cover-canvas"
import { shortDate } from "@/lib/format"
import { seedCovers } from "@/lib/seed"
import { useStored } from "@/lib/store"
import type { Cover } from "@/lib/types"
import { cn } from "@/lib/utils"

const ACCENTS = ["#e5484d", "#2f6bff", "#16a34a", "#f59e0b", "#8b5cf6", "#111111"]

export default function CoversPage() {
  const [covers, setCovers] = useStored<Cover[]>("covers", seedCovers)
  const [activeId, setActiveId] = useState(seedCovers[0]?.id ?? "")
  const active = covers.find((c) => c.id === activeId) ?? covers[0]
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [duration, setDuration] = useState(0)
  const [time, setTime] = useState(0)
  const [view, setView] = useState({ focusY: 0.4, zoom: 1 })
  const [rev, setRev] = useState(0)

  // Load The Cover's Saved Image Whenever The Selection Changes
  useEffect(() => {
    if (!active) return
    loadImage(active.image).then(setImg).catch(() => setImg(null))
  }, [active?.id, active?.image]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const c = canvasRef.current
    if (!c || !active) return
    const ctx = c.getContext("2d")!
    const spec: CoverSpec = { label: active.label, title: active.title, accent: active.accent, ...view }
    const v = videoRef.current
    if (videoUrl && v && v.videoWidth) drawCover(ctx, spec, v, v.videoWidth, v.videoHeight)
    else drawCover(ctx, spec, img, img?.naturalWidth ?? 0, img?.naturalHeight ?? 0)
  }, [active, img, view, videoUrl, rev])

  const update = (patch: Partial<Cover>) => setCovers((all) => all.map((c) => (c.id === active.id ? { ...c, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : c)))

  const onFile = (file: File) => {
    const url = URL.createObjectURL(file)
    if (file.type.startsWith("video/")) { setVideoUrl(url); setTime(0) }
    else {
      const r = new FileReader()
      r.onload = () => update({ image: String(r.result) })
      r.readAsDataURL(file)
    }
  }
  const seek = (t: number) => { setTime(t); if (videoRef.current) videoRef.current.currentTime = t }
  const useFrame = () => {
    const v = videoRef.current
    if (!v) return
    const c = document.createElement("canvas")
    const scale = Math.min(1, 1600 / v.videoWidth)
    c.width = v.videoWidth * scale; c.height = v.videoHeight * scale
    c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height)
    update({ image: c.toDataURL("image/jpeg", 0.88) })
    setVideoUrl(null)
  }
  const exportJpg = () => {
    canvasRef.current?.toBlob((b) => {
      if (!b) return
      const a = document.createElement("a")
      a.href = URL.createObjectURL(b)
      a.download = `${active.title.join(" ").replace(/[^\w\s-]/g, "").trim() || "cover"}.jpg`
      a.click()
    }, "image/jpeg", 0.92)
  }
  const add = () => {
    const c: Cover = { id: `cover-${Date.now()}`, label: "FREE GUIDE", title: ["Your New", "Video Title"], image: "/demo/covers/scene-2.svg", accent: "#e5484d", updatedAt: new Date().toISOString().slice(0, 10) }
    setCovers((all) => [c, ...all]); setActiveId(c.id); setVideoUrl(null)
  }

  if (!active) return null
  return (
    <>
      <PageHeader title="Covers" subtitle="Pick a frame, write the title and export a 1080x1920 cover for every post">
        <Button variant="outline" onClick={add}><Plus />New Cover</Button>
        <Button onClick={exportJpg}><Download />Export JPG</Button>
      </PageHeader>
      <div className="grid items-start gap-4 px-4 pb-8 md:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid content-start gap-4">
          <div className="grid items-start gap-4 sm:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
            <canvas ref={canvasRef} width={W} height={H} className="w-full max-w-[300px] rounded-xl border bg-white shadow-sm" />
            <Card className="gap-4 p-4">
              <div className="grid gap-1.5"><Label htmlFor="label">Label</Label><Input id="label" value={active.label} onChange={(e) => update({ label: e.target.value })} /></div>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="grid gap-1.5">
                  <Label htmlFor={`l${i}`}>Title Line {i + 1}</Label>
                  <Input id={`l${i}`} value={active.title[i] ?? ""} placeholder={i === 3 ? "Optional" : ""} onChange={(e) => { const t = [...active.title]; t[i] = e.target.value; update({ title: t.filter((x, j) => x || j < 3) }) }} />
                </div>
              ))}
              <div className="grid gap-1.5">
                <Label>Label Colour</Label>
                <div className="flex gap-2">
                  {ACCENTS.map((a) => <button key={a} type="button" aria-label={a} onClick={() => update({ accent: a })} className={cn("size-7 rounded-full border-2", active.accent === a ? "border-foreground" : "border-transparent")} style={{ background: a }} />)}
                </div>
              </div>
              <div className="grid gap-2"><Label>Photo Position</Label><Slider value={[view.focusY * 100]} onValueChange={(v) => setView((s) => ({ ...s, focusY: (Array.isArray(v) ? v[0] : v) / 100 }))} /></div>
              <div className="grid gap-2"><Label>Zoom</Label><Slider value={[view.zoom * 100]} min={100} max={200} onValueChange={(v) => setView((s) => ({ ...s, zoom: (Array.isArray(v) ? v[0] : v) / 100 }))} /></div>
            </Card>
          </div>
          <Card className="gap-3 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Video className="size-4 text-muted-foreground" />
              <div className="text-sm font-medium">Pick A Frame</div>
              <p className="text-xs text-muted-foreground">Upload your video, scrub to the frame you like, then use it as the photo. Everything stays in your browser.</p>
              <label className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-muted">
                <ImagePlus className="size-3.5" />Upload Video Or Photo
                <input type="file" accept="video/*,image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
              </label>
            </div>
            {videoUrl && (
              <div className="grid gap-2">
                <video ref={videoRef} src={videoUrl} muted playsInline className="hidden" onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)} onSeeked={() => setRev((r) => r + 1)} onLoadedData={() => setRev((r) => r + 1)} />
                <Slider value={[time]} min={0} max={duration || 1} step={0.05} onValueChange={(v) => seek(Array.isArray(v) ? v[0] : v)} />
                <div className="flex items-center justify-between text-xs text-muted-foreground"><span>{time.toFixed(1)}s of {duration.toFixed(1)}s</span><Button size="sm" onClick={useFrame}>Use This Frame</Button></div>
              </div>
            )}
          </Card>
        </div>
        <div className="grid content-start gap-3">
          <div className="text-sm font-medium">All Covers</div>
          <div className="grid grid-cols-3 gap-3 lg:grid-cols-2">
            {covers.map((c) => (
              <button key={c.id} type="button" onClick={() => { setActiveId(c.id); setVideoUrl(null) }} className={cn("overflow-hidden rounded-xl border bg-card text-left", c.id === active.id && "ring-2 ring-primary")}>
                <div className="aspect-[9/16] bg-white">
                  <div className="h-[46.875%] px-2 pt-[18%]">
                    <div className="truncate text-[8px] font-semibold" style={{ color: c.accent }}>{c.label}</div>
                    <div className="mt-1 line-clamp-3 text-[11px] font-semibold leading-tight text-zinc-900">{c.title.join(" ")}</div>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.image} alt="" className="h-[53.125%] w-full object-cover" />
                </div>
                <div className="px-2 py-1.5 text-[11px] text-muted-foreground">{shortDate(c.updatedAt)}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
