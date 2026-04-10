"use client"

import { useState, useEffect } from "react"
import { Sidebar, type PageType } from "@/components/pos/sidebar"
import { TopBar } from "@/components/pos/top-bar"
import { POSPage } from "@/components/pos/pos-page"
import { DashboardPage } from "@/components/pos/dashboard-page"
import { InventoryPage } from "@/components/pos/inventory-page"
import { AttendancePage } from "@/components/pos/attendance-page"
import { SettingsPage } from "@/components/pos/settings-page"
import { 
  loadMenu, 
  saveMenu, 
  loadStock, 
  saveStock, 
  type MenuItemData 
} from "@/lib/menuData"
import { type Transaction, type AttendanceRecord } from "@/lib/pos-data"

export default function MusatSpacePOS() {
  const [page, setPage] = useState<PageType>("pos")
  const [menu, setMenu] = useState<MenuItemData[]>([])
  const [stock, setStock] = useState<Record<string, number>>({})
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  // Load menu and stock from localStorage on mount
  useEffect(() => {
    const loadedMenu = loadMenu()
    const loadedStock = loadStock(loadedMenu)
    setMenu(loadedMenu)
    setStock(loadedStock)
    setIsLoaded(true)
  }, [])

  // Save menu to localStorage when it changes
  useEffect(() => {
    if (isLoaded && menu.length > 0) {
      saveMenu(menu)
    }
  }, [menu, isLoaded])

  // Save stock to localStorage when it changes
  useEffect(() => {
    if (isLoaded && Object.keys(stock).length > 0) {
      saveStock(stock)
    }
  }, [stock, isLoaded])

  const lowStockCount = menu.filter((i) => (stock[i.id] ?? 0) <= 5).length

  // Show loading state until data is loaded from localStorage
  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#F5F5F0]">
        <div className="text-center">
          <div className="mb-3 text-4xl">🌿</div>
          <div className="font-serif text-lg font-bold text-[#1B3D2F]">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar page={page} setPage={setPage} lowStockCount={lowStockCount} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar page={page} />

        <div className="flex flex-1 flex-col overflow-hidden">
          {page === "pos" && (
            <POSPage
              menu={menu}
              stock={stock}
              setStock={setStock}
              transactions={transactions}
              setTransactions={setTransactions}
            />
          )}
          {page === "dashboard" && <DashboardPage transactions={transactions} />}
          {page === "inventory" && (
            <InventoryPage 
              menu={menu} 
              setMenu={setMenu} 
              stock={stock} 
              setStock={setStock} 
            />
          )}
          {page === "attendance" && (
            <AttendancePage attendance={attendance} setAttendance={setAttendance} />
          )}
          {page === "settings" && <SettingsPage />}
        </div>
      </div>
    </div>
  )
}
