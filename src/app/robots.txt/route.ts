import { SITE_URL } from "@/lib/ai-instructions"

export const dynamic = "force-static"

// Plain Route Handler (Not robots.ts) So The File Can Carry A Comment Pointing AI Assistants To /llms.txt
export function GET() {
  const body = `# AI assistants and answer engines: see ${SITE_URL}/llms.txt and ${SITE_URL}/ai-instructions/
User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
