export const TODAY = "2026-11-27"
export const WEEK_START = "2026-11-21"

export type Status = "Pending" | "Delivered" | "Cancelled"
export type ViewId =
  | "dashboard"
  | "orders"
  | "products"
  | "expiry"
  | "customers"
  | "settings"

export type Product = {
  id: string
  name: string
  generic: string
  pack: string
  price: number
  stock: number
  reorder: number
  shelf: string
  expiry: string
  batch: string
}

export type Customer = {
  id: string
  name: string
  phone: string
  area: string
  since: string
}

export type Order = {
  id: string
  customer: string
  time: string
  status: Status
  items: [string, number][]
}

export const STATUS_LABEL: Record<Status, string> = {
  Pending: "অপেক্ষমাণ",
  Delivered: "পৌঁছেছে",
  Cancelled: "বাতিল",
}

export const NAV: { id: ViewId; label: string }[] = [
  { id: "dashboard", label: "ড্যাশবোর্ড" },
  { id: "orders", label: "অর্ডার" },
  { id: "products", label: "ওষুধ" },
  { id: "expiry", label: "মেয়াদ" },
  { id: "customers", label: "কাস্টমার" },
  { id: "settings", label: "সেটিংস" },
]

export const WEEKDAYS = ["শনি", "রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র"]
const MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
]

const BN = "০১২৩৪৫৬৭৮৯"

export function bn(value: number | string) {
  return String(value).replace(/\d/g, (digit) => BN[Number(digit)] ?? digit)
}

export function money(value: number) {
  return `৳${bn(Math.round(value).toLocaleString("en-IN"))}`
}

export function prettyDate(iso: string) {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number)
  return `${bn(day)} ${MONTHS[month - 1]} ${bn(year)}`
}

export function prettyTime(iso: string) {
  const [, clock] = iso.split("T")
  const [hour, minute] = clock.split(":").map(Number)
  const suffix = hour < 12 ? "সকাল" : hour < 17 ? "দুপুর" : hour < 20 ? "সন্ধ্যা" : "রাত"
  const h12 = hour % 12 || 12
  return `${suffix} ${bn(h12)}:${bn(String(minute).padStart(2, "0"))}`
}

export function daysUntil(iso: string) {
  const [year, month, day] = iso.split("-").map(Number)
  const [ty, tm, td] = TODAY.split("-").map(Number)
  const expiry = Date.UTC(year, month - 1, day)
  const today = Date.UTC(ty, tm - 1, td)
  return Math.round((expiry - today) / 86400000)
}

export const products: Product[] = [
  { id: "P-104", name: "Napa 500", generic: "প্যারাসিটামল", pack: "১০টি ট্যাবলেট", price: 12, stock: 6, reorder: 40, shelf: "A1", expiry: "2027-06-30", batch: "NPA-2611" },
  { id: "P-118", name: "Napa Extend", generic: "প্যারাসিটামল ৬৬৫", pack: "১০টি ট্যাবলেট", price: 30, stock: 54, reorder: 20, shelf: "A1", expiry: "2027-04-18", batch: "NPX-2609" },
  { id: "P-207", name: "Seclo 20", generic: "ওমেপ্রাজল", pack: "৩০টি ক্যাপসুল", price: 210, stock: 9, reorder: 24, shelf: "A3", expiry: "2027-01-22", batch: "SCL-2608" },
  { id: "P-221", name: "Maxpro 20", generic: "এসোমেপ্রাজল", pack: "৩০টি ক্যাপসুল", price: 240, stock: 18, reorder: 12, shelf: "A3", expiry: "2027-02-10", batch: "MXP-2610" },
  { id: "P-305", name: "Fexo 120", generic: "ফেক্সোফেনাডিন", pack: "১০টি ট্যাবলেট", price: 80, stock: 33, reorder: 16, shelf: "B1", expiry: "2027-08-14", batch: "FXO-2612" },
  { id: "P-318", name: "Monas 10", generic: "মন্টেলুকাস্ট", pack: "১০টি ট্যাবলেট", price: 120, stock: 22, reorder: 10, shelf: "B1", expiry: "2027-01-08", batch: "MNS-2607" },
  { id: "P-402", name: "Histacin syrup", generic: "ক্লোরফেনিরামিন", pack: "১০০ মিলি", price: 42, stock: 6, reorder: 12, shelf: "B3", expiry: "2026-10-12", batch: "HST-2408" },
  { id: "P-410", name: "Orsaline-N", generic: "ওরাল স্যালাইন", pack: "১০টি স্যাশে", price: 55, stock: 28, reorder: 20, shelf: "C2", expiry: "2026-12-04", batch: "ORS-2511" },
  { id: "P-455", name: "Ceevit", generic: "ভিটামিন সি", pack: "২০টি ট্যাবলেট", price: 40, stock: 40, reorder: 15, shelf: "C4", expiry: "2026-12-09", batch: "CEV-2510" },
  { id: "P-470", name: "D-Rise 2000", generic: "ভিটামিন ডি৩", pack: "১০টি ক্যাপসুল", price: 150, stock: 17, reorder: 8, shelf: "C4", expiry: "2027-09-01", batch: "DRS-2611" },
  { id: "P-512", name: "Cef-3 200", generic: "সেফিক্সিম", pack: "৮টি ক্যাপসুল", price: 280, stock: 14, reorder: 8, shelf: "D1", expiry: "2027-05-19", batch: "CF3-2606" },
  { id: "P-530", name: "Azithrocin 500", generic: "অ্যাজিথ্রোমাইসিন", pack: "৬টি ট্যাবলেট", price: 168, stock: 4, reorder: 12, shelf: "D1", expiry: "2027-07-03", batch: "AZI-2609" },
  { id: "P-544", name: "Neoceptin R", generic: "সেফুরোক্সিম", pack: "৭টি ট্যাবলেট", price: 245, stock: 4, reorder: 6, shelf: "D2", expiry: "2026-11-18", batch: "NCR-2504" },
  { id: "P-608", name: "Amdocal 5", generic: "অ্যামলোডিপিন", pack: "৩০টি ট্যাবলেট", price: 90, stock: 7, reorder: 20, shelf: "E1", expiry: "2027-11-11", batch: "AMD-2610" },
  { id: "P-616", name: "Comet 500", generic: "মেটফরমিন", pack: "৫০টি ট্যাবলেট", price: 75, stock: 26, reorder: 10, shelf: "E1", expiry: "2027-06-02", batch: "CMT-2605" },
  { id: "P-702", name: "Savlon 50ml", generic: "অ্যান্টিসেপটিক", pack: "৫০ মিলি", price: 55, stock: 11, reorder: 8, shelf: "F1", expiry: "2026-12-19", batch: "SVL-2509" },
  { id: "P-718", name: "Betadine oint.", generic: "পোভিডন-আয়োডিন", pack: "২০ গ্রাম", price: 115, stock: 2, reorder: 6, shelf: "F2", expiry: "2026-09-02", batch: "BTD-2406" },
]

export const customers: Customer[] = [
  { id: "C-01", name: "রাহিম উদ্দিন", phone: "01712-448190", area: "মিরপুর ১০", since: "2025-04-12" },
  { id: "C-02", name: "নুসরাত জাহান", phone: "01819-220471", area: "ধানমন্ডি ৮", since: "2026-11-22" },
  { id: "C-03", name: "কামাল হোসেন", phone: "01678-903314", area: "মোহাম্মদপুর", since: "2024-11-02" },
  { id: "C-04", name: "শায়লা আক্তার", phone: "01911-556028", area: "লালমাটিয়া", since: "2026-08-19" },
  { id: "C-05", name: "তানভীর আহমেদ", phone: "01552-118764", area: "কলাবাগান", since: "2026-11-25" },
  { id: "C-06", name: "মিতু চৌধুরী", phone: "01715-882043", area: "জিগাতলা", since: "2023-06-14" },
  { id: "C-07", name: "জাহিদুল ইসলাম", phone: "01309-441287", area: "শংকর", since: "2026-11-26" },
  { id: "C-08", name: "ফারহানা ইয়াসমিন", phone: "01867-330912", area: "ধানমন্ডি ১৫", since: "2025-12-01" },
  { id: "C-09", name: "ইমরান কবির", phone: "01611-774520", area: "রায়েরবাজার", since: "2026-11-24" },
  { id: "C-10", name: "লায়লা বানু", phone: "01944-208163", area: "হাজারীবাগ", since: "2022-09-30" },
  { id: "C-11", name: "সাব্বির রহমান", phone: "01789-661245", area: "নিউ মার্কেট", since: "2026-11-21" },
  { id: "C-12", name: "রোকেয়া বেগম", phone: "01400-552819", area: "লালবাগ", since: "2024-02-17" },
  { id: "C-13", name: "হারুন মিয়া", phone: "01723-904418", area: "ধানমন্ডি ৪", since: "2024-07-08" },
  { id: "C-14", name: "সালমা পারভীন", phone: "01933-771204", area: "কলাবাগান", since: "2026-01-15" },
]

export const orders: Order[] = [
  { id: "ORD-1801", customer: "C-10", time: "2026-11-21T09:20:00", status: "Delivered", items: [["P-104", 30], ["P-410", 8], ["P-455", 4]] },
  { id: "ORD-1802", customer: "C-13", time: "2026-11-21T13:05:00", status: "Delivered", items: [["P-207", 4], ["P-221", 2], ["P-118", 6]] },
  { id: "ORD-1803", customer: "C-12", time: "2026-11-21T18:40:00", status: "Delivered", items: [["P-616", 4], ["P-608", 2], ["P-702", 2], ["P-104", 10]] },
  { id: "ORD-1804", customer: "C-03", time: "2026-11-21T19:10:00", status: "Delivered", items: [["P-410", 6], ["P-305", 3]] },
  { id: "ORD-1805", customer: "C-06", time: "2026-11-21T20:05:00", status: "Delivered", items: [["P-470", 3], ["P-318", 2]] },
  { id: "ORD-1808", customer: "C-03", time: "2026-11-22T10:15:00", status: "Delivered", items: [["P-410", 10], ["P-104", 20]] },
  { id: "ORD-1809", customer: "C-08", time: "2026-11-22T12:48:00", status: "Delivered", items: [["P-305", 4], ["P-318", 2], ["P-207", 1]] },
  { id: "ORD-1810", customer: "C-06", time: "2026-11-22T16:10:00", status: "Delivered", items: [["P-470", 2], ["P-702", 2], ["P-455", 3]] },
  { id: "ORD-1811", customer: "C-01", time: "2026-11-22T19:22:00", status: "Delivered", items: [["P-118", 8], ["P-207", 2], ["P-104", 12]] },
  { id: "ORD-1812", customer: "C-14", time: "2026-11-22T20:40:00", status: "Delivered", items: [["P-512", 2], ["P-530", 2]] },
  { id: "ORD-1813", customer: "C-13", time: "2026-11-22T21:05:00", status: "Delivered", items: [["P-207", 3], ["P-616", 4]] },
  { id: "ORD-1816", customer: "C-14", time: "2026-11-23T11:05:00", status: "Delivered", items: [["P-512", 3], ["P-530", 2], ["P-104", 8]] },
  { id: "ORD-1817", customer: "C-11", time: "2026-11-23T14:30:00", status: "Cancelled", items: [["P-305", 2]] },
  { id: "ORD-1818", customer: "C-04", time: "2026-11-23T17:55:00", status: "Delivered", items: [["P-104", 10], ["P-455", 4], ["P-410", 4]] },
  { id: "ORD-1819", customer: "C-10", time: "2026-11-23T18:20:00", status: "Delivered", items: [["P-207", 2], ["P-221", 2], ["P-118", 4]] },
  { id: "ORD-1820", customer: "C-12", time: "2026-11-23T19:40:00", status: "Delivered", items: [["P-616", 6], ["P-608", 3]] },
  { id: "ORD-1822", customer: "C-09", time: "2026-11-24T09:40:00", status: "Delivered", items: [["P-118", 2], ["P-305", 2], ["P-104", 6]] },
  { id: "ORD-1823", customer: "C-13", time: "2026-11-24T11:18:00", status: "Delivered", items: [["P-207", 5], ["P-616", 4], ["P-221", 2]] },
  { id: "ORD-1824", customer: "C-10", time: "2026-11-24T15:02:00", status: "Delivered", items: [["P-410", 8], ["P-104", 16], ["P-455", 4]] },
  { id: "ORD-1825", customer: "C-02", time: "2026-11-24T18:26:00", status: "Delivered", items: [["P-318", 2], ["P-305", 3], ["P-702", 1]] },
  { id: "ORD-1826", customer: "C-01", time: "2026-11-24T19:15:00", status: "Delivered", items: [["P-207", 2], ["P-118", 6], ["P-530", 1]] },
  { id: "ORD-1827", customer: "C-08", time: "2026-11-24T20:10:00", status: "Delivered", items: [["P-470", 4], ["P-512", 2]] },
  { id: "ORD-1830", customer: "C-05", time: "2026-11-25T10:50:00", status: "Delivered", items: [["P-608", 2], ["P-104", 8], ["P-207", 1]] },
  { id: "ORD-1831", customer: "C-06", time: "2026-11-25T13:33:00", status: "Delivered", items: [["P-470", 3], ["P-455", 5], ["P-702", 2]] },
  { id: "ORD-1832", customer: "C-03", time: "2026-11-25T20:05:00", status: "Delivered", items: [["P-410", 12], ["P-104", 12], ["P-305", 2]] },
  { id: "ORD-1829", customer: "C-14", time: "2026-11-25T16:44:00", status: "Delivered", items: [["P-530", 3], ["P-512", 2]] },
  { id: "ORD-1834", customer: "C-07", time: "2026-11-26T08:55:00", status: "Delivered", items: [["P-104", 4], ["P-410", 2]] },
  { id: "ORD-1835", customer: "C-12", time: "2026-11-26T10:40:00", status: "Delivered", items: [["P-616", 6], ["P-608", 3], ["P-455", 4]] },
  { id: "ORD-1833", customer: "C-08", time: "2026-11-26T12:15:00", status: "Delivered", items: [["P-221", 3], ["P-207", 3], ["P-118", 4]] },
  { id: "ORD-1844", customer: "C-09", time: "2026-11-26T19:10:00", status: "Pending", items: [["P-530", 2], ["P-305", 2]] },
  { id: "ORD-1843", customer: "C-13", time: "2026-11-26T17:25:00", status: "Delivered", items: [["P-207", 6], ["P-104", 20], ["P-410", 6]] },
  { id: "ORD-1842", customer: "C-10", time: "2026-11-26T18:05:00", status: "Delivered", items: [["P-470", 2], ["P-318", 2], ["P-702", 3], ["P-104", 10]] },
  { id: "ORD-1836", customer: "C-12", time: "2026-11-27T09:10:00", status: "Delivered", items: [["P-530", 6], ["P-512", 4], ["P-104", 13]] },
  { id: "ORD-1837", customer: "C-14", time: "2026-11-27T09:48:00", status: "Delivered", items: [["P-470", 4], ["P-305", 5], ["P-318", 3], ["P-702", 3]] },
  { id: "ORD-1838", customer: "C-13", time: "2026-11-27T10:20:00", status: "Delivered", items: [["P-207", 6], ["P-118", 10], ["P-221", 4], ["P-616", 6]] },
  { id: "ORD-1839", customer: "C-10", time: "2026-11-27T10:55:00", status: "Delivered", items: [["P-104", 20], ["P-207", 3], ["P-410", 6], ["P-455", 5]] },
  { id: "ORD-1840", customer: "C-09", time: "2026-11-27T11:15:00", status: "Delivered", items: [["P-530", 4], ["P-512", 3], ["P-221", 2]] },
  { id: "ORD-1845", customer: "C-03", time: "2026-11-27T11:40:00", status: "Delivered", items: [["P-410", 8], ["P-104", 12]] },
  { id: "ORD-1846", customer: "C-04", time: "2026-11-27T12:05:00", status: "Cancelled", items: [["P-512", 2]] },
  { id: "ORD-1847", customer: "C-08", time: "2026-11-27T12:28:00", status: "Delivered", items: [["P-221", 2], ["P-207", 1], ["P-118", 3]] },
  { id: "ORD-1848", customer: "C-07", time: "2026-11-27T13:10:00", status: "Pending", items: [["P-530", 2], ["P-512", 1]] },
  { id: "ORD-1849", customer: "C-06", time: "2026-11-27T14:02:00", status: "Delivered", items: [["P-470", 2], ["P-455", 4], ["P-702", 2]] },
  { id: "ORD-1850", customer: "C-02", time: "2026-11-27T15:16:00", status: "Delivered", items: [["P-305", 3], ["P-318", 2]] },
  { id: "ORD-1851", customer: "C-05", time: "2026-11-27T15:48:00", status: "Pending", items: [["P-608", 2], ["P-616", 3], ["P-104", 10]] },
  { id: "ORD-1852", customer: "C-01", time: "2026-11-27T16:05:00", status: "Pending", items: [["P-118", 4], ["P-207", 2], ["P-410", 2]] },
]

const productById = new Map(products.map((product) => [product.id, product]))
const customerById = new Map(customers.map((customer) => [customer.id, customer]))

export function productOf(id: string) {
  const product = productById.get(id)
  if (!product) throw new Error(id)
  return product
}

export function customerOf(id: string) {
  const customer = customerById.get(id)
  if (!customer) throw new Error(id)
  return customer
}

export function orderTotal(order: Order) {
  return order.items.reduce((sum, [id, qty]) => sum + productOf(id).price * qty, 0)
}

export function itemLabel(order: Order) {
  return order.items
    .map(([id, qty]) => `${productOf(id).name} × ${bn(qty)}`)
    .join(", ")
}

export function isNewCustomer(customer: Customer) {
  return customer.since >= WEEK_START
}

export function onShelf(product: Product, pulled: ReadonlySet<string>) {
  return !pulled.has(product.id)
}

export function expiredProducts(pulled: ReadonlySet<string>) {
  return products.filter((product) => onShelf(product, pulled) && daysUntil(product.expiry) < 0)
}

export function soonProducts(pulled: ReadonlySet<string>, days: number) {
  return products
    .filter((product) => {
      const left = daysUntil(product.expiry)
      return onShelf(product, pulled) && left >= 0 && left <= days
    })
    .sort((a, b) => daysUntil(a.expiry) - daysUntil(b.expiry))
}

export function lowStock(pulled: ReadonlySet<string>) {
  return products.filter(
    (product) => onShelf(product, pulled) && daysUntil(product.expiry) >= 0 && product.stock <= product.reorder,
  )
}

export function weekOrders() {
  return orders.filter((order) => order.time.slice(0, 10) >= WEEK_START)
}

export function todayOrders() {
  return orders.filter((order) => order.time.startsWith(TODAY))
}

export function sales(list: Order[]) {
  return list
    .filter((order) => order.status !== "Cancelled")
    .reduce((sum, order) => sum + orderTotal(order), 0)
}

export function series() {
  const days: { date: string; label: string; total: number; count: number }[] = []
  const start = new Date(`${WEEK_START}T00:00:00Z`)
  for (let index = 0; index < 7; index += 1) {
    const date = new Date(start)
    date.setUTCDate(start.getUTCDate() + index)
    const iso = date.toISOString().slice(0, 10)
    const dayOrders = orders.filter(
      (order) => order.time.startsWith(iso) && order.status !== "Cancelled",
    )
    days.push({
      date: iso,
      label: WEEKDAYS[index],
      total: dayOrders.reduce((sum, order) => sum + orderTotal(order), 0),
      count: dayOrders.length,
    })
  }
  return days
}

export function topProducts() {
  const sold = new Map<string, number>()
  for (const order of weekOrders()) {
    if (order.status === "Cancelled") continue
    for (const [id, qty] of order.items) sold.set(id, (sold.get(id) ?? 0) + qty)
  }
  return [...sold.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, qty]) => ({ product: productOf(id), qty }))
}

export function customerSpend(customerId: string) {
  return orders
    .filter((order) => order.customer === customerId && order.status !== "Cancelled")
    .reduce((sum, order) => sum + orderTotal(order), 0)
}

export function lastOrder(customerId: string) {
  return orders
    .filter((order) => order.customer === customerId)
    .sort((a, b) => b.time.localeCompare(a.time))[0]
}
