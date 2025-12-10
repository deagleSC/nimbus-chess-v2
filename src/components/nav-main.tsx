"use client"

import { type LucideIcon } from "lucide-react"
import { usePathname } from "next/navigation"
import Link from "next/link"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon: LucideIcon
  }[]
}) {
  const pathname = usePathname()

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Platform</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
           const isActive = pathname === item.url || (item.url !== '/home' && pathname.startsWith(item.url));
           
           return (
            <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild tooltip={item.title} isActive={isActive}>
                <Link href={item.url}>
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
           )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
