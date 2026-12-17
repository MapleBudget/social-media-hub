import { aiInstructionsMarkdown } from "@/lib/ai-instructions"

export const dynamic = "force-static"

export function GET() {
  return new Response(aiInstructionsMarkdown(), { headers: { "Content-Type": "text/markdown; charset=utf-8" } })
}
