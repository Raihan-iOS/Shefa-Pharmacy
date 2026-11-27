import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { toast } from "sonner"
import {
  Bell,
  CalendarClock,
  ClipboardList,
  LayoutDashboard,
  Moon,
  Pill,
  Search,
  Settings,
  Sun,
  Users,
} from "lucide-react"
import { Bar, BarChart, CartesianGrid, Cell, XAxis } from "recharts"

import { useTheme } from "@/components/theme-provider"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Logo } from "@/components/logo"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import {
  type Customer,
  type Order,
  type Product,
  type Status,
  type ViewId,
  NAV,
  STATUS_LABEL,
  TODAY,
  bn,
  customerOf,
  customerSpend,
  customers,
  daysUntil,
  expiredProducts,
  isNewCustomer,
  itemLabel,
  lastOrder,
  lowStock,
  money,
  orderTotal,
  orders,
  prettyDate,
  prettyTime,
  productOf,
  products,
  sales,
  series,
  soonProducts,
  todayOrders,
  topProducts,
  weekOrders,
} from "@/lib/pharmacy"

const ICONS = {
  dashboard: LayoutDashboard,
  orders: ClipboardList,
  products: Pill,
  expiry: CalendarClock,
  customers: Users,
  settings: Settings,
} as const

const salesConfig = {
  total: { label: "বিক্রি", color: "var(--chart-1)" },
} satisfies ChartConfig

type OrderFilter = "all" | Status
type Alert = { view: ViewId; filter?: Status; title: string; detail: string }

function readSet(key: string) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "[]") as unknown
    return new Set(Array.isArray(raw) ? raw.filter((item) => typeof item === "string") : [])
  } catch {
    return new Set<string>()
  }
}

function readWindow() {
  const value = Number(localStorage.getItem("shefa-window"))
  return value === 60 || value === 90 ? value : 30
}

function expiryPhrase(days: number) {
  if (days < 0) return `${bn(Math.abs(days))} দিন আগে মেয়াদ শেষ`
  if (days === 0) return "আজ মেয়াদ শেষ"
  return `${bn(days)} দিন বাকি`
}

function includes(text: string, query: string) {
  return text.toLowerCase().includes(query.trim().toLowerCase())
}

function productBlob(product: Product) {
  return [product.name, product.generic, product.batch, product.shelf, product.pack].join(" ")
}

function orderBlob(order: Order) {
  const person = customerOf(order.customer)
  return [order.id, person.name, person.area, itemLabel(order), STATUS_LABEL[order.status]].join(" ")
}

function StatusBadge({ status }: { status: Status }) {
  const tone =
    status === "Pending"
      ? "border-transparent bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-100"
      : status === "Delivered"
        ? "border-transparent bg-primary/15 text-primary"
        : "border-transparent bg-destructive/15 text-destructive"
  return (
    <Badge variant="outline" className={tone}>
      {STATUS_LABEL[status]}
    </Badge>
  )
}

function Fade({ id, children }: { id: string; children: React.ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={id}
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduce ? undefined : { opacity: 0, y: -6 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

export default function App() {
  const [view, setView] = useState<ViewId>("dashboard")
  const [query, setQuery] = useState("")
  const [searchOpen, setSearchOpen] = useState(false)
  const [orderFilter, setOrderFilter] = useState<OrderFilter>("all")
  const [customerFilter, setCustomerFilter] = useState<"all" | "new">("all")
  const [warningDays, setWarningDays] = useState(readWindow)
  const [alertExpiry, setAlertExpiry] = useState(
    () => localStorage.getItem("shefa-alert-expiry") !== "0",
  )
  const [pulled, setPulled] = useState(readSet.bind(null, "shefa-pulled"))
  const blurTimer = useRef<number | null>(null)

  useEffect(() => {
    localStorage.setItem("shefa-pulled", JSON.stringify([...pulled]))
  }, [pulled])

  const expired = useMemo(() => expiredProducts(pulled), [pulled])
  const soon = useMemo(() => soonProducts(pulled, warningDays), [pulled, warningDays])
  const short = useMemo(() => lowStock(pulled), [pulled])
  const pending = useMemo(
    () => orders.filter((order) => order.status === "Pending"),
    [],
  )
  const alerts = useMemo<Alert[]>(() => {
    const items: Alert[] = []
    if (alertExpiry) {
      for (const product of expired) {
        items.push({
          view: "expiry",
          title: `${product.name} মেয়াদোত্তীর্ণ`,
          detail: `ব্যাচ ${product.batch}, শেলফ ${product.shelf}. ${prettyDate(product.expiry)}.`,
        })
      }
      for (const product of soon) {
        items.push({
          view: "expiry",
          title: `${product.name}, ${expiryPhrase(daysUntil(product.expiry))}`,
          detail: `ব্যাচ ${product.batch}, ${prettyDate(product.expiry)}.`,
        })
      }
    }
    for (const order of [...pending].sort((a, b) => b.time.localeCompare(a.time))) {
      const person = customerOf(order.customer)
      items.push({
        view: "orders",
        filter: "Pending",
        title: `${order.id} এখনো অপেক্ষমাণ`,
        detail: `${person.name}, ${money(orderTotal(order))}.`,
      })
    }
    return items
  }, [alertExpiry, expired, soon, pending])

  const suggestions = useMemo(() => {
    const q = query.trim()
    if (!q) return { products: [] as Product[], orders: [] as Order[], customers: [] as Customer[] }
    return {
      products: products.filter((product) => includes(productBlob(product), q)).slice(0, 4),
      orders: orders.filter((order) => includes(orderBlob(order), q)).slice(0, 4),
      customers: customers
        .filter((person) => includes([person.name, person.area, person.phone].join(" "), q))
        .slice(0, 4),
    }
  }, [query])
  const suggestionCount =
    suggestions.products.length + suggestions.orders.length + suggestions.customers.length

  function openView(next: ViewId, filter?: Status) {
    setView(next)
    if (filter) setOrderFilter(filter)
    setSearchOpen(false)
  }

  function pull(product: Product) {
    setPulled((current) => new Set(current).add(product.id))
    toast.success(`${product.name} শেলফ ${product.shelf} থেকে সরানো হয়েছে।`)
  }

  function restore(product: Product) {
    setPulled((current) => {
      const next = new Set(current)
      next.delete(product.id)
      return next
    })
    toast(`${product.name} আবার শেলফ ${product.shelf}-এ রাখা হয়েছে।`)
  }

  return (
    <TooltipProvider>
      <SidebarProvider>
        <PharmacySidebar
          view={view}
          expiredCount={expired.length}
          onView={(next) => openView(next)}
        />
        <SidebarInset className="min-w-0">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur md:px-4">
            <SidebarTrigger />
            <div className="relative min-w-0 flex-1 md:max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setSearchOpen(true)
                }}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => {
                  blurTimer.current = window.setTimeout(() => setSearchOpen(false), 160)
                }}
                placeholder="ওষুধ, অর্ডার, কাস্টমার খুঁজুন"
                aria-label="খুঁজুন"
                className="pl-8"
              />
              {searchOpen && query.trim() && (
                <div className="absolute top-10 z-30 w-full overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10">
                  {suggestionCount === 0 ? (
                    <p className="px-3 py-4 text-sm text-muted-foreground">কিছু পাওয়া যায়নি।</p>
                  ) : (
                    <div className="max-h-80 overflow-auto p-1">
                      <SuggestGroup title="ওষুধ">
                        {suggestions.products.map((product) => (
                          <SuggestRow
                            key={product.id}
                            title={product.name}
                            detail={`${product.generic} · শেলফ ${product.shelf}`}
                            onPick={() => openView("products")}
                          />
                        ))}
                      </SuggestGroup>
                      <SuggestGroup title="অর্ডার">
                        {suggestions.orders.map((order) => (
                          <SuggestRow
                            key={order.id}
                            title={order.id}
                            detail={`${customerOf(order.customer).name} · ${money(orderTotal(order))}`}
                            onPick={() => openView("orders")}
                          />
                        ))}
                      </SuggestGroup>
                      <SuggestGroup title="কাস্টমার">
                        {suggestions.customers.map((person) => (
                          <SuggestRow
                            key={person.id}
                            title={person.name}
                            detail={person.area}
                            onPick={() => openView("customers")}
                          />
                        ))}
                      </SuggestGroup>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="সতর্কতা"
                  className={cn(buttonVariants({ variant: "outline", size: "icon" }), "relative")}
                >
                  <Bell />
                  {alerts.length > 0 && (
                    <span className="absolute -top-1 -right-1 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-medium text-white">
                      {bn(alerts.length)}
                    </span>
                  )}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <DropdownMenuLabel>সতর্কতা</DropdownMenuLabel>
                  {alerts.length === 0 ? (
                    <p className="px-2 py-3 text-sm text-muted-foreground">কোনো সতর্কতা নেই।</p>
                  ) : (
                    alerts.map((item) => (
                      <DropdownMenuItem
                        key={item.title}
                        onClick={() => openView(item.view, item.filter)}
                        className="items-start"
                      >
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="truncate">{item.title}</span>
                          <span className="truncate text-xs text-muted-foreground">{item.detail}</span>
                        </span>
                      </DropdownMenuItem>
                    ))
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              <ThemeButton />
              <div className="hidden items-center gap-2 pl-1 sm:flex">
                <Avatar>
                  <AvatarFallback className="bg-primary/15 text-xs font-medium text-primary">না</AvatarFallback>
                </Avatar>
                <div className="leading-tight">
                  <div className="text-sm font-medium">নাহিদ</div>
                  <div className="text-xs text-muted-foreground">মালিক</div>
                </div>
              </div>
            </div>
          </header>
          <div className="min-w-0 flex-1 p-4 md:p-6">
            <Fade id={view}>
              <div className="mb-5">
                <h1 className="text-xl font-semibold tracking-tight">
                  {NAV.find((item) => item.id === view)?.label}
                </h1>
                <p className="text-sm text-muted-foreground">
                  শুক্রবার, {prettyDate(TODAY)} · কাউন্টার, ধানমন্ডি
                </p>
              </div>
              {view === "dashboard" && (
                <Dashboard
                  expired={expired}
                  soon={soon}
                  short={short}
                  onOpen={openView}
                  onPull={pull}
                />
              )}
              {view === "orders" && (
                <OrdersView filter={orderFilter} onFilter={setOrderFilter} query={query} />
              )}
              {view === "products" && <ProductsView query={query} pulled={pulled} />}
              {view === "expiry" && (
                <ExpiryView
                  expired={expired}
                  soon={soon}
                  pulled={pulled}
                  days={warningDays}
                  onPull={pull}
                  onRestore={restore}
                />
              )}
              {view === "customers" && (
                <CustomersView filter={customerFilter} onFilter={setCustomerFilter} query={query} />
              )}
              {view === "settings" && (
                <SettingsView
                  days={warningDays}
                  alertExpiry={alertExpiry}
                  onDays={(days) => {
                    setWarningDays(days)
                    localStorage.setItem("shefa-window", String(days))
                  }}
                  onAlert={(value) => {
                    setAlertExpiry(value)
                    localStorage.setItem("shefa-alert-expiry", value ? "1" : "0")
                  }}
                />
              )}
            </Fade>
          </div>
        </SidebarInset>
      </SidebarProvider>
      <Toaster />
    </TooltipProvider>
  )
}

function ThemeButton() {
  const { theme, setTheme } = useTheme()
  const dark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)
  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={dark ? "লাইট মোড" : "ডার্ক মোড"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  )
}

function PharmacySidebar({
  view,
  expiredCount,
  onView,
}: {
  view: ViewId
  expiredCount: number
  onView: (view: ViewId) => void
}) {
  const { setOpenMobile } = useSidebar()
  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-1.5">
          <Logo />
          <div className="leading-tight">
            <div className="font-semibold">শেফা ফার্মেসি</div>
            <div className="text-xs text-muted-foreground">ধানমন্ডি শাখা</div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>কাউন্টার</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map((item) => {
                const Icon = ICONS[item.id]
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={view === item.id}
                      tooltip={item.label}
                      onClick={() => {
                        onView(item.id)
                        setOpenMobile(false)
                      }}
                    >
                      <Icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                    {item.id === "expiry" && expiredCount > 0 && (
                      <SidebarMenuBadge className="bg-destructive/15 text-destructive">
                        {bn(expiredCount)}
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="px-2 py-1 text-xs leading-5 text-muted-foreground">
          <div>বাড়ি ৪৮, রোড ৮, ধানমন্ডি</div>
          <div>০১৭১৩-২২০৮৪৫</div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}

function SuggestGroup({ title, children }: { title: string; children: React.ReactNode }) {
  const list = Array.isArray(children) ? children : [children]
  if (list.every((child) => child == null || child === false)) return null
  return (
    <div className="py-1">
      <div className="px-2 py-1 text-xs font-medium text-muted-foreground">{title}</div>
      {children}
    </div>
  )
}

function SuggestRow({
  title,
  detail,
  onPick,
}: {
  title: string
  detail: string
  onPick: () => void
}) {
  return (
    <button
      type="button"
      onMouseDown={(event) => {
        event.preventDefault()
        onPick()
      }}
      className="flex w-full flex-col rounded-md px-2 py-1.5 text-left hover:bg-muted"
    >
      <span className="text-sm">{title}</span>
      <span className="text-xs text-muted-foreground">{detail}</span>
    </button>
  )
}

function Stat({
  label,
  value,
  hint,
  index,
}: {
  label: string
  value: string
  hint: string
  index: number
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: reduce ? 0 : index * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <Card>
        <CardHeader>
          <CardDescription>{label}</CardDescription>
          <CardTitle className="text-2xl tracking-tight">{value}</CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">{hint}</CardContent>
      </Card>
    </motion.div>
  )
}

function Dashboard({
  expired,
  soon,
  short,
  onOpen,
  onPull,
}: {
  expired: Product[]
  soon: Product[]
  short: Product[]
  onOpen: (view: ViewId) => void
  onPull: (product: Product) => void
}) {
  const reduce = useReducedMotion()
  const days = series()
  const weekTotal = sales(weekOrders())
  const best = topProducts()
  const recent = [...orders].sort((a, b) => b.time.localeCompare(a.time)).slice(0, 7)
  const preview = [...expired, ...soon].slice(0, 4)

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="আজকের বিক্রি" value={money(sales(todayOrders()))} hint="বাতিল ইনভয়েস বাদ" index={0} />
        <Stat label="মোট অর্ডার" value={bn(orders.length)} hint="২১ থেকে ২৭ নভেম্বর, বাতিলসহ" index={1} />
        <Stat
          label="নতুন কাস্টমার"
          value={bn(customers.filter(isNewCustomer).length)}
          hint="২১ নভেম্বর থেকে"
          index={2}
        />
        <Stat
          label="অপেক্ষমাণ অর্ডার"
          value={bn(orders.filter((order) => order.status === "Pending").length)}
          hint="পিকআপের অপেক্ষায়"
          index={3}
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>এই সপ্তাহের বিক্রি</CardTitle>
            <CardDescription>
              {money(weekTotal)} · বাতিল বাদ · আজকের বার সবুজ
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={salesConfig} className="aspect-auto h-56 w-full">
              <BarChart data={days} margin={{ left: 0, right: 0, top: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) => (
                        <span className="font-medium">{money(Number(value))}</span>
                      )}
                    />
                  }
                />
                <Bar dataKey="total" radius={6} isAnimationActive={!reduce} animationDuration={700}>
                  {days.map((day) => (
                    <Cell
                      key={day.date}
                      fill={day.date === TODAY ? "var(--chart-1)" : "var(--chart-2)"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
            <p className="mt-4 text-xs text-muted-foreground">এই সপ্তাহে সবচেয়ে বেশি বিক্রি</p>
            <ol className="mt-2 flex flex-col gap-1.5 text-sm">
              {best.map((row, index) => (
                <li key={row.product.id} className="flex items-center justify-between gap-3">
                  <span>
                    <span className="text-muted-foreground">{bn(index + 1)}. </span>
                    {row.product.name}
                  </span>
                  <span className="text-muted-foreground">{bn(row.qty)} টি</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>মেয়াদ</CardTitle>
            <CardDescription>মেয়াদোত্তীর্ণ আর কাছাকাছি ব্যাচ</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {expired.length > 0 && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {bn(expired.length)}টি ব্যাচ মেয়াদ পেরিয়ে গেছে। পরের বিক্রির আগে শেলফ থেকে সরান।
              </p>
            )}
            {preview.map((product) => {
              const days = daysUntil(product.expiry)
              const overdue = days < 0
              return (
                <div key={product.id} className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{product.name}</div>
                    <div className="text-xs text-muted-foreground">
                      ব্যাচ {product.batch} · শেলফ {product.shelf} · {expiryPhrase(days)}
                    </div>
                  </div>
                  {overdue ? (
                    <Button size="sm" variant="destructive" onClick={() => onPull(product)}>
                      শেলফ থেকে সরান
                    </Button>
                  ) : (
                    <Badge variant="outline">আগে বিক্রি করুন</Badge>
                  )}
                </div>
              )
            })}
            <Button variant="ghost" className="self-start px-0" onClick={() => onOpen("expiry")}>
              সব ব্যাচ দেখুন
            </Button>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 xl:grid-cols-5">
        <Card className="min-w-0 xl:col-span-3">
          <CardHeader>
            <CardTitle>সাম্প্রতিক অর্ডার</CardTitle>
            <CardDescription>কাউন্টারের শেষ কয়েকটি ইনভয়েস</CardDescription>
          </CardHeader>
          <CardContent>
            <OrderTable rows={recent} />
            <Button variant="ghost" className="mt-2 px-0" onClick={() => onOpen("orders")}>
              সব অর্ডার
            </Button>
          </CardContent>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>কম স্টক</CardTitle>
            <CardDescription>মেয়াদোত্তীর্ণ ব্যাচ এখানে আসে না</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {short.map((product) => (
              <div key={product.id} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{product.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {product.generic} · শেলফ {product.shelf}
                  </div>
                </div>
                <div className="text-right text-sm">
                  <div className="font-medium">{bn(product.stock)} টি</div>
                  <div className="text-xs text-muted-foreground">সীমা {bn(product.reorder)}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function OrderTable({ rows }: { rows: Order[] }) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">এই ফিল্টারে কোনো অর্ডার নেই।</p>
  }
  return (
    <Table className="min-w-[720px]">
      <TableHeader>
        <TableRow>
          <TableHead>অর্ডার</TableHead>
          <TableHead>কাস্টমার</TableHead>
          <TableHead>ওষুধ</TableHead>
          <TableHead>টাকা</TableHead>
          <TableHead>অবস্থা</TableHead>
          <TableHead>সময়</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((order) => {
          const person = customerOf(order.customer)
          return (
            <TableRow key={order.id}>
              <TableCell className="font-medium">{order.id}</TableCell>
              <TableCell>
                <div>{person.name}</div>
                <div className="text-xs text-muted-foreground">{person.area}</div>
              </TableCell>
              <TableCell className="max-w-56 whitespace-normal">{itemLabel(order)}</TableCell>
              <TableCell>{money(orderTotal(order))}</TableCell>
              <TableCell>
                <StatusBadge status={order.status} />
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <div>{prettyDate(order.time)}</div>
                <div className="text-xs text-muted-foreground">{prettyTime(order.time)}</div>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

function FilterChips<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { id: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((option) => (
        <Button
          key={option.id}
          size="sm"
          variant={value === option.id ? "default" : "outline"}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}

function OrdersView({
  filter,
  onFilter,
  query,
}: {
  filter: OrderFilter
  onFilter: (filter: OrderFilter) => void
  query: string
}) {
  const rows = [...orders]
    .sort((a, b) => b.time.localeCompare(a.time))
    .filter((order) => (filter === "all" ? true : order.status === filter))
    .filter((order) => !query.trim() || includes(orderBlob(order), query))
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>সব অর্ডার</CardTitle>
        <CardDescription>{bn(rows.length)}টি দেখা যাচ্ছে</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <FilterChips
          value={filter}
          onChange={onFilter}
          options={[
            { id: "all", label: "সব" },
            { id: "Pending", label: "অপেক্ষমাণ" },
            { id: "Delivered", label: "পৌঁছেছে" },
            { id: "Cancelled", label: "বাতিল" },
          ]}
        />
        <OrderTable rows={rows} />
      </CardContent>
    </Card>
  )
}

function ProductsView({ query, pulled }: { query: string; pulled: Set<string> }) {
  const rows = products.filter(
    (product) => !query.trim() || includes(productBlob(product), query),
  )
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>ওষুধের তালিকা</CardTitle>
        <CardDescription>{bn(rows.length)}টি ওষুধ</CardDescription>
      </CardHeader>
      <CardContent>
        <Table className="min-w-[760px]">
          <TableHeader>
            <TableRow>
              <TableHead>ওষুধ</TableHead>
              <TableHead>দাম</TableHead>
              <TableHead>স্টক</TableHead>
              <TableHead>শেলফ</TableHead>
              <TableHead>মেয়াদ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((product) => {
              const gone = pulled.has(product.id)
              const days = daysUntil(product.expiry)
              return (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="font-medium">{product.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {product.generic} · {product.pack}
                    </div>
                  </TableCell>
                  <TableCell>{money(product.price)}</TableCell>
                  <TableCell>
                    {bn(product.stock)} টি
                    {product.stock <= product.reorder && days >= 0 && !gone && (
                      <div className="text-xs text-destructive">কম স্টক</div>
                    )}
                  </TableCell>
                  <TableCell>{gone ? "সরানো" : product.shelf}</TableCell>
                  <TableCell>
                    <div>{prettyDate(product.expiry)}</div>
                    <div className="text-xs text-muted-foreground">{expiryPhrase(days)}</div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

function ExpiryLine({
  product,
  action,
}: {
  product: Product
  action: React.ReactNode
}) {
  const days = daysUntil(product.expiry)
  return (
    <div className="flex items-start justify-between gap-3 border-b py-3 last:border-0">
      <div className="min-w-0">
        <div className="text-sm font-medium">{product.name}</div>
        <div className="text-xs text-muted-foreground">
          {product.generic} · ব্যাচ {product.batch} · শেলফ {product.shelf} · {bn(product.stock)} টি ·{" "}
          {money(product.price)}
        </div>
        <div className="text-xs text-muted-foreground">
          {prettyDate(product.expiry)} · {expiryPhrase(days)}
        </div>
      </div>
      {action}
    </div>
  )
}

function ExpiryView({
  expired,
  soon,
  pulled,
  days,
  onPull,
  onRestore,
}: {
  expired: Product[]
  soon: Product[]
  pulled: Set<string>
  days: number
  onPull: (product: Product) => void
  onRestore: (product: Product) => void
}) {
  const stored = products.filter((product) => pulled.has(product.id))
  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader>
          <CardTitle>মেয়াদোত্তীর্ণ</CardTitle>
          <CardDescription>এগুলো আর বিক্রি করা যাবে না</CardDescription>
        </CardHeader>
        <CardContent>
          {expired.length === 0 ? (
            <p className="text-sm text-muted-foreground">শেলফে মেয়াদোত্তীর্ণ ওষুধ নেই।</p>
          ) : (
            expired.map((product) => (
              <ExpiryLine
                key={product.id}
                product={product}
                action={
                  <Button size="sm" variant="destructive" onClick={() => onPull(product)}>
                    শেলফ থেকে সরান
                  </Button>
                }
              />
            ))
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{bn(days)} দিনের মধ্যে মেয়াদ</CardTitle>
          <CardDescription>আগে বিক্রি করে ফেলুন</CardDescription>
        </CardHeader>
        <CardContent>
          {soon.length === 0 ? (
            <p className="text-sm text-muted-foreground">এই সময়ের মধ্যে কিছু শেষ হচ্ছে না।</p>
          ) : (
            soon.map((product) => (
              <ExpiryLine
                key={product.id}
                product={product}
                action={<Badge variant="outline">আগে বিক্রি করুন</Badge>}
              />
            ))
          )}
        </CardContent>
      </Card>
      {stored.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>শেলফ থেকে সরানো</CardTitle>
            <CardDescription>ভুলে সরিয়ে থাকলে আবার রাখুন</CardDescription>
          </CardHeader>
          <CardContent>
            {stored.map((product) => (
              <ExpiryLine
                key={product.id}
                product={product}
                action={
                  <Button size="sm" variant="outline" onClick={() => onRestore(product)}>
                    আবার রাখুন
                  </Button>
                }
              />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function CustomersView({
  filter,
  onFilter,
  query,
}: {
  filter: "all" | "new"
  onFilter: (filter: "all" | "new") => void
  query: string
}) {
  const rows = customers.filter((person) => {
    if (filter === "new" && !isNewCustomer(person)) return false
    if (!query.trim()) return true
    return includes([person.name, person.area, person.phone].join(" "), query)
  })
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>কাস্টমার</CardTitle>
        <CardDescription>{bn(rows.length)} জন</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <FilterChips
          value={filter}
          onChange={onFilter}
          options={[
            { id: "all", label: "সব" },
            { id: "new", label: "নতুন" },
          ]}
        />
        <Table className="min-w-[680px]">
          <TableHeader>
            <TableRow>
              <TableHead>নাম</TableHead>
              <TableHead>ফোন</TableHead>
              <TableHead>এলাকা</TableHead>
              <TableHead>খরচ</TableHead>
              <TableHead>শেষ অর্ডার</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((person) => {
              const latest = lastOrder(person.id)
              return (
                <TableRow key={person.id}>
                  <TableCell>
                    <div className="font-medium">{person.name}</div>
                    {isNewCustomer(person) && (
                      <div className="text-xs text-primary">নতুন</div>
                    )}
                  </TableCell>
                  <TableCell>{person.phone}</TableCell>
                  <TableCell>{person.area}</TableCell>
                  <TableCell>{money(customerSpend(person.id))}</TableCell>
                  <TableCell>{latest ? latest.id : "নেই"}</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

function SettingsView({
  days,
  alertExpiry,
  onDays,
  onAlert,
}: {
  days: number
  alertExpiry: boolean
  onDays: (days: number) => void
  onAlert: (value: boolean) => void
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>মেয়াদের সতর্কতা</CardTitle>
          <CardDescription>কত দিন আগে থেকে কাউন্টারে দেখাবে</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <FilterChips
            value={String(days)}
            onChange={(value) => onDays(Number(value))}
            options={[
              { id: "30", label: "৩০ দিন" },
              { id: "60", label: "৬০ দিন" },
              { id: "90", label: "৯০ দিন" },
            ]}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={alertExpiry}
              onChange={(event) => onAlert(event.target.checked)}
              className="size-4 accent-primary"
            />
            ঘণ্টার সতর্কতায় মেয়াদ রাখুন
          </label>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>দোকান</CardTitle>
          <CardDescription>শেফা ফার্মেসি, ধানমন্ডি শাখা</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-sm text-muted-foreground">
          <p>নাহিদ, মালিক</p>
          <p>বাড়ি ৪৮, রোড ৮, ধানমন্ডি, ঢাকা</p>
          <p>০১৭১৩-২২০৮৪৫</p>
        </CardContent>
      </Card>
    </div>
  )
}
