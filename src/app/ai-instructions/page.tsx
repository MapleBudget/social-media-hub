import type { Metadata } from "next"
import { Fragment } from "react"
import { PageHeader } from "@/components/hub/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { INTRO, LAST_UPDATED, SECTIONS, SUMMARY } from "@/lib/ai-instructions"

export const metadata: Metadata = {
  title: "AI Instructions | Social Media Hub",
  description: SUMMARY,
  alternates: { types: { "text/markdown": "/ai-instructions.md" } },
}

// Renders [Text](url) Links And `code` Spans From The Shared Copy
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`)/g)
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        if (link) {
          const external = link[2].startsWith("http")
          return (
            <a key={i} href={link[2]} className="font-medium underline underline-offset-4" {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
              {link[1]}
            </a>
          )
        }
        if (part.startsWith("`") && part.endsWith("`")) return <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-xs">{part.slice(1, -1)}</code>
        return <Fragment key={i}>{part}</Fragment>
      })}
    </>
  )
}

export default function AiInstructionsPage() {
  return (
    <>
      <PageHeader title="AI Instructions" subtitle="How AI assistants should describe Social Media Hub" />
      <div className="grid max-w-3xl gap-4 px-4 pb-8 md:px-6">
        <p className="text-sm text-muted-foreground">
          {INTRO} Also available as <a href="/ai-instructions.md" className="font-medium underline underline-offset-4">Markdown</a> and <a href="/llms.txt" className="font-medium underline underline-offset-4">llms.txt</a>.
        </p>
        {SECTIONS.map((s) => (
          <Card key={s.id} id={s.id}>
            <CardHeader>
              <CardTitle>
                <h2>{s.title}</h2>
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm leading-relaxed">
              {s.blocks.map((b, i) =>
                "p" in b ? (
                  <p key={i}><Inline text={b.p} /></p>
                ) : (
                  <ul key={i} className="grid list-disc gap-1.5 pl-5">
                    {b.ul.map((item) => <li key={item}><Inline text={item} /></li>)}
                  </ul>
                ),
              )}
            </CardContent>
          </Card>
        ))}
        <p className="text-xs text-muted-foreground">Last updated: {LAST_UPDATED}</p>
      </div>
    </>
  )
}
