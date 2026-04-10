"use client"

import { LeafAccent } from "./leaf-accent"

export type PageType = "pos" | "dashboard" | "inventory" | "attendance" | "settings"

interface SidebarProps {
  page: PageType
  setPage: (page: PageType) => void
  lowStockCount: number
}

export function Sidebar({ page, setPage, lowStockCount }: SidebarProps) {
  const navItems = [
    { id: "pos", label: "POS", emoji: "☕" },
    { id: "dashboard", label: "Dashboard", emoji: "📊" },
    { id: "inventory", label: "Inventory", emoji: "📦" },
    { id: "attendance", label: "Attendance", emoji: "👤" },
    { id: "settings", label: "Settings", emoji: "⚙️" },
  ] as const

  return (
    <div className="relative flex w-[210px] shrink-0 flex-col overflow-hidden bg-[#1B3D2F] p-6">
      {/* Decorative leaves */}
      <LeafAccent className="pointer-events-none absolute -right-4 -top-3 h-24 w-20 rotate-[25deg]" />
      <LeafAccent className="pointer-events-none absolute -left-5 bottom-5 h-[90px] w-[70px] -rotate-[30deg]" />

      {/* Logo */}
      <div className="mb-8 border-b border-white/10 pb-5">
        <div className="mb-0.5 text-[10px] uppercase tracking-[3px] text-white/40">
          Jungle Brew
        </div>
        <div className="font-serif text-lg font-black leading-tight text-[#F5F5F0]">
          Musat
          <br />
          Space
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map((item) => {
          const isActive = page === item.id
          return (
            <div key={item.id} className="relative">
              <button
                onClick={() => setPage(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl border-none px-3.5 py-2.5 text-left text-[13px] transition-all ${
                  isActive
                    ? "bg-white/[0.13] font-bold text-[#F5F5F0]"
                    : "bg-transparent font-medium text-white/50 hover:bg-white/[0.07] hover:text-white/70"
                }`}
              >
                <span className="text-base">{item.emoji}</span>
                <span>{item.label}</span>
                {isActive && (
                  <div className="ml-auto h-1 w-1 rounded-full bg-[#8BAF97]" />
                )}
              </button>
              {item.id === "inventory" && lowStockCount > 0 && (
                <div className="absolute right-4 top-2 rounded-[10px] bg-[#e55] px-1.5 py-px text-[9px] font-extrabold text-white">
                  {lowStockCount}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      <div className="border-t border-white/[0.07] pt-4 text-center text-[10px] text-white/25">
        Musat Space POS v1.1
      </div>
    </div>
  )
}
