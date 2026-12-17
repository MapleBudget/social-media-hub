"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarDays, Handshake, House, ImageIcon, Settings } from "lucide-react"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarMenu,
  SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar"
import { metrics } from "@/lib/metrics"

const NAV = [
  { href: "/", label: "Home", icon: House },
  { href: "/calendar/", label: "Calendar", icon: CalendarDays },
  { href: "/deals/", label: "Brand Deals", icon: Handshake },
  { href: "/covers/", label: "Covers", icon: ImageIcon },
]

export function AppSidebar() {
  const path = usePathname()
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href.replace(/\/$/, "")))
  const initials = metrics.creator.name.split(" ").map((w) => w[0]).join("").slice(0, 2) || "SH"
  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="grid size-8 place-items-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">{initials}</div>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-sm font-semibold">{metrics.creator.name || "Social Media Hub"}</div>
            <div className="truncate text-xs text-muted-foreground">{metrics.creator.handle || "Command Center"}</div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map((n) => (
                <SidebarMenuItem key={n.href}>
                  <SidebarMenuButton isActive={active(n.href)} render={<Link href={n.href} />} className="data-active:bg-primary data-active:text-primary-foreground">
                    <n.icon />
                    <span>{n.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton isActive={active("/settings/")} render={<Link href="/settings/" />}>
              <Settings />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="px-2 pb-1 text-[11px] text-muted-foreground">
          {metrics.mode === "demo" ? "Demo data. Connect your accounts in Settings." : `Live data, synced ${new Date(metrics.generatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
        </div>
        <Link href="/ai-instructions/" className="px-2 pb-1 text-[11px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          AI Instructions
        </Link>
      </SidebarFooter>
    </Sidebar>
  )
}
