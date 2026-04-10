"use client"

import { formatRupiah, formatDate, type Transaction } from "@/lib/pos-data"

interface DashboardPageProps {
  transactions: Transaction[]
}

export function DashboardPage({ transactions }: DashboardPageProps) {
  const today = formatDate()
  const todayTrx = transactions.filter((t) => t.date === today)
  const todayRevenue = todayTrx.reduce((s, t) => s + t.total, 0)
  const totalRevenue = transactions.reduce((s, t) => s + t.total, 0)

  // Best sellers
  const itemCounts: Record<string, number> = {}
  transactions.forEach((t) =>
    t.items.forEach((i) => {
      itemCounts[i.name] = (itemCounts[i.name] || 0) + i.qty
    })
  )
  const bestSellers = Object.entries(itemCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
  const maxCount = bestSellers[0]?.[1] || 1

  return (
    <div className="h-full overflow-y-auto p-7">
      <div className="mb-6">
        <div className="mb-1 text-[11px] uppercase tracking-[3px] text-[#8BAF97]">Overview</div>
        <div className="font-serif text-[26px] font-black text-[#1B3D2F]">Dashboard</div>
      </div>

      {/* Stats Grid */}
      <div className="mb-7 grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3.5">
        <StatCard
          label="Today's Revenue"
          value={formatRupiah(todayRevenue)}
          sub={`${todayTrx.length} transactions today`}
        />
        <StatCard
          label="Total Revenue"
          value={formatRupiah(totalRevenue)}
          sub={`${transactions.length} total transactions`}
        />
        <StatCard
          label="Avg. Order Value"
          value={transactions.length ? formatRupiah(Math.round(totalRevenue / transactions.length)) : "Rp 0"}
          sub="per transaction"
        />
        <StatCard label="Today's Orders" value={String(todayTrx.length)} sub={formatDate()} />
      </div>

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <div className="mb-6 rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-[0_2px_12px_rgba(27,61,47,0.06)]">
          <div className="mb-4 text-[13px] font-bold text-[#1B3D2F]">🏆 Best Sellers</div>
          {bestSellers.map(([name, count]) => (
            <div key={name} className="mb-3">
              <div className="mb-1 flex justify-between">
                <span className="text-[13px] font-semibold text-[#333]">{name}</span>
                <span className="text-xs text-[#8BAF97]">{count} sold</span>
              </div>
              <div className="h-1.5 rounded-[10px] bg-[#EEF5F1]">
                <div
                  className="h-full rounded-[10px] bg-gradient-to-r from-[#1B3D2F] to-[#4A8C6A] transition-[width] duration-500"
                  style={{ width: `${(count / maxCount) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Transaction History */}
      <div className="rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-[0_2px_12px_rgba(27,61,47,0.06)]">
        <div className="mb-4 text-[13px] font-bold text-[#1B3D2F]">📋 Transaction History</div>
        {transactions.length === 0 ? (
          <div className="py-8 text-center text-[13px] text-[#bbb]">No transactions yet</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b-2 border-[#E8F0EB]">
                  {["ID", "Date", "Time", "Items", "Total", "Payment"].map((h) => (
                    <th
                      key={h}
                      className="px-2.5 py-2 text-left text-[11px] font-semibold tracking-[0.5px] text-[#8BAF97]"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transactions.slice(0, 20).map((t) => (
                  <tr key={t.id} className="border-b border-[#F5F5F0]">
                    <td className="px-2.5 py-2 font-mono text-[#888]">{t.id.slice(-6)}</td>
                    <td className="px-2.5 py-2 text-[#555]">{t.date}</td>
                    <td className="px-2.5 py-2 text-[#555]">{t.time}</td>
                    <td className="max-w-[200px] px-2.5 py-2 text-[#333]">
                      {t.items.map((i) => `${i.name} x${i.qty}`).join(", ")}
                    </td>
                    <td className="px-2.5 py-2 font-bold text-[#1B3D2F]">{formatRupiah(t.total)}</td>
                    <td className="px-2.5 py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          t.paymentMethod === "Cash"
                            ? "bg-[#E8F5ED] text-[#2D5A40]"
                            : "bg-[#E8EDFF] text-[#334]"
                        }`}
                      >
                        {t.paymentMethod}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-[#E8F0EB] bg-white p-5 shadow-[0_2px_12px_rgba(27,61,47,0.06)]">
      <div className="mb-1.5 text-xs uppercase tracking-wider text-[#8BAF97]">{label}</div>
      <div className="font-serif text-2xl font-black text-[#1B3D2F]">{value}</div>
      {sub && <div className="mt-1 text-[11px] text-[#aaa]">{sub}</div>}
    </div>
  )
}
