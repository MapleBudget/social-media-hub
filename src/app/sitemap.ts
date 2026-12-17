import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/ai-instructions"

export const dynamic = "force-static"

const PATHS = ["/", "/calendar/", "/deals/", "/covers/", "/settings/", "/ai-instructions/"]

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((p) => ({ url: `${SITE_URL}${p}` }))
}
