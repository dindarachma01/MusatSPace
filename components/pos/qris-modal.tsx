"use client"

import { useState } from "react"
import { formatRupiah } from "@/lib/pos-data"

interface QRISModalProps {
  total: number
  onConfirm: () => void
  onCancel: () => void
}

export function QRISModal({ total, onConfirm, onCancel }: QRISModalProps) {
  const [scanning, setScanning] = useState(false)
  const [done, setDone] = useState(false)

  const handleScan = () => {
    setScanning(true)
    setTimeout(() => {
      setScanning(false)
      setDone(true)
    }, 2200)
  }

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-[rgba(10,25,18,0.6)] p-5 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-[440px] overflow-y-auto rounded-[20px] bg-white p-7 shadow-[0_24px_80px_rgba(10,25,18,0.3)]">
        <div className="text-center">
          <div className="mb-1.5 text-[13px] uppercase tracking-[3px] text-[#8BAF97]">
            Payment via
          </div>
          <div className="mb-5 font-serif text-[28px] font-extrabold text-[#1B3D2F]">QRIS</div>

          {/* Fake QR Code */}
          <div className="relative mx-auto mb-5 flex h-[180px] w-[180px] items-center justify-center overflow-hidden rounded-xl border-[3px] border-[#1B3D2F] bg-white">
            <svg width="150" height="150" viewBox="0 0 150 150">
              {/* QR Pattern simulation */}
              {[0, 1, 2, 3, 4, 5, 6].map((r) =>
                [0, 1, 2, 3, 4, 5, 6].map((c) =>
                  Math.random() > 0.5 ? (
                    <rect
                      key={`${r}-${c}`}
                      x={r * 20 + 5}
                      y={c * 20 + 5}
                      width={16}
                      height={16}
                      fill="#1B3D2F"
                      rx={2}
                    />
                  ) : null
                )
              )}
              <rect
                x="5"
                y="5"
                width="56"
                height="56"
                fill="none"
                stroke="#1B3D2F"
                strokeWidth="6"
                rx="4"
              />
              <rect x="15" y="15" width="36" height="36" fill="#1B3D2F" rx="2" />
              <rect
                x="89"
                y="5"
                width="56"
                height="56"
                fill="none"
                stroke="#1B3D2F"
                strokeWidth="6"
                rx="4"
              />
              <rect x="99" y="15" width="36" height="36" fill="#1B3D2F" rx="2" />
              <rect
                x="5"
                y="89"
                width="56"
                height="56"
                fill="none"
                stroke="#1B3D2F"
                strokeWidth="6"
                rx="4"
              />
              <rect x="15" y="99" width="36" height="36" fill="#1B3D2F" rx="2" />
            </svg>
            {done && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[rgba(27,61,47,0.92)]">
                <div className="text-[40px]">✅</div>
                <div className="text-sm font-bold text-[#F5F5F0]">Paid!</div>
              </div>
            )}
          </div>

          <div className="mb-1.5 text-[22px] font-extrabold text-[#1B3D2F]">
            {formatRupiah(total)}
          </div>
          <div className="mb-5 text-xs text-[#8BAF97]">
            Scan QR code above with your banking app
          </div>

          {!done ? (
            <button
              onClick={handleScan}
              disabled={scanning}
              className={`mb-2.5 w-full rounded-xl bg-[#1B3D2F] px-5 py-3.5 text-sm font-bold text-[#F5F5F0] transition-opacity ${
                scanning ? "opacity-70" : "hover:opacity-90"
              }`}
            >
              {scanning ? "⏳ Processing..." : "Simulate Payment"}
            </button>
          ) : (
            <button
              onClick={onConfirm}
              className="mb-2.5 w-full rounded-xl bg-[#2D5A40] px-5 py-3.5 text-sm font-bold text-[#F5F5F0] transition-opacity hover:opacity-90"
            >
              ✅ Confirm & Print Receipt
            </button>
          )}
          <button
            onClick={onCancel}
            className="w-full rounded-xl border-[1.5px] border-[#C5D8CC] bg-transparent px-5 py-3.5 text-sm font-semibold text-[#1B3D2F] transition-colors hover:bg-[#F5F5F0]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
