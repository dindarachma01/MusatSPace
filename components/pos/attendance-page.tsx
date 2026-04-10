"use client"

import { useState, useEffect } from "react"
import {
  formatDate,
  formatTimeWithSeconds,
  sendAttendanceToSheets,
  type AttendanceRecord,
  type AttendanceType,
} from "@/lib/pos-data"

interface AttendancePageProps {
  attendance: AttendanceRecord[]
  setAttendance: React.Dispatch<React.SetStateAction<AttendanceRecord[]>>
}

// Shift start times (in 24-hour format)
const SHIFT_START_TIMES: Record<AttendanceType, { hour: number; minute: number } | null> = {
  "Morning Shift": { hour: 6, minute: 0 },   // 06:00
  "Closing Shift": { hour: 15, minute: 0 },  // 15:00
  "Controlling": null,                        // No fixed time
}

// Calculate status based on attendance type and check-in time
function calculateStatus(attendanceType: AttendanceType, checkInTime: Date): string {
  // Controlling has no late detection
  if (attendanceType === "Controlling") {
    return "Checked In"
  }

  const shiftStart = SHIFT_START_TIMES[attendanceType]
  if (!shiftStart) return "Checked In"

  // Create a Date object for the shift start time on the same day
  const shiftStartDate = new Date(checkInTime)
  shiftStartDate.setHours(shiftStart.hour, shiftStart.minute, 0, 0)

  // Compare check-in time with shift start time
  if (checkInTime <= shiftStartDate) {
    return "On Time"
  } else {
    // Calculate delay in minutes
    const diffMs = checkInTime.getTime() - shiftStartDate.getTime()
    const diffMinutes = Math.floor(diffMs / (1000 * 60))
    return `Late ${diffMinutes} minutes`
  }
}

export function AttendancePage({ attendance, setAttendance }: AttendancePageProps) {
  const [staffName, setStaffName] = useState("")
  const [attendanceType, setAttendanceType] = useState<AttendanceType>("Morning Shift")
  const [currentSession, setCurrentSession] = useState<{
    name: string
    attendanceType: AttendanceType
    checkIn: Date
    status: string
  } | null>(null)
  const [sheetsStatus, setSheetsStatus] = useState<"sending" | "sent" | "failed" | null>(null)
  const [currentTime, setCurrentTime] = useState(new Date())

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const handleStartShift = () => {
    if (!staffName.trim()) return
    const now = new Date()
    const status = calculateStatus(attendanceType, now)
    
    setCurrentSession({
      name: staffName.trim(),
      attendanceType: attendanceType,
      checkIn: now,
      status: status,
    })
  }

  const handleEndShift = async () => {
    if (!currentSession) return
    const now = new Date()
    const record: AttendanceRecord = {
      id: `ATT${Date.now()}`,
      date: formatDate(currentSession.checkIn),
      name: currentSession.name,
      attendanceType: currentSession.attendanceType,
      checkIn: formatTimeWithSeconds(currentSession.checkIn),
      checkOut: formatTimeWithSeconds(now),
      status: currentSession.status,
    }

    setAttendance((prev) => [record, ...prev])
    setSheetsStatus("sending")
    
    const result = await sendAttendanceToSheets(record)
    setSheetsStatus(result.success ? "sent" : "failed")
    setTimeout(() => setSheetsStatus(null), 4000)

    setCurrentSession(null)
    setStaffName("")
  }

  const getElapsedTime = () => {
    if (!currentSession) return ""
    const diff = currentTime.getTime() - currentSession.checkIn.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
  }

  // Get status color
  const getStatusColor = (status: string) => {
    if (status === "On Time") return "text-[#4A8C6A]"
    if (status.startsWith("Late")) return "text-[#e55555]"
    return "text-[#6B9080]" // Controlling / Checked In
  }

  const getStatusBgColor = (status: string) => {
    if (status === "On Time") return "bg-[#E8F0EB] text-[#4A8C6A]"
    if (status.startsWith("Late")) return "bg-[#fde8e8] text-[#e55555]"
    return "bg-[#E8F0EB] text-[#6B9080]" // Controlling / Checked In
  }

  // Group attendance by type for today
  const todayStr = formatDate(new Date())
  const todayAttendance = attendance.filter((r) => r.date === todayStr)
  
  const groupedAttendance: Record<AttendanceType, AttendanceRecord[]> = {
    "Morning Shift": todayAttendance.filter((r) => r.attendanceType === "Morning Shift"),
    "Closing Shift": todayAttendance.filter((r) => r.attendanceType === "Closing Shift"),
    "Controlling": todayAttendance.filter((r) => r.attendanceType === "Controlling"),
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-3xl">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="font-serif text-3xl font-black text-[#1B3D2F]">Staff Attendance</h1>
            <p className="mt-2 text-sm text-[#6B9080]">Track your working hours</p>
          </div>

          {/* Attendance Card */}
          <div className="mb-8 rounded-2xl border-2 border-[#D8E8DF] bg-white p-8 shadow-lg">
            {!currentSession ? (
              <>
                {/* Check-in Form */}
                <div className="mb-5">
                  <label className="mb-2 block text-sm font-semibold text-[#1B3D2F]">
                    Staff Name
                  </label>
                  <input
                    type="text"
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-xl border-2 border-[#D8E8DF] bg-[#FAFCFB] px-4 py-3 text-[15px] text-[#1B3D2F] outline-none transition-colors focus:border-[#1B3D2F] placeholder:text-[#999]"
                  />
                </div>

                <div className="mb-6">
                  <label className="mb-2 block text-sm font-semibold text-[#1B3D2F]">
                    Attendance Type
                  </label>
                  <select
                    value={attendanceType}
                    onChange={(e) => setAttendanceType(e.target.value as AttendanceType)}
                    className="w-full cursor-pointer rounded-xl border-2 border-[#D8E8DF] bg-[#FAFCFB] px-4 py-3 text-[15px] text-[#1B3D2F] outline-none transition-colors focus:border-[#1B3D2F]"
                  >
                    <option value="Morning Shift">Morning Shift (06:00 - 15:00)</option>
                    <option value="Closing Shift">Closing Shift (15:00 - 00:00)</option>
                    <option value="Controlling">Controlling (no fixed time)</option>
                  </select>
                </div>

                <div className="mb-4 text-center">
                  <div className="inline-block rounded-full bg-[#E8F0EB] px-4 py-2 text-sm text-[#6B9080]">
                    Not checked in
                  </div>
                </div>

                <button
                  onClick={handleStartShift}
                  disabled={!staffName.trim()}
                  className={`w-full rounded-xl bg-[#1B3D2F] px-6 py-4 text-base font-bold text-[#F5F5F0] transition-all ${
                    !staffName.trim() ? "cursor-not-allowed opacity-50" : "hover:bg-[#2D5A40]"
                  }`}
                >
                  Start Shift
                </button>
              </>
            ) : (
              <>
                {/* Active Session */}
                <div className="mb-6 text-center">
                  <div className="mb-2 text-lg font-bold text-[#1B3D2F]">
                    {currentSession.name}
                  </div>
                  <div className="mb-2 text-sm text-[#6B9080]">
                    {currentSession.attendanceType}
                  </div>
                  <div className="mb-4 inline-block rounded-full bg-[#4A8C6A] px-4 py-2 text-sm font-semibold text-white">
                    Checked in at {formatTimeWithSeconds(currentSession.checkIn)}
                  </div>
                  
                  {/* Status Badge */}
                  <div className={`mx-auto mb-4 inline-block rounded-full px-4 py-2 text-sm font-semibold ${getStatusBgColor(currentSession.status)}`}>
                    {currentSession.status === "On Time" && "On Time"}
                    {currentSession.status.startsWith("Late") && currentSession.status}
                    {currentSession.status === "Checked In" && "Checked In"}
                  </div>
                  
                  <div className="mt-4 font-mono text-4xl font-black text-[#1B3D2F]">
                    {getElapsedTime()}
                  </div>
                  <div className="mt-1 text-sm text-[#6B9080]">Time elapsed</div>
                </div>

                {sheetsStatus && (
                  <div
                    className={`mb-4 text-center text-[12px] ${
                      sheetsStatus === "sent"
                        ? "text-[#4A8C6A]"
                        : sheetsStatus === "failed"
                          ? "text-[#e55]"
                          : "text-[#999]"
                    }`}
                  >
                    {sheetsStatus === "sending" && "Syncing to Google Sheets..."}
                    {sheetsStatus === "sent" && "Saved to Google Sheets"}
                    {sheetsStatus === "failed" && "Sheets sync failed (check URL)"}
                  </div>
                )}

                <button
                  onClick={handleEndShift}
                  className="w-full rounded-xl bg-[#e55555] px-6 py-4 text-base font-bold text-white transition-opacity hover:opacity-90"
                >
                  End Shift
                </button>
              </>
            )}
          </div>

          {/* Today's Attendance Grouped by Type */}
          <div className="mb-8 rounded-2xl border-2 border-[#D8E8DF] bg-white p-6 shadow-lg">
            <h2 className="mb-4 font-serif text-lg font-bold text-[#1B3D2F]">
              Today&apos;s Attendance
            </h2>
            
            <div className="space-y-6">
              {/* Morning Shift */}
              <div>
                <h3 className="mb-2 text-sm font-semibold text-[#1B3D2F] flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#4A8C6A]"></span>
                  Morning Shift
                </h3>
                {groupedAttendance["Morning Shift"].length === 0 ? (
                  <div className="py-3 text-sm text-[#999] italic">(empty)</div>
                ) : (
                  <div className="space-y-2">
                    {groupedAttendance["Morning Shift"].map((record) => (
                      <div
                        key={record.id}
                        className="flex items-center justify-between rounded-xl bg-[#F5F5F0] px-4 py-3"
                      >
                        <span className="font-medium text-[#1B3D2F]">{record.name}</span>
                        <span className={`text-sm font-semibold ${getStatusColor(record.status)}`}>
                          {record.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Closing Shift */}
              <div>
                <h3 className="mb-2 text-sm font-semibold text-[#1B3D2F] flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#2D5A40]"></span>
                  Closing Shift
                </h3>
                {groupedAttendance["Closing Shift"].length === 0 ? (
                  <div className="py-3 text-sm text-[#999] italic">(empty)</div>
                ) : (
                  <div className="space-y-2">
                    {groupedAttendance["Closing Shift"].map((record) => (
                      <div
                        key={record.id}
                        className="flex items-center justify-between rounded-xl bg-[#F5F5F0] px-4 py-3"
                      >
                        <span className="font-medium text-[#1B3D2F]">{record.name}</span>
                        <span className={`text-sm font-semibold ${getStatusColor(record.status)}`}>
                          {record.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Controlling */}
              <div>
                <h3 className="mb-2 text-sm font-semibold text-[#1B3D2F] flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#6B9080]"></span>
                  Controlling
                </h3>
                {groupedAttendance["Controlling"].length === 0 ? (
                  <div className="py-3 text-sm text-[#999] italic">(empty)</div>
                ) : (
                  <div className="space-y-2">
                    {groupedAttendance["Controlling"].map((record) => (
                      <div
                        key={record.id}
                        className="flex items-center justify-between rounded-xl bg-[#F5F5F0] px-4 py-3"
                      >
                        <span className="font-medium text-[#1B3D2F]">{record.name}</span>
                        <span className={`text-sm font-semibold ${getStatusColor(record.status)}`}>
                          {record.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* All Attendance History */}
          <div className="rounded-2xl border-2 border-[#D8E8DF] bg-white p-6 shadow-lg">
            <h2 className="mb-4 font-serif text-lg font-bold text-[#1B3D2F]">
              Recent Attendance History
            </h2>
            {attendance.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#999]">
                No attendance records yet
              </div>
            ) : (
              <div className="space-y-3">
                {attendance.slice(0, 10).map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between rounded-xl bg-[#F5F5F0] p-4"
                  >
                    <div>
                      <div className="font-semibold text-[#1B3D2F]">{record.name}</div>
                      <div className="text-xs text-[#6B9080]">
                        {record.date} - {record.attendanceType}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-[#1B3D2F]">
                        {record.checkIn} - {record.checkOut || "Active"}
                      </div>
                      <div className={`text-xs font-semibold ${getStatusColor(record.status)}`}>
                        {record.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
