"use client"

import { useState } from "react"
import { GOOGLE_SHEETS_URL } from "@/lib/pos-data"

export function SettingsPage() {
  const [url, setUrl] = useState(
    GOOGLE_SHEETS_URL === "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE" ? "" : GOOGLE_SHEETS_URL
  )
  const [saved, setSaved] = useState(false)

  // Updated Apps Script code that saves each item as a separate row
  const appsScriptCode = `function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  if (data.type === "transaction") {
    // Get or create Transactions sheet
    var txSheet = ss.getSheetByName("Transactions") 
      || ss.insertSheet("Transactions");
    
    // Add headers if first row (one row per item)
    if (txSheet.getLastRow() === 0) {
      txSheet.appendRow([
        "Date", "Time", "Transaction ID", "Item Name",
        "Quantity", "Price/Item", "Line Total",
        "Subtotal", "Service", "Tax", "Total", "Payment"
      ]);
    }
    
    // Loop through each item row and add separately
    // This allows each item to be its own row in the sheet
    data.rows.forEach(function(row) {
      txSheet.appendRow([
        row.date,
        row.time,
        row.transactionId,
        row.itemName,
        row.quantity,
        row.pricePerItem,
        row.lineTotal,
        row.subtotal,
        row.service,
        row.tax,
        row.total,
        row.paymentMethod
      ]);
    });
  }
  
  if (data.type === "attendance") {
    // Get or create Attendance sheet
    var attSheet = ss.getSheetByName("Attendance") 
      || ss.insertSheet("Attendance");
    
    // Add headers if first row
    if (attSheet.getLastRow() === 0) {
      attSheet.appendRow([
        "Date", "Name", "Check In", "Check Out"
      ]);
    }
    
    attSheet.appendRow([
      data.date,
      data.name,
      data.checkIn,
      data.checkOut
    ]);
  }
  
  return ContentService
    .createTextOutput(JSON.stringify({status: "ok"}))
    .setMimeType(ContentService.MimeType.JSON);
}`

  return (
    <div className="h-full overflow-y-auto p-7">
      <div className="mb-6">
        <div className="mb-1 text-[11px] uppercase tracking-[3px] text-[#8BAF97]">Configure</div>
        <div className="font-serif text-[26px] font-black text-[#1B3D2F]">Settings</div>
      </div>

      <div className="max-w-[600px] rounded-2xl border border-[#E8F0EB] bg-white p-6 shadow-[0_2px_12px_rgba(27,61,47,0.06)]">
        <div className="mb-1.5 text-sm font-bold text-[#1B3D2F]">Google Sheets Integration</div>
        <div className="mb-4 text-xs leading-relaxed text-[#888]">
          Paste your Google Apps Script Web App URL below. Transactions and attendance records will
          automatically sync to your spreadsheet.
        </div>

        <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.5px] text-[#8BAF97]">
          Google Apps Script URL
        </label>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://script.google.com/macros/s/..."
          className="mb-2 w-full rounded-[10px] border-[1.5px] border-[#D8E8DF] bg-[#FAFCFB] px-3.5 py-2.5 text-sm text-[#1B3D2F] outline-none focus:border-[#8BAF97]"
        />

        <button
          onClick={() => setSaved(true)}
          className="rounded-xl bg-[#1B3D2F] px-5 py-2.5 text-sm font-bold text-[#F5F5F0] transition-opacity hover:opacity-90"
        >
          {saved ? "Saved (refresh to apply)" : "Save URL"}
        </button>

        <div className="mt-6 rounded-xl bg-[#F5F5F0] p-4">
          <div className="mb-2 text-xs font-bold text-[#1B3D2F]">Google Apps Script Code</div>
          <div className="mb-2 text-[11px] text-[#555]">
            Paste this code in Google Apps Script. It handles both transactions and attendance:
          </div>
          <pre className="max-h-[300px] overflow-auto whitespace-pre-wrap rounded-lg bg-[#1B3D2F] p-3 text-[10px] leading-relaxed text-[#8BAF97]">
            {appsScriptCode}
          </pre>
        </div>

        <div className="mt-4 rounded-xl border border-[#D8E8DF] bg-[#FAFCFB] p-4">
          <div className="mb-2 text-xs font-bold text-[#1B3D2F]">Setup Instructions</div>
          <ol className="list-inside list-decimal space-y-1 text-[11px] text-[#555]">
            <li>Go to Google Sheets and create a new spreadsheet</li>
            <li>Open Extensions &rarr; Apps Script</li>
            <li>Paste the code above and save</li>
            <li>Click Deploy &rarr; New deployment</li>
            <li>Select &quot;Web app&quot; as the type</li>
            <li>Set &quot;Who has access&quot; to &quot;Anyone&quot;</li>
            <li>Copy the Web App URL and paste it above</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
