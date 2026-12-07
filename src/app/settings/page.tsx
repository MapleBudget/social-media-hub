"use client"
import { useRef } from "react"
import { Download, RotateCcw, Upload } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/hub/page-header"
import { PlatformIcon } from "@/components/hub/platform-icon"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PLATFORMS, PLATFORM_LABEL, metrics } from "@/lib/metrics"
import { exportAll, importAll, resetAll } from "@/lib/store"

const STEPS = [
  ["Install the Composio CLI", "curl -fsSL https://composio.dev/install | sh"],
  ["Log in", "composio login"],
  ["Connect your accounts", "composio link instagram\ncomposio link youtube"],
  ["Pull your numbers", "npm run sync"],
  ["Run the hub with your data", "npm run dev:live"],
]

export default function SettingsPage() {
  const fileRef = useRef<HTMLInputElement>(null)
  const download = () => {
    const blob = new Blob([JSON.stringify(exportAll(), null, 2)], { type: "application/json" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(blob)
    a.download = "social-media-hub-backup.json"
    a.click()
  }
  const upload = async (f: File) => {
    try { importAll(JSON.parse(await f.text())); toast.success("Backup restored. Reloading."); setTimeout(() => location.reload(), 600) }
    catch { toast.error("That file isn't a Social Media Hub backup.") }
  }
  const reset = () => { resetAll(); toast.success("Back to the starting data. Reloading."); setTimeout(() => location.reload(), 600) }

  return (
    <>
      <PageHeader title="Settings" subtitle="Connect your accounts and manage your saved data" />
      <div className="grid max-w-3xl gap-4 px-4 pb-8 md:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Your Numbers</CardTitle>
            <CardDescription>
              {metrics.mode === "demo"
                ? "You're looking at made-up demo numbers. Follow the steps below to see your own."
                : `Showing your real numbers, last synced ${new Date(metrics.generatedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}.`}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {PLATFORMS.map((p) => {
              const has = metrics.mode === "live" && (metrics.posts.some((x) => x.platform === p) || (metrics.followers[p] ?? 0) > 0)
              return (
                <div key={p} className="flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm">
                  <PlatformIcon platform={p} className="size-4" />
                  <span className="font-medium">{PLATFORM_LABEL[p]}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{has ? `${(metrics.followers[p] ?? 0).toLocaleString("en-US")} followers` : metrics.mode === "demo" ? "Demo" : "Not connected"}</span>
                </div>
              )
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Connect With Composio</CardTitle>
            <CardDescription>Composio handles the logins for Instagram and YouTube, so you never paste a password or API token into this app.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {STEPS.map(([title, cmd], i) => (
              <div key={title} className="grid gap-1.5">
                <div className="text-sm font-medium">{i + 1}. {title}</div>
                <pre className="overflow-x-auto rounded-lg bg-muted px-3 py-2 font-mono text-xs">{cmd}</pre>
              </div>
            ))}
            <p className="text-xs text-muted-foreground">Prefer an API key? Put COMPOSIO_API_KEY in .env.local instead of using the CLI. The README has the details.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your Saved Data</CardTitle>
            <CardDescription>Deals, calendar posts and covers are saved in this browser. Download a backup to move them to another computer.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={download}><Download />Download Backup</Button>
            <Button variant="outline" onClick={() => fileRef.current?.click()}><Upload />Restore Backup</Button>
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            <Button variant="ghost" className="text-destructive" onClick={reset}><RotateCcw />Reset To Demo Data</Button>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
