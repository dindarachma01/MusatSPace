// ─────────────────────────────────────────────────────────────────
// MUSAT SPACE - MENU DATA & MANAGEMENT
// This file provides menu data with localStorage persistence
// ─────────────────────────────────────────────────────────────────

export interface MenuItemData {
  id: string
  name: string
  price: number
  stock: number
  emoji?: string
  category: string
}

export interface MenuCategory {
  category: string
  items: MenuItemData[]
}

// Default menu data (fallback when localStorage is empty)
export const defaultMenu: MenuItemData[] = [
  { id: "c_espresso", name: "Espresso", price: 18000, stock: 50, emoji: "☕", category: "Coffee" },
  { id: "c_americano", name: "Americano", price: 20000, stock: 45, emoji: "☕", category: "Coffee" },
  { id: "c_latte", name: "Latte", price: 22000, stock: 40, emoji: "🥛", category: "Coffee" },
  { id: "c_cappuccino", name: "Cappuccino", price: 22000, stock: 40, emoji: "☕", category: "Coffee" },
  { id: "c_aren_coffee", name: "Aren Coffee", price: 25000, stock: 35, emoji: "🌿", category: "Coffee" },
  { id: "c_mocha", name: "Mocha", price: 26000, stock: 30, emoji: "🍫", category: "Coffee" },
  { id: "p_croissant", name: "Croissant", price: 20000, stock: 30, emoji: "🥐", category: "Pastry" },
  { id: "p_pain_au_chocolat", name: "Pain au Chocolat", price: 25000, stock: 25, emoji: "🍫", category: "Pastry" },
  { id: "p_banana_bread", name: "Banana Bread", price: 22000, stock: 20, emoji: "🍌", category: "Pastry" },
  { id: "p_cheese_danish", name: "Cheese Danish", price: 23000, stock: 20, emoji: "🧀", category: "Pastry" },
]

// ─────────────────────────────────────────────────────────────────
// TAX & SERVICE RATES
// ─────────────────────────────────────────────────────────────────
export const SERVICE_RATE = 0.05 // 5%
export const TAX_RATE = 0.10 // 10% PPN

// ─────────────────────────────────────────────────────────────────
// LOCAL STORAGE KEYS
// ─────────────────────────────────────────────────────────────────
const MENU_STORAGE_KEY = "musat_space_menu"
const STOCK_STORAGE_KEY = "musat_space_stock"

// ─────────────────────────────────────────────────────────────────
// MENU PERSISTENCE FUNCTIONS
// ─────────────────────────────────────────────────────────────────

// Load menu from localStorage or use default
export function loadMenu(): MenuItemData[] {
  if (typeof window === "undefined") return defaultMenu
  try {
    const stored = localStorage.getItem(MENU_STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch {
    // ignore parse errors
  }
  return defaultMenu
}

// Save menu to localStorage
export function saveMenu(menu: MenuItemData[]): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menu))
  } catch {
    // ignore storage errors
  }
}

// Load stock from localStorage
export function loadStock(menu: MenuItemData[]): Record<string, number> {
  if (typeof window === "undefined") {
    return getInitialStockFromMenu(menu)
  }
  try {
    const stored = localStorage.getItem(STOCK_STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (typeof parsed === "object" && parsed !== null) {
        // Merge with current menu items (in case new items were added)
        const stock: Record<string, number> = {}
        for (const item of menu) {
          stock[item.id] = parsed[item.id] ?? item.stock
        }
        return stock
      }
    }
  } catch {
    // ignore parse errors
  }
  return getInitialStockFromMenu(menu)
}

// Save stock to localStorage
export function saveStock(stock: Record<string, number>): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STOCK_STORAGE_KEY, JSON.stringify(stock))
  } catch {
    // ignore storage errors
  }
}

// ─────────────────────────────────────────────────────────────────
// HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────────

// Generate unique ID from category and item name
export function generateItemId(category: string, itemName: string): string {
  const prefix = category.toLowerCase().charAt(0)
  const slug = itemName.toLowerCase().replace(/\s+/g, "_")
  const timestamp = Date.now().toString(36)
  return `${prefix}_${slug}_${timestamp}`
}

// Get initial stock from menu items
export function getInitialStockFromMenu(menu: MenuItemData[]): Record<string, number> {
  const stock: Record<string, number> = {}
  for (const item of menu) {
    stock[item.id] = item.stock
  }
  return stock
}

// Get all categories from menu
export function getCategoriesFromMenu(menu: MenuItemData[]): string[] {
  const categories = new Set<string>()
  for (const item of menu) {
    categories.add(item.category)
  }
  return Array.from(categories)
}

// Get items by category
export function getItemsByCategoryFromMenu(menu: MenuItemData[], category: string): MenuItemData[] {
  return menu.filter((item) => item.category.toLowerCase() === category.toLowerCase())
}

// Calculate pricing breakdown
export function calculatePricing(subtotal: number) {
  const service = Math.round(subtotal * SERVICE_RATE)
  const tax = Math.round((subtotal + service) * TAX_RATE)
  const total = subtotal + service + tax
  return { subtotal, service, tax, total }
}

// Default category options
export const CATEGORY_OPTIONS = ["Coffee", "Pastry"]

// Category emoji mapping
export function getCategoryEmoji(cat: string): string {
  const lower = cat.toLowerCase()
  if (lower === "coffee") return "☕"
  if (lower === "pastry") return "🥐"
  return "📦"
}
