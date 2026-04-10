"use client"

import { useState } from "react"
import {
  formatRupiah,
  formatDate,
  formatTime,
  sendTransactionToSheets,
  type CartItem,
  type Transaction,
} from "@/lib/pos-data"
import {
  getCategoriesFromMenu,
  getItemsByCategoryFromMenu,
  calculatePricing,
  getCategoryEmoji,
  type MenuItemData,
} from "@/lib/menuData"
import { QRISModal } from "./qris-modal"
import { CashModal } from "./cash-modal"
import { ReceiptModal } from "./receipt-modal"

interface POSPageProps {
  menu: MenuItemData[]
  stock: Record<string, number>
  setStock: React.Dispatch<React.SetStateAction<Record<string, number>>>
  transactions: Transaction[]
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>
}

export function POSPage({ menu, stock, setStock, transactions, setTransactions }: POSPageProps) {
  const categories = getCategoriesFromMenu(menu)
  const [cart, setCart] = useState<CartItem[]>([])
  const [activeCategory, setActiveCategory] = useState(categories[0] || "Coffee")
  const [paymentModal, setPaymentModal] = useState<"cash" | "qris" | null>(null)
  const [receipt, setReceipt] = useState<Transaction | null>(null)
  const [sheetsStatus, setSheetsStatus] = useState<"sending" | "sent" | "failed" | null>(null)

  const currentItems = getItemsByCategoryFromMenu(menu, activeCategory)

  const addToCart = (item: MenuItemData) => {
    if ((stock[item.id] ?? 0) <= 0) return
    setCart((prev) => {
      const exists = prev.find((c) => c.id === item.id)
      if (exists) return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c))
      return [...prev, { id: item.id, name: item.name, price: item.price, qty: 1 }]
    })
    setStock((prev) => ({ ...prev, [item.id]: (prev[item.id] ?? 0) - 1 }))
  }

  const changeQty = (id: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((c) => {
          if (c.id !== id) return c
          const newQty = c.qty + delta
          if (newQty <= 0) return null
          setStock((s) => ({ ...s, [id]: (s[id] ?? 0) - delta }))
          return { ...c, qty: newQty }
        })
        .filter(Boolean) as CartItem[]
    })
    if (delta < 0) {
      const item = cart.find((c) => c.id === id)
      if (item && item.qty === 1) {
        setStock((s) => ({ ...s, [id]: (s[id] ?? 0) + 1 }))
      }
    }
  }

  const removeItem = (id: string) => {
    const item = cart.find((c) => c.id === id)
    if (item) setStock((s) => ({ ...s, [id]: (s[id] ?? 0) + item.qty }))
    setCart((prev) => prev.filter((c) => c.id !== id))
  }

  const clearCart = () => {
    cart.forEach((item) => setStock((s) => ({ ...s, [item.id]: (s[item.id] ?? 0) + item.qty })))
    setCart([])
  }

  // Stock control buttons (separate from cart)
  const adjustStock = (id: string, delta: number) => {
    setStock((prev) => {
      const newVal = Math.max(0, (prev[id] ?? 0) + delta)
      return { ...prev, [id]: newVal }
    })
  }

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0)
  const pricing = calculatePricing(subtotal)

  const finalizeTransaction = async (paymentMethod: "Cash" | "QRIS", cashGiven: number | null = null) => {
    const now = new Date()
    const trx: Transaction = {
      id: `TRX${Date.now()}`,
      date: formatDate(now),
      time: formatTime(now),
      items: cart.map((c) => ({ name: c.name, qty: c.qty, price: c.price })),
      subtotal: pricing.subtotal,
      service: pricing.service,
      tax: pricing.tax,
      total: pricing.total,
      paymentMethod,
      cashGiven,
    }
    setTransactions((prev) => [trx, ...prev])
    setCart([])
    setPaymentModal(null)
    setReceipt(trx)
    setSheetsStatus("sending")
    const result = await sendTransactionToSheets(trx)
    setSheetsStatus(result.success ? "sent" : "failed")
    setTimeout(() => setSheetsStatus(null), 4000)
  }

  return (
    <div className="flex h-full">
      {/* LEFT: Menu */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Category Tabs */}
        <div className="mb-5 flex gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full border-2 border-[#1B3D2F] px-5 py-2 text-[13px] font-bold capitalize tracking-wider transition-all ${
                activeCategory === cat
                  ? "bg-[#1B3D2F] text-[#F5F5F0]"
                  : "bg-transparent text-[#1B3D2F] hover:bg-[#1B3D2F]/10"
              }`}
            >
              {getCategoryEmoji(cat)} {cat}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3.5">
          {currentItems.map((item) => {
            const inStock = (stock[item.id] ?? 0) > 0
            const inCart = cart.find((c) => c.id === item.id)
            return (
              <div
                key={item.id}
                className={`relative rounded-2xl border-2 px-3 py-4 text-center transition-all ${
                  inCart
                    ? "border-[#1B3D2F] bg-[#1B3D2F] shadow-[0_4px_20px_rgba(27,61,47,0.25)]"
                    : "border-[#D8E8DF] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
                } ${!inStock ? "opacity-45" : ""}`}
              >
                {/* Stock adjustment buttons */}
                <div className="absolute right-1.5 top-1.5 flex gap-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); adjustStock(item.id, -1) }}
                    className={`flex h-5 w-5 items-center justify-center rounded text-xs font-bold transition-colors ${
                      inCart
                        ? "bg-white/20 text-white hover:bg-white/30"
                        : "bg-[#E8F0EB] text-[#1B3D2F] hover:bg-[#C5D8CC]"
                    }`}
                    title="Decrease stock"
                  >
                    -
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); adjustStock(item.id, 1) }}
                    className={`flex h-5 w-5 items-center justify-center rounded text-xs font-bold transition-colors ${
                      inCart
                        ? "bg-white/20 text-white hover:bg-white/30"
                        : "bg-[#E8F0EB] text-[#1B3D2F] hover:bg-[#C5D8CC]"
                    }`}
                    title="Increase stock"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() => addToCart(item)}
                  disabled={!inStock}
                  className={`w-full ${!inStock ? "cursor-not-allowed" : "cursor-pointer"}`}
                >
                  <div className="mb-2 text-[32px]">{item.emoji || "📦"}</div>
                  <div
                    className={`mb-1 text-[13px] font-bold leading-tight ${
                      inCart ? "text-[#F5F5F0]" : "text-[#1B3D2F]"
                    }`}
                  >
                    {item.name}
                  </div>
                  <div
                    className={`text-xs font-semibold ${inCart ? "text-[#8BAF97]" : "text-[#6B9080]"}`}
                  >
                    {formatRupiah(item.price)}
                  </div>
                  <div className={`mt-1 text-[10px] ${inCart ? "text-[#8BAF97]" : "text-[#999]"}`}>
                    {inStock ? `Stock: ${stock[item.id] ?? 0}` : "Out of Stock"}
                  </div>
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* RIGHT: Cart */}
      <div className="flex w-[330px] shrink-0 flex-col bg-[#1B3D2F] p-[18px] pt-6">
        <div className="mb-5 flex items-center justify-between">
          <div className="font-serif text-base font-extrabold tracking-wide text-[#F5F5F0]">
            Order
          </div>
          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-[#F5F5F0] transition-colors hover:bg-white/20"
            >
              Clear all
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="flex flex-1 items-center justify-center text-center text-[13px] text-white/35">
            <div>
              <div className="mb-2 text-4xl">🌿</div>
              <div>Tap items to add</div>
            </div>
          </div>
        ) : (
          <div className="mb-4 flex-1 overflow-y-auto">
            {cart.map((item) => (
              <div key={item.id} className="mb-3 rounded-xl bg-white/[0.07] p-3">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#F5F5F0]">{item.name}</span>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-0 text-sm text-white/40 transition-colors hover:text-white/70"
                  >
                    x
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => changeQty(item.id, -1)}
                      className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/15 text-base font-bold text-[#F5F5F0] transition-colors hover:bg-white/25"
                    >
                      -
                    </button>
                    <span className="min-w-[16px] text-center font-bold text-[#F5F5F0]">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => changeQty(item.id, 1)}
                      disabled={(stock[item.id] ?? 0) <= 0}
                      className={`flex h-6 w-6 items-center justify-center rounded-lg bg-white/15 text-base font-bold text-[#F5F5F0] transition-colors hover:bg-white/25 ${
                        (stock[item.id] ?? 0) <= 0 ? "opacity-40" : ""
                      }`}
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs font-semibold text-[#8BAF97]">
                    {formatRupiah(item.price * item.qty)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Price Breakdown */}
        <div className="mb-4 border-t border-white/[0.12] pt-3.5">
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-white/50">
            <span>Subtotal</span>
            <span>{formatRupiah(pricing.subtotal)}</span>
          </div>
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-white/50">
            <span>Service (5%)</span>
            <span>{formatRupiah(pricing.service)}</span>
          </div>
          <div className="mb-2 flex items-center justify-between text-[11px] text-white/50">
            <span>Tax PPN (10%)</span>
            <span>{formatRupiah(pricing.tax)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-2">
            <span className="text-xs font-semibold text-white/70">Total</span>
            <span className="font-serif text-[22px] font-black text-[#F5F5F0]">
              {formatRupiah(pricing.total)}
            </span>
          </div>
        </div>

        {/* Sheets status */}
        {sheetsStatus && (
          <div
            className={`mb-2 text-center text-[11px] ${
              sheetsStatus === "sent"
                ? "text-[#8BAF97]"
                : sheetsStatus === "failed"
                  ? "text-[#ff9999]"
                  : "text-[#ccc]"
            }`}
          >
            {sheetsStatus === "sending" && "Syncing to Google Sheets..."}
            {sheetsStatus === "sent" && "Saved to Google Sheets"}
            {sheetsStatus === "failed" && "Sheets sync failed (check URL)"}
          </div>
        )}

        {/* Payment Buttons */}
        <div className="flex flex-col gap-2">
          <button
            disabled={cart.length === 0}
            onClick={() => setPaymentModal("cash")}
            className={`w-full rounded-xl bg-[#F5F5F0] px-5 py-3 text-sm font-bold text-[#1B3D2F] transition-opacity ${
              cart.length === 0 ? "opacity-40" : "hover:opacity-90"
            }`}
          >
            Cash
          </button>
          <button
            disabled={cart.length === 0}
            onClick={() => setPaymentModal("qris")}
            className={`w-full rounded-xl border border-white/20 bg-white/[0.12] px-5 py-3 text-sm font-bold text-[#F5F5F0] transition-opacity ${
              cart.length === 0 ? "opacity-40" : "hover:bg-white/20"
            }`}
          >
            QRIS
          </button>
        </div>
      </div>

      {/* Modals */}
      {paymentModal === "cash" && (
        <CashModal
          total={pricing.total}
          onCancel={() => setPaymentModal(null)}
          onConfirm={(cashGiven) => finalizeTransaction("Cash", cashGiven)}
        />
      )}
      {paymentModal === "qris" && (
        <QRISModal
          total={pricing.total}
          onCancel={() => setPaymentModal(null)}
          onConfirm={() => finalizeTransaction("QRIS")}
        />
      )}
      {receipt && <ReceiptModal transaction={receipt} onClose={() => setReceipt(null)} />}
    </div>
  )
}
