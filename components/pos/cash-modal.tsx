"use client"

import { useState } from "react"
import { formatRupiah } from "@/lib/pos-data"

interface CashModalProps {
  total: number
  onConfirm: (cashGiven: number) => void
  onCancel: () => void
}

export function CashModal({ total, onConfirm, onCancel }: CashModalProps) {
  const [cash, setCash] = useState("")
  const presets = [50000, 100000, 150000, 200000]
  const cashNum = parseInt(cash.replace(/\D/g, "")) || 0
  const change = cashNum - total

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-[rgba(10,25,18,0.6)] p-5 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-[440px] overflow-y-auto rounded-[20px] bg-white p-7 shadow-[0_24px_80px_rgba(10,25,18,0.3)]">
        <div className="mb-1 text-[13px] uppercase tracking-[3px] text-[#8BAF97]">
          Cash Payment
        </div>
        <div className="mb-5 font-serif text-[28px] font-extrabold text-[#1B3D2F]">
          {formatRupiah(total)}
        </div>

        <div className="mb-3">
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.5px] text-[#8BAF97]">
            Cash Received (Rp)
          </label>
          <input
            type="number"
            value={cash}
            onChange={(e) => setCash(e.target.value)}
            placeholder="Enter amount..."
            className="w-full rounded-[10px] border-[1.5px] border-[#D8E8DF] bg-[#FAFCFB] px-3.5 py-2.5 text-sm text-[#1B3D2F] outline-none focus:border-[#8BAF97]"
            autoFocus
          />
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p}
              onClick={() => setCash(String(p))}
              className="flex-[1_1_40%] rounded-xl border-[1.5px] border-[#C5D8CC] bg-transparent px-2 py-2 text-xs font-semibold text-[#1B3D2F] transition-colors hover:bg-[#E8F0EB]"
            >
              {formatRupiah(p)}
            </button>
          ))}
        </div>

        {cashNum > 0 && (
          <div
            className={`mb-4 rounded-[10px] border px-3.5 py-2.5 ${
              change >= 0 ? "border-[#2D5A40] bg-[#E8F5ED]" : "border-[#e55] bg-[#FEE8E8]"
            }`}
          >
            <div className="text-xs text-[#555]">Change</div>
            <div
              className={`text-[22px] font-extrabold ${change >= 0 ? "text-[#1B3D2F]" : "text-[#c33]"}`}
            >
              {change >= 0 ? formatRupiah(change) : "⚠ Not enough"}
            </div>
          </div>
        )}

        <button
          onClick={() => onConfirm(cashNum)}
          disabled={change < 0 || cashNum === 0}
          className={`mb-2.5 w-full rounded-xl bg-[#1B3D2F] px-5 py-3.5 text-sm font-bold text-[#F5F5F0] transition-opacity ${
            change < 0 || cashNum === 0 ? "opacity-50" : "hover:opacity-90"
          }`}
        >
          ✅ Confirm Payment
        </button>
        <button
          onClick={onCancel}
          className="w-full rounded-xl border-[1.5px] border-[#C5D8CC] bg-transparent px-5 py-3.5 text-sm font-semibold text-[#1B3D2F] transition-colors hover:bg-[#F5F5F0]"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
