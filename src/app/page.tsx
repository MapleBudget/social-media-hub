"use client"
import { useMemo, useState } from "react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { PageHeader } from "@/components/hub/page-header"
import { PlatformIcon } from "@/components/hub/platform-icon"
import { Segmented } from "@/components/hub/segmented"
import { StatCard } from "@/components/hub/stat-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { compact, delta, pct, shortDate } from "@/lib/format"
import { PLATFORMS, PLATFORM_LABEL, bestDay, metrics, postsIn, sendsPer1k, series, summary, type Filter } from "@/lib/metrics"

const viewsConfig = { views: { label: "Views", color: "var(--chart-1)" } } satisfies ChartConfig
const netConfig = { net: { label: "Net Followers", color: "var(--chart-2)" } } satisfies ChartConfig
const dayConfig = { avg: { label: "Avg Views Per Post", color: "var(--chart-3)" } } satisfies ChartConfig

export default function Home() {
  const [platform, setPlatform] = useState<Filter["platform"]>("all")
  const [days, setDays] = useState<Filter["days"]>(30)
  const f = { platform, days }
  const s = useMemo(() => summary(f), [platform, days]) // eslint-disable-line react-hooks/exhaustive-deps
  const data = useMemo(() => series(f), [platform, days]) // eslint-disable-line react-hooks/exhaustive-deps
  const posts = useMemo(() => [...postsIn({ ...f, days: 90 })].sort((a, b) => b.views - a.views), [platform]) // eslint-disable-line react-hooks/exhaustive-deps
  const week = useMemo(() => bestDay(f), [platform]) // eslint-disable-line react-hooks/exhaustive-deps
  const available = PLATFORMS.filter((p) => metrics.daily.some((d) => d.platform === p) || metrics.posts.some((x) => x.platform === p))
  const tick = (d: string) => shortDate(d)

  return (
    <>
      <PageHeader title="Home" subtitle={`How your content is doing across ${available.map((p) => PLATFORM_LABEL[p]).join(", ")}`}>
        <Segmented value={platform} onChange={setPlatform} options={[{ value: "all", label: "All" }, ...available.map((p) => ({ value: p, label: <><PlatformIcon platform={p} />{PLATFORM_LABEL[p]}</> }))]} />
        <Segmented value={days} onChange={setDays} options={[7, 30, 90].map((d) => ({ value: d as Filter["days"], label: `${d}D` }))} />
      </PageHeader>
      <div className="grid gap-4 px-4 pb-8 md:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Views" value={compact(s.views.now)} change={delta(s.views.now, s.views.before)} hint={`vs the previous ${days} days`} />
          <StatCard label="Engagement Rate" value={pct(s.engagement.now)} change={delta(s.engagement.now, s.engagement.before)} hint="Likes, comments, shares and saves per view" />
          <StatCard label="Net Followers" value={`${s.net.now >= 0 ? "+" : ""}${compact(s.net.now)}`} change={delta(s.net.now, s.net.before)} hint={`${compact(s.followers)} followers in total`} />
          <StatCard label="Sends And Saves" value={`${s.sends.now.toFixed(1)}`} hint={`Per 1,000 people reached, ${s.posts} posts`} />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Views</CardTitle>
              <CardDescription>Daily views over the last {days} days</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={viewsConfig} className="aspect-auto h-64 w-full">
                <AreaChart data={data} margin={{ left: 0, right: 8 }}>
                  <defs>
                    <linearGradient id="fillViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-views)" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="var(--color-views)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={28} tickFormatter={tick} />
                  <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={(v) => compact(v)} />
                  <ChartTooltip content={<ChartTooltipContent labelFormatter={(v) => shortDate(String(v))} />} />
                  <Area dataKey="views" type="monotone" stroke="var(--color-views)" strokeWidth={2} fill="url(#fillViews)" />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Net Followers</CardTitle>
              <CardDescription>Gained minus lost, per day</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={netConfig} className="aspect-auto h-64 w-full">
                <BarChart data={data} margin={{ left: 0, right: 4 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={28} tickFormatter={tick} />
                  <YAxis tickLine={false} axisLine={false} width={32} />
                  <ChartTooltip content={<ChartTooltipContent labelFormatter={(v) => shortDate(String(v))} />} />
                  <Bar dataKey="net" fill="var(--color-net)" radius={3} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Best Day To Post</CardTitle>
              <CardDescription>{week.best.avg ? `${week.best.full}s average ${compact(week.best.avg)} views per post` : "Post a few more times to see a pattern"}</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={dayConfig} className="aspect-auto h-52 w-full">
                <BarChart data={week.rows} margin={{ left: 0, right: 4 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis tickLine={false} axisLine={false} width={40} tickFormatter={(v) => compact(v)} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="avg" fill="var(--color-avg)" radius={4} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Audience</CardTitle>
              <CardDescription>Where your followers are and how old they are</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 sm:grid-cols-2">
              {[["Top Countries", metrics.audience.countries], ["Age", metrics.audience.ages]].map(([title, rows]) => (
                <div key={title as string} className="grid gap-2.5">
                  <div className="text-xs font-medium text-muted-foreground">{title as string}</div>
                  {(rows as { label: string; share: number }[]).length === 0 && <div className="text-sm text-muted-foreground">Not available yet</div>}
                  {(rows as { label: string; share: number }[]).map((r) => (
                    <div key={r.label} className="grid gap-1">
                      <div className="flex justify-between text-sm"><span>{r.label}</span><span className="tabular-nums text-muted-foreground">{pct(r.share, 0)}</span></div>
                      <div className="h-1.5 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${r.share * 100}%` }} /></div>
                    </div>
                  ))}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Top Posts</CardTitle>
            <CardDescription>Your last 90 days, ranked by views. Sends and saves per 1,000 reached shows what people valued most.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Post</TableHead>
                  <TableHead className="text-right">Views</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">Likes</TableHead>
                  <TableHead className="hidden text-right md:table-cell">Shares</TableHead>
                  <TableHead className="hidden text-right md:table-cell">Saves</TableHead>
                  <TableHead className="text-right">Sends Per 1K</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {posts.slice(0, 10).map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="max-w-[16rem] sm:max-w-md">
                      <div className="flex items-center gap-2">
                        <PlatformIcon platform={p.platform} className="size-3.5 shrink-0 text-muted-foreground" />
                        <a href={p.url} target="_blank" rel="noreferrer" className="truncate font-medium hover:underline">{p.title}</a>
                      </div>
                      <div className="pl-5.5 text-xs text-muted-foreground">{shortDate(p.date)}</div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{compact(p.views)}</TableCell>
                    <TableCell className="hidden text-right tabular-nums sm:table-cell">{compact(p.likes)}</TableCell>
                    <TableCell className="hidden text-right tabular-nums md:table-cell">{compact(p.shares)}</TableCell>
                    <TableCell className="hidden text-right tabular-nums md:table-cell">{compact(p.saves)}</TableCell>
                    <TableCell className="text-right tabular-nums">{sendsPer1k(p).toFixed(1)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
