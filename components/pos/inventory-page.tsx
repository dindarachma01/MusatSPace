"use client"

import { useState } from "react"
import { formatRupiah } from "@/lib/pos-data"
import { 
  getCategoriesFromMenu, 
  getInitialStockFromMenu, 
  generateItemId,
  getCategoryEmoji,
  CATEGORY_OPTIONS,
  type MenuItemData 
} from "@/lib/menuData"

interface InventoryPageProps {
  menu: MenuItemData[]
  setMenu: React.Dispatch<React.SetStateAction<MenuItemData[]>>
  stock: Record<string, number>
  setStock: React.Dispatch<React.SetStateAction<Record<string, number>>>
}

interface FormData {
  name: string
  price: string
  category: string
  stock: string
  emoji: string
}

const emptyForm: FormData = { name: "", price: "", category: "Coffee", stock: "10", emoji: "" }

export function InventoryPage({ menu, setMenu, stock, setStock }: InventoryPageProps) {
  const [editId, setEditId] = useState<string | null>(null)
  const [editVal, setEditVal] = useState("")
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingItem, setEditingItem] = useState<MenuItemData | null>(null)
  const [formData, setFormData] = useState<FormData>(emptyForm)

  const categories = getCategoriesFromMenu(menu)
  const allCategories = Array.from(new Set([...CATEGORY_OPTIONS, ...categories]))

  const saveEdit = (id: string) => {
    const v = parseInt(editVal)
    if (!isNaN(v) && v >= 0) setStock((prev) => ({ ...prev, [id]: v }))
    setEditId(null)
  }

  const refillAll = () => {
    setStock(getInitialStockFromMenu(menu))
  }

  // ─────────────────────────────────────────────────────────────────
  // MENU MANAGEMENT FUNCTIONS
  // ─────────────────────────────────────────────────────────────────

  const openAddForm = () => {
    setFormData(emptyForm)
    setEditingItem(null)
    setShowAddForm(true)
  }

  const openEditForm = (item: MenuItemData) => {
    setFormData({
      name: item.name,
      price: String(item.price),
      category: item.category,
      stock: String(stock[item.id] ?? item.stock),
      emoji: item.emoji || "",
    })
    setEditingItem(item)
    setShowAddForm(true)
  }

  const closeForm = () => {
    setShowAddForm(false)
    setEditingItem(null)
    setFormData(emptyForm)
  }

  const handleFormChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const saveItem = () => {
    const name = formData.name.trim()
    const price = parseInt(formData.price)
    const stockVal = parseInt(formData.stock)
    const category = formData.category
    const emoji = formData.emoji.trim() || getCategoryEmoji(category)

    if (!name || isNaN(price) || price <= 0 || isNaN(stockVal) || stockVal < 0) {
      return // Invalid data
    }

    if (editingItem) {
      // Update existing item
      setMenu((prev) =>
        prev.map((item) =>
          item.id === editingItem.id
            ? { ...item, name, price, category, emoji }
            : item
        )
      )
      setStock((prev) => ({ ...prev, [editingItem.id]: stockVal }))
    } else {
      // Add new item
      const newId = generateItemId(category, name)
      const newItem: MenuItemData = {
        id: newId,
        name,
        price,
        stock: stockVal,
        category,
        emoji,
      }
      setMenu((prev) => [...prev, newItem])
      setStock((prev) => ({ ...prev, [newId]: stockVal }))
    }

    closeForm()
  }

  const deleteItem = (id: string) => {
    setMenu((prev) => prev.filter((item) => item.id !== id))
    setStock((prev) => {
      const newStock = { ...prev }
      delete newStock[id]
      return newStock
    })
  }

  return (
    <div className="h-full overflow-y-auto p-7">
      {/* ─────────────────────────────────────────────────────────────────
          MENU MANAGEMENT SECTION
      ───────────────────────────────────────────────────────────────── */}
      <div className="mb-8">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <div className="mb-1 text-[11px] uppercase tracking-[3px] text-[#8BAF97]">Manage</div>
            <div className="font-serif text-[26px] font-black text-[#1B3D2F]">Menu Management</div>
          </div>
          <button
            onClick={openAddForm}
            className="flex items-center gap-2 rounded-xl bg-[#1B3D2F] px-[18px] py-2.5 text-sm font-bold text-[#F5F5F0] transition-opacity hover:opacity-90"
          >
            <span className="text-lg">+</span> Add Menu
          </button>
        </div>

        {/* Add/Edit Form Modal */}
        {showAddForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-5 font-serif text-xl font-bold text-[#1B3D2F]">
                {editingItem ? "Edit Menu Item" : "Add New Menu Item"}
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#6B9080]">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleFormChange("name", e.target.value)}
                    className="w-full rounded-xl border-2 border-[#D8E8DF] bg-[#FAFCFB] px-4 py-2.5 text-sm text-[#1B3D2F] outline-none focus:border-[#8BAF97]"
                    placeholder="e.g. Caramel Latte"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#6B9080]">Price (Rp)</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => handleFormChange("price", e.target.value)}
                    className="w-full rounded-xl border-2 border-[#D8E8DF] bg-[#FAFCFB] px-4 py-2.5 text-sm text-[#1B3D2F] outline-none focus:border-[#8BAF97]"
                    placeholder="e.g. 25000"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#6B9080]">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleFormChange("category", e.target.value)}
                    className="w-full rounded-xl border-2 border-[#D8E8DF] bg-[#FAFCFB] px-4 py-2.5 text-sm text-[#1B3D2F] outline-none focus:border-[#8BAF97]"
                  >
                    {allCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#6B9080]">Stock</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => handleFormChange("stock", e.target.value)}
                    className="w-full rounded-xl border-2 border-[#D8E8DF] bg-[#FAFCFB] px-4 py-2.5 text-sm text-[#1B3D2F] outline-none focus:border-[#8BAF97]"
                    placeholder="e.g. 20"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#6B9080]">
                    Emoji (optional)
                  </label>
                  <input
                    type="text"
                    value={formData.emoji}
                    onChange={(e) => handleFormChange("emoji", e.target.value)}
                    className="w-full rounded-xl border-2 border-[#D8E8DF] bg-[#FAFCFB] px-4 py-2.5 text-sm text-[#1B3D2F] outline-none focus:border-[#8BAF97]"
                    placeholder="e.g. ☕ 🍰 🧁"
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={closeForm}
                  className="flex-1 rounded-xl border-2 border-[#C5D8CC] bg-transparent px-5 py-2.5 text-sm font-bold text-[#1B3D2F] transition-colors hover:bg-[#F5F5F0]"
                >
                  Cancel
                </button>
                <button
                  onClick={saveItem}
                  className="flex-1 rounded-xl bg-[#1B3D2F] px-5 py-2.5 text-sm font-bold text-[#F5F5F0] transition-opacity hover:opacity-90"
                >
                  {editingItem ? "Save Changes" : "Add Item"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Menu Items Grid */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
          {menu.map((item) => {
            const s = stock[item.id] ?? 0
            const low = s <= 5
            return (
              <div
                key={item.id}
                className="relative rounded-2xl border border-[#E8F0EB] bg-white p-4 shadow-[0_2px_12px_rgba(27,61,47,0.06)]"
              >
                <div className="mb-3 flex items-start justify-between">
                  <div className="text-3xl">{item.emoji || "📦"}</div>
                  <span className="rounded-full bg-[#E8F0EB] px-2 py-0.5 text-[10px] font-semibold text-[#6B9080]">
                    {item.category}
                  </span>
                </div>
                <div className="mb-1 text-sm font-bold text-[#1B3D2F]">{item.name}</div>
                <div className="mb-2 text-xs font-semibold text-[#6B9080]">
                  {formatRupiah(item.price)}
                </div>
                <div className="mb-3 flex items-center gap-2">
                  <span className={`text-lg font-extrabold ${low ? "text-[#e55]" : "text-[#1B3D2F]"}`}>
                    {s}
                  </span>
                  <span className="text-xs text-[#999]">in stock</span>
                  {low && (
                    <span className="rounded bg-[#e55] px-1.5 py-0.5 text-[9px] font-bold text-white">
                      LOW
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditForm(item)}
                    className="flex-1 rounded-lg border-[1.5px] border-[#C5D8CC] bg-transparent px-3 py-1.5 text-[11px] font-semibold text-[#1B3D2F] transition-colors hover:bg-[#F5F5F0]"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="flex-1 rounded-lg border-[1.5px] border-[#e55]/30 bg-transparent px-3 py-1.5 text-[11px] font-semibold text-[#e55] transition-colors hover:bg-[#e55]/10"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────────
          INVENTORY STOCK SECTION
      ───────────────────────────────────────────────────────────────── */}
      <div className="mb-6 flex items-end justify-between">
        <div>
          <div className="mb-1 text-[11px] uppercase tracking-[3px] text-[#8BAF97]">Stock Control</div>
          <div className="font-serif text-[26px] font-black text-[#1B3D2F]">Inventory</div>
        </div>
        <button
          onClick={refillAll}
          className="rounded-xl bg-[#1B3D2F] px-[18px] py-2.5 text-sm font-bold text-[#F5F5F0] transition-opacity hover:opacity-90"
        >
          Refill All
        </button>
      </div>

      {allCategories.map((cat) => {
        const catItems = menu.filter((i) => i.category === cat)
        if (catItems.length === 0) return null
        return (
          <div key={cat} className="mb-6">
            <div className="mb-3 text-xs font-bold uppercase tracking-[2px] text-[#8BAF97]">
              {getCategoryEmoji(cat)} {cat}
            </div>
            <div className="overflow-hidden rounded-2xl border border-[#E8F0EB] bg-white shadow-[0_2px_12px_rgba(27,61,47,0.06)]">
              {catItems.map((item, idx) => {
                const s = stock[item.id] ?? 0
                const low = s <= 5
                const isEditing = editId === item.id
                return (
                  <div
                    key={item.id}
                    className={`flex items-center px-[18px] py-3.5 ${
                      idx < catItems.length - 1 ? "border-b border-[#F5F5F0]" : ""
                    }`}
                  >
                    <span className="mr-3.5 text-[22px]">{item.emoji || "📦"}</span>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-[#1B3D2F]">{item.name}</div>
                      <div className="text-[11px] text-[#aaa]">{formatRupiah(item.price)}</div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {isEditing ? (
                        <>
                          <input
                            type="number"
                            value={editVal}
                            onChange={(e) => setEditVal(e.target.value)}
                            className="w-[70px] rounded-[10px] border-[1.5px] border-[#D8E8DF] bg-[#FAFCFB] px-2.5 py-1.5 text-[13px] text-[#1B3D2F] outline-none focus:border-[#8BAF97]"
                            autoFocus
                            onKeyDown={(e) => e.key === "Enter" && saveEdit(item.id)}
                          />
                          <button
                            onClick={() => saveEdit(item.id)}
                            className="rounded-xl bg-[#1B3D2F] px-3 py-1.5 text-xs font-bold text-[#F5F5F0]"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditId(null)}
                            className="rounded-xl border-[1.5px] border-[#C5D8CC] bg-transparent px-3 py-1.5 text-xs font-semibold text-[#1B3D2F]"
                          >
                            x
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="text-center">
                            <div
                              className={`text-xl font-extrabold ${low ? "text-[#e55]" : "text-[#1B3D2F]"}`}
                            >
                              {s}
                            </div>
                            {low && <div className="text-[9px] font-semibold text-[#e55]">LOW</div>}
                          </div>
                          <button
                            onClick={() => {
                              setEditId(item.id)
                              setEditVal(String(s))
                            }}
                            className="rounded-xl border-[1.5px] border-[#C5D8CC] bg-transparent px-3 py-1.5 text-[11px] font-semibold text-[#1B3D2F] transition-colors hover:bg-[#F5F5F0]"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => setStock((p) => ({ ...p, [item.id]: (p[item.id] ?? 0) + 10 }))}
                            className="rounded-xl border-[1.5px] border-[#C5D8CC] bg-transparent px-3 py-1.5 text-[11px] font-semibold text-[#1B3D2F] transition-colors hover:bg-[#F5F5F0]"
                          >
                            +10
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
