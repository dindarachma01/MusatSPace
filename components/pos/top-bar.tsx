"use client"

import { useEffect, useState } from "react"
import { formatDate } from "@/lib/pos-data"
import { type PageType } from "./sidebar"

interface TopBarProps {
  page: PageType
}

const pageTitles: Record<PageType, string> = {
  pos: "Point of Sale",
  dashboard: "Dashboard",
  inventory: "Inventory",
  attendance: "Attendance",
  settings: "Settings",
}

export function TopBar({ page }: TopBarProps) {
  const [currentTime, setCurrentTime] = useState<string>("")

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(
        new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
      )
    }
    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex h-14 shrink-0 items-center gap-4 border-b border-[#E8F0EB] bg-white px-6 shadow-[0_1px_4px_rgba(27,61,47,0.04)]">
      <div className="flex-1 font-serif text-sm font-bold text-[#1B3D2F]">
        {pageTitles[page]}
      </div>
      <div className="text-xs text-[#8BAF97]">
        {formatDate()} - {currentTime}
      </div>
    </div>
  )
}
