"use client"

import { formatRupiah, type Transaction } from "@/lib/pos-data"

interface ReceiptModalProps {
  transaction: Transaction
  onClose: () => void
}

export function ReceiptModal({ transaction, onClose }: ReceiptModalProps) {
  const handlePrint = () => window.print()

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-[rgba(10,25,18,0.6)] p-5 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-[360px] overflow-y-auto rounded-[20px] bg-white p-7 font-mono shadow-[0_24px_80px_rgba(10,25,18,0.3)]">
        <div id="receipt-content">
          <div className="mb-4 text-center">
            <div className="font-serif text-[22px] font-black tracking-wider text-[#1B3D2F]">
              MUSAT SPACE
            </div>
            <div className="mt-0.5 text-[11px] text-[#666]">Coffee & Pastry - Jungle Vibes</div>
            <div className="my-3 border-t border-dashed border-[#ccc]" />
            <div className="text-[11px] text-[#555]">
              {transaction.date} - {transaction.time}
            </div>
            <div className="text-[11px] text-[#555]">Trx #{transaction.id}</div>
          </div>

          <div className="mb-3">
            {transaction.items.map((item, i) => (
              <div key={i} className="mb-1 flex justify-between text-xs">
                <span>
                  {item.name} x{item.qty}
                </span>
                <span>{formatRupiah(item.price * item.qty)}</span>
              </div>
            ))}
          </div>

          <div className="my-2.5 border-t border-dashed border-[#ccc]" />
          
          {/* Price breakdown */}
          <div className="mb-2 space-y-1">
            <div className="flex justify-between text-[11px] text-[#666]">
              <span>Subtotal</span>
              <span>{formatRupiah(transaction.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[11px] text-[#666]">
              <span>Service (5%)</span>
              <span>{formatRupiah(transaction.service)}</span>
            </div>
            <div className="flex justify-between text-[11px] text-[#666]">
              <span>Tax PPN (10%)</span>
              <span>{formatRupiah(transaction.tax)}</span>
            </div>
          </div>

          <div className="my-2.5 border-t border-dashed border-[#ccc]" />
          <div className="flex justify-between text-[15px] font-extrabold text-[#1B3D2F]">
            <span>TOTAL</span>
            <span>{formatRupiah(transaction.total)}</span>
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-[#666]">
            <span>Payment</span>
            <span>{transaction.paymentMethod}</span>
          </div>
          {transaction.paymentMethod === "Cash" && transaction.cashGiven && (
            <>
              <div className="mt-0.5 flex justify-between text-[11px] text-[#555]">
                <span>Cash Given</span>
                <span>{formatRupiah(transaction.cashGiven)}</span>
              </div>
              <div className="flex justify-between text-[11px] text-[#555]">
                <span>Change</span>
                <span>{formatRupiah(transaction.cashGiven - transaction.total)}</span>
              </div>
            </>
          )}
          <div className="my-3 border-t border-dashed border-[#ccc]" />
          <div className="text-center text-[11px] text-[#888]">Thank you! Come back soon</div>
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            onClick={handlePrint}
            className="flex-1 rounded-xl bg-[#1B3D2F] px-5 py-3 text-sm font-bold text-[#F5F5F0] transition-opacity hover:opacity-90"
          >
            Print
          </button>
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border-[1.5px] border-[#C5D8CC] bg-transparent px-5 py-3 text-sm font-semibold text-[#1B3D2F] transition-colors hover:bg-[#F5F5F0]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
