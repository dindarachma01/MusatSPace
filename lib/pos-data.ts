// ─── TYPES ────────────────────────────────────────────────────────

export interface MenuItem {
  id: string
  name: string
  price: number
  emoji?: string
  category: string
}

export interface CartItem extends MenuItem {
  qty: number
}

export interface TransactionItem {
  name: string
  qty: number
  price: number
}

export interface Transaction {
  id: string
  date: string
  time: string
  items: TransactionItem[]
  subtotal: number
  service: number
  tax: number
  total: number
  paymentMethod: "Cash" | "QRIS"
  cashGiven?: number | null
}

export type AttendanceType = "Morning Shift" | "Closing Shift" | "Controlling"

export interface AttendanceRecord {
  id: string
  date: string
  name: string
  attendanceType: AttendanceType
  checkIn: string
  checkOut: string | null
  status: string // "On Time", "Late X minutes", or "Checked In" for Controlling
}

// ─── CONSTANTS ────────────────────────────────────────────────────

export const GOOGLE_SHEETS_URL = "https://script.google.com/macros/s/AKfycbxMRn6Bn_gLuN858dJOmcmpwwwRq3Q8OVWBCZWVJ-qT_4-mFE6lK8ZOD3dchJ6eJTBr/exec"

// ─── UTILITIES ────────────────────────────────────────────────────

export const formatRupiah = (n: number) => "Rp " + n.toLocaleString("id-ID")

export const formatDate = (d = new Date()) =>
  d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })

export const formatTime = (d = new Date()) =>
  d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })

export const formatTimeWithSeconds = (d = new Date()) =>
  d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })

// ─── GOOGLE SHEETS INTEGRATION ────────────────────────────────────

export async function sendTransactionToSheets(transaction: Transaction) {
  if (!GOOGLE_SHEETS_URL || GOOGLE_SHEETS_URL === "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE") {
    console.warn("Google Sheets URL not set. Skipping sync.")
    return { success: false, reason: "URL not configured" }
  }
  try {
    // Build an array of rows - one row per item in the transaction
    // This allows each item to be stored as a separate row in Google Sheets
    const rows = transaction.items.map((item) => ({
      date: transaction.date,
      time: transaction.time,
      transactionId: transaction.id,
      itemName: item.name,
      quantity: item.qty,
      pricePerItem: item.price,
      lineTotal: item.price * item.qty,
      subtotal: transaction.subtotal,
      service: transaction.service,
      tax: transaction.tax,
      total: transaction.total,
      paymentMethod: transaction.paymentMethod,
    }))

    // Send payload with type "transaction" and rows array
    // The Apps Script will loop through rows and add each one
    const payload = {
      type: "transaction",
      rows: rows,
    }

    await fetch(GOOGLE_SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      mode: "no-cors",
    })
    return { success: true }
  } catch (err) {
    console.error("Google Sheets error:", err)
    return { success: false, reason: err instanceof Error ? err.message : "Unknown error" }
  }
}

export async function sendAttendanceToSheets(attendance: AttendanceRecord) {
  if (!GOOGLE_SHEETS_URL || GOOGLE_SHEETS_URL === "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE") {
    console.warn("Google Sheets URL not set. Skipping sync.")
    return { success: false, reason: "URL not configured" }
  }
  try {
    const payload = {
      type: "attendance",
      date: attendance.date,
      name: attendance.name,
      attendanceType: attendance.attendanceType,
      checkIn: attendance.checkIn,
      checkOut: attendance.checkOut,
      status: attendance.status,
    }
    await fetch(GOOGLE_SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      mode: "no-cors",
    })
    return { success: true }
  } catch (err) {
    console.error("Google Sheets attendance error:", err)
    return { success: false, reason: err instanceof Error ? err.message : "Unknown error" }
  }
}

// Legacy export for backwards compatibility
export async function sendToGoogleSheets(transaction: Transaction) {
  return sendTransactionToSheets(transaction)
}
