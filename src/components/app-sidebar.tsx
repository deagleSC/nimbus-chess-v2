"use client"

import * as React from "react"
import {
  Castle,
  LayoutDashboard,
  Puzzle,
  FileText,
  History,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { SidebarBranding } from "@/components/sidebar-branding"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

// Menu items
const data = {
  navMain: [
    {
      title: "Home",
      url: "/home",
      icon: Castle,
    },
    {
      title: "Analysis",
      url: "/analysis",
      icon: LayoutDashboard,
    },
    {
      title: "Tactics Trainer",
      url: "/puzzles",
      icon: Puzzle,
    },
    {
      title: "History",
      url: "/history",
      icon: History,
    },
    // {
    //   title: "Game History",
    //   url: "/dashboard/history",
    //   icon: FileText,
    // },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarBranding />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
         <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
