import { type WindsealBranch, shortBranchLabel } from '@/lib/windseal-api'

export type BranchSlug = string

export type SaleRecordType = 'Sale' | 'Quotation' | 'Invoice' | 'Payment'
export type SaleStatus = 'Paid' | 'Partially Paid' | 'Pending' | 'Overdue'

export interface SaleRecord {
  id: string
  branch: BranchSlug
  customer: string
  amount: number
  outstanding: number
  overdue: number
  status: SaleStatus
  type: SaleRecordType
  date: string
  balanceDate: string
  ageBucket: '0-30 Days' | '31-60 Days' | '61-90 Days' | '>90 Days'
}

export type CustomerStatus = 'Customer' | 'Prospect' | 'Qualified' | 'Inactive'

export interface CustomerRecord {
  id: string
  branch: BranchSlug
  name: string
  company: string
  email: string
  phone: string
  owner: string
  status: CustomerStatus
  totalOrders: number
  totalSales: number
  outstanding: number
  overdue: number
  lastInvoiceDate: string
}

export type DatePreset =
  | 'today'
  | 'last_7'
  | 'last_30'
  | 'this_month'
  | 'last_month'
  | 'this_quarter'
  | 'this_year'
  | 'custom'

export interface DateRange {
  from: string
  to: string
}

export interface DatePresetOption {
  value: DatePreset
  label: string
}

export const DATE_PRESET_OPTIONS: DatePresetOption[] = [
  { value: 'today', label: 'Today' },
  { value: 'last_7', label: 'Last 7 Days' },
  { value: 'last_30', label: 'Last 30 Days' },
  { value: 'this_month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' },
  { value: 'this_quarter', label: 'This Quarter' },
  { value: 'this_year', label: 'This Year' },
  { value: 'custom', label: 'Custom Range' }
]

export type AgeingBucket = '0-30 Days' | '31-60 Days' | '61-90 Days' | '90+ Days'

export const AGEING_BUCKET_ORDER: AgeingBucket[] = ['0-30 Days', '31-60 Days', '61-90 Days', '90+ Days']

export type CustomerPaymentStatus = 'Paid' | 'Partially Paid' | 'Outstanding' | 'Overdue'

export type OutstandingFilter = 'all' | 'has_outstanding' | 'overdue_only' | 'over_1l' | 'settled'

const BRANCH_PALETTE = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)'
]

export function getBranchColor(index: number): string {
  return BRANCH_PALETTE[index % BRANCH_PALETTE.length]
}

export function resolveBranchDisplay(
  slug: string,
  branches: WindsealBranch[]
): { slug: string; label: string; city: string } {
  const match = branches.find(b => b.slug === slug || b.name === slug || b.warehouse_name === slug)

  if (match) {
    return {
      slug: match.slug,
      label: match.warehouse_name || shortBranchLabel(match.name),
      city: match.city || match.warehouse_name
    }
  }

  return {
    slug,
    label: slug === 'unassigned' ? 'Unassigned' : shortBranchLabel(slug),
    city: slug === 'unassigned' ? 'General' : shortBranchLabel(slug)
  }
}

export const AGEING_COLORS: Record<AgeingBucket, string> = {
  '0-30 Days': 'var(--chart-2)',
  '31-60 Days': 'var(--chart-1)',
  '61-90 Days': 'var(--chart-4)',
  '90+ Days': 'var(--destructive)'
}

export const AGEING_DESCRIPTIONS: Record<AgeingBucket, string> = {
  '0-30 Days': 'Current or recently due balances',
  '31-60 Days': 'Moderate follow-up required',
  '61-90 Days': 'Elevated risk — escalate collection',
  '90+ Days': 'Critical overdue — immediate action'
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Parse an ISO YYYY-MM-DD string without timezone shifting. */
export function parseIsoDate(iso: string): { y: number; m: number; d: number } | null {
  if (!ISO_DATE_RE.test(iso)) return null

  const [y, m, d] = iso.split('-').map(Number)

  if (m < 1 || m > 12 || d < 1 || d > 31) return null

  const check = new Date(Date.UTC(y, m - 1, d))

  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    return null
  }

  return { y, m, d }
}

export function isValidIsoDate(iso: string): boolean {
  return parseIsoDate(iso) !== null
}

export function isoFromParts(y: number, m: number, d: number): string {
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

/** Add whole calendar days using UTC noon so IST/DST offsets never shift the date. */
export function addDaysIso(iso: string, days: number): string {
  const parts = parseIsoDate(iso)

  if (!parts) return iso

  const dt = new Date(Date.UTC(parts.y, parts.m - 1, parts.d, 12, 0, 0))

  dt.setUTCDate(dt.getUTCDate() + days)

  return isoFromParts(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate())
}

/** Signed calendar day difference (toIso - fromIso). */
export function diffDaysIso(fromIso: string, toIso: string): number {
  const a = parseIsoDate(fromIso)
  const b = parseIsoDate(toIso)

  if (!a || !b) return 0

  const utcA = Date.UTC(a.y, a.m - 1, a.d, 12, 0, 0)
  const utcB = Date.UTC(b.y, b.m - 1, b.d, 12, 0, 0)

  return Math.round((utcB - utcA) / 86_400_000)
}

export function formatDisplayDate(iso: string): string {
  const parts = parseIsoDate(iso)

  if (!parts) return iso

  return `${String(parts.d).padStart(2, '0')} ${MONTH_NAMES[parts.m - 1]} ${parts.y}`
}

export function formatShortDate(iso: string): string {
  const parts = parseIsoDate(iso)

  if (!parts) return iso

  return `${parts.d} ${MONTH_NAMES[parts.m - 1]}`
}

export function formatRangeLabel(from: string, to: string): string {
  if (!from || !to) return 'Select date range'
  if (from === to) return formatDisplayDate(from)

  return `${formatDisplayDate(from)} – ${formatDisplayDate(to)}`
}

export function getTodayLocalIso(): string {
  const now = new Date()

  return isoFromParts(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

export function getReferenceDate(records: SaleRecord[]): string {
  let latest = ''

  for (const r of records) {
    if (isValidIsoDate(r.date) && r.date > latest) latest = r.date
  }

  return latest || getTodayLocalIso()
}

export function getPresetRange(preset: Exclude<DatePreset, 'custom'>, asOfIso: string): DateRange {
  const parts = parseIsoDate(asOfIso)

  if (!parts) return { from: asOfIso, to: asOfIso }

  const { y, m } = parts

  switch (preset) {
    case 'today':
      return { from: asOfIso, to: asOfIso }
    case 'last_7':
      return { from: addDaysIso(asOfIso, -6), to: asOfIso }
    case 'last_30':
      return { from: addDaysIso(asOfIso, -29), to: asOfIso }
    case 'this_month':
      return { from: isoFromParts(y, m, 1), to: asOfIso }

    case 'last_month': {
      const prevYear = m === 1 ? y - 1 : y
      const prevMonth = m === 1 ? 12 : m - 1
      const lastDay = new Date(Date.UTC(prevYear, prevMonth, 0)).getUTCDate()

      return { from: isoFromParts(prevYear, prevMonth, 1), to: isoFromParts(prevYear, prevMonth, lastDay) }
    }

    case 'this_quarter': {
      const quarterStartMonth = Math.floor((m - 1) / 3) * 3 + 1

      return { from: isoFromParts(y, quarterStartMonth, 1), to: asOfIso }
    }

    case 'this_year':
      return { from: isoFromParts(y, 1, 1), to: asOfIso }
  }
}

export function validateDateRange(from: string, to: string, maxIso: string): { valid: boolean; error?: string } {
  if (!from || !to) return { valid: false, error: 'Please select both From Date and To Date.' }
  if (!isValidIsoDate(from) || !isValidIsoDate(to)) return { valid: false, error: 'Please enter valid calendar dates.' }

  if (from > maxIso || to > maxIso) {
    return { valid: false, error: `Dates cannot be later than ${formatDisplayDate(maxIso)}.` }
  }

  if (from > to) return { valid: false, error: 'From Date cannot be after To Date.' }

  return { valid: true }
}

/** Format INR compactly for chart axes and secondary KPI summaries (Crores / Lakhs / Thousands). */
export function formatINRCompact(amount: number): string {
  const abs = Math.abs(amount)
  const sign = amount < 0 ? '-' : ''

  if (abs >= 10_000_000) return `${sign}₹${(abs / 10_000_000).toFixed(2)}Cr`
  if (abs >= 100_000) return `${sign}₹${(abs / 100_000).toFixed(2)}L`
  if (abs >= 1_000) return `${sign}₹${(abs / 1_000).toFixed(1)}K`

  return `${sign}₹${Math.round(abs).toLocaleString('en-IN')}`
}

export function formatINRAxis(amount: number): string {
  const abs = Math.abs(amount)
  const sign = amount < 0 ? '-' : ''

  if (abs >= 10_000_000) return `${sign}₹${(abs / 10_000_000).toFixed(1)}Cr`
  if (abs >= 100_000) return `${sign}₹${(abs / 100_000).toFixed(1)}L`
  if (abs >= 1_000) return `${sign}₹${(abs / 1_000).toFixed(0)}K`

  return `${sign}₹${Math.round(abs)}`
}

export function formatPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '0%'

  return `${value.toFixed(decimals)}%`
}

/**
 * Qualifying financial sales:
 * - Excludes non-binding Quotations
 * - Deduplicates defensively by invoice/record ID
 */
export function getQualifyingSales(records: SaleRecord[]): SaleRecord[] {
  const seen = new Set<string>()
  const result: SaleRecord[] = []

  for (const r of records) {
    if (r.type === 'Quotation') continue
    if (seen.has(r.id)) continue
    seen.add(r.id)
    result.push(r)
  }

  return result
}

export function filterSalesByPeriod(records: SaleRecord[], range: DateRange): SaleRecord[] {
  return records.filter(r => r.date >= range.from && r.date <= range.to)
}

export function filterSalesByBranch(records: SaleRecord[], branch: 'all' | BranchSlug): SaleRecord[] {
  if (branch === 'all') return records

  return records.filter(r => r.branch === branch)
}

export interface DashboardMetrics {
  totalSales: number
  totalPaid: number
  totalOutstanding: number
  totalOverdue: number
  uniqueCustomers: number
  orders: number
  avgOrderValue: number
  collectionRate: number
  outstandingShare: number
  overdueShareOfOutstanding: number
}

export function computeDashboardMetrics(records: SaleRecord[]): DashboardMetrics {
  const totalSales = records.reduce((acc, s) => acc + s.amount, 0)
  const totalOutstanding = records.reduce((acc, s) => acc + s.outstanding, 0)
  const totalPaid = Math.max(0, totalSales - totalOutstanding)
  const totalOverdue = records.reduce((acc, s) => acc + s.overdue, 0)
  const uniqueCustomers = new Set(records.map(s => s.customer)).size
  const orders = records.length

  return {
    totalSales,
    totalPaid,
    totalOutstanding,
    totalOverdue,
    uniqueCustomers,
    orders,
    avgOrderValue: orders > 0 ? totalSales / orders : 0,
    collectionRate: totalSales > 0 ? (totalPaid * 100) / totalSales : 0,
    outstandingShare: totalSales > 0 ? (totalOutstanding * 100) / totalSales : 0,
    overdueShareOfOutstanding: totalOutstanding > 0 ? (totalOverdue * 100) / totalOutstanding : 0
  }
}

export interface TrendPoint {
  isoDate: string
  date: string
  fullDate: string
  amount: number
  orders: number
}

export function computeTrendSeries(records: SaleRecord[]): TrendPoint[] {
  const byDate = new Map<string, { amount: number; orders: number }>()

  for (const item of records) {
    const prev = byDate.get(item.date)

    if (!prev) {
      byDate.set(item.date, { amount: item.amount, orders: 1 })
    } else {
      prev.amount += item.amount
      prev.orders += 1
    }
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([isoDate, data]) => ({
      isoDate,
      date: formatShortDate(isoDate),
      fullDate: formatDisplayDate(isoDate),
      amount: data.amount,
      orders: data.orders
    }))
}

export interface BranchBreakdownItem {
  slug: BranchSlug
  label: string
  city: string
  sales: number
  orders: number
  outstanding: number
  overdue: number
  percentage: number
  fill: string
}

export function computeBranchBreakdown(
  records: SaleRecord[],
  branches: WindsealBranch[]
): BranchBreakdownItem[] {
  const totalSales = records.reduce((acc, s) => acc + s.amount, 0)

  return branches
    .map((b, idx) => {
      const branchSales = records.filter(s => s.branch === b.slug)
      const sales = branchSales.reduce((acc, s) => acc + s.amount, 0)
      const outstanding = branchSales.reduce((acc, s) => acc + s.outstanding, 0)
      const overdue = branchSales.reduce((acc, s) => acc + s.overdue, 0)

      return {
        slug: b.slug,
        label: b.warehouse_name || shortBranchLabel(b.name),
        city: b.city || b.warehouse_name,
        sales,
        orders: branchSales.length,
        outstanding,
        overdue,
        percentage: totalSales > 0 ? (sales * 100) / totalSales : 0,
        fill: getBranchColor(idx)
      }
    })
    .sort((a, b) => b.sales - a.sales)
}

/**
 * Ageing calculated from invoice due/balance date (balanceDate), not creation date.
 */
export function getAgeingBucket(dueDateIso: string, asOfIso: string): AgeingBucket {
  const days = Math.max(0, diffDaysIso(dueDateIso, asOfIso))

  if (days <= 30) return '0-30 Days'
  if (days <= 60) return '31-60 Days'
  if (days <= 90) return '61-90 Days'

  return '90+ Days'
}

export interface AgeingInvoiceItem {
  id: string
  customer: string
  branch: BranchSlug
  branchCity: string
  invoiceDate: string
  dueDate: string
  daysAged: number
  amount: number
  outstanding: number
  overdue: number
  status: SaleRecord['status']
}

export interface AgeingBucketSummary {
  bucket: AgeingBucket
  amount: number
  percentage: number
  customerCount: number
  invoiceCount: number
  customers: string[]
  invoices: AgeingInvoiceItem[]
  fill: string
  description: string
  isCritical: boolean
}

export function computeAgeingBreakdown(
  records: SaleRecord[],
  asOfIso: string,
  branches: WindsealBranch[]
): AgeingBucketSummary[] {
  // Only count invoices with positive unpaid balances — never count fully paid invoices.
  const openRecords = records.filter(s => s.outstanding > 0)
  const totalOpen = openRecords.reduce((acc, s) => acc + s.outstanding, 0)

  const buckets = new Map<AgeingBucket, AgeingInvoiceItem[]>()

  for (const bucket of AGEING_BUCKET_ORDER) {
    buckets.set(bucket, [])
  }

  for (const r of openRecords) {
    const dueDate = isValidIsoDate(r.balanceDate) ? r.balanceDate : r.date
    const bucket = getAgeingBucket(dueDate, asOfIso)
    const daysAged = Math.max(0, diffDaysIso(dueDate, asOfIso))
    const resolvedBranch = resolveBranchDisplay(r.branch, branches)

    buckets.get(bucket)!.push({
      id: r.id,
      customer: r.customer,
      branch: r.branch,
      branchCity: resolvedBranch.city,
      invoiceDate: r.date,
      dueDate,
      daysAged,
      amount: r.amount,
      outstanding: r.outstanding,
      overdue: r.overdue,
      status: r.status
    })
  }

  return AGEING_BUCKET_ORDER.map(bucket => {
    const invoices = (buckets.get(bucket) ?? []).sort((a, b) => b.daysAged - a.daysAged || b.outstanding - a.outstanding)
    const amount = invoices.reduce((acc, item) => acc + item.outstanding, 0)
    const customers = Array.from(new Set(invoices.map(item => item.customer)))

    return {
      bucket,
      amount,
      percentage: totalOpen > 0 ? (amount * 100) / totalOpen : 0,
      customerCount: customers.length,
      invoiceCount: invoices.length,
      customers,
      invoices,
      fill: AGEING_COLORS[bucket],
      description: AGEING_DESCRIPTIONS[bucket],
      isCritical: bucket === '90+ Days'
    }
  })
}

export function getPaymentStatus(row: {
  sales: number
  outstanding: number
  overdue: number
}): CustomerPaymentStatus {
  if (row.overdue > 0) return 'Overdue'
  if (row.outstanding <= 0) return 'Paid'

  const paid = Math.max(0, row.sales - row.outstanding)

  if (paid === 0) return 'Outstanding'

  return 'Partially Paid'
}

export interface CustomerSummaryRow {
  customer: string
  branch: BranchSlug
  branchLabel: string
  branchCity: string
  orders: number
  sales: number
  totalPaid: number
  outstanding: number
  overdue: number
  paymentStatus: CustomerPaymentStatus
  lastDate: string
  invoices: SaleRecord[]
  crmRecord?: CustomerRecord
  maxAgeDays: number
  ageingBuckets: AgeingBucket[]
}

export function buildCustomerSummaries(
  records: SaleRecord[],
  customersSeed: CustomerRecord[],
  asOfIso: string,
  branches: WindsealBranch[]
): CustomerSummaryRow[] {
  const crmByCompany = new Map<string, CustomerRecord>()

  for (const c of customersSeed) {
    crmByCompany.set(c.company.toLowerCase(), c)
    crmByCompany.set(c.name.toLowerCase(), c)
  }

  const grouped = new Map<
    string,
    {
      customer: string
      branch: BranchSlug
      orders: number
      sales: number
      outstanding: number
      overdue: number
      lastDate: string
      invoices: SaleRecord[]
    }
  >()

  for (const item of records) {
    const prev = grouped.get(item.customer)

    if (!prev) {
      grouped.set(item.customer, {
        customer: item.customer,
        branch: item.branch,
        orders: 1,
        sales: item.amount,
        outstanding: item.outstanding,
        overdue: item.overdue,
        lastDate: item.date,
        invoices: [item]
      })
    } else {
      prev.orders += 1
      prev.sales += item.amount
      prev.outstanding += item.outstanding
      prev.overdue += item.overdue
      prev.invoices.push(item)
      if (item.date > prev.lastDate) prev.lastDate = item.date
    }
  }

  return Array.from(grouped.values()).map(g => {
    const totalPaid = Math.max(0, g.sales - g.outstanding)
    const openInvoices = g.invoices.filter(inv => inv.outstanding > 0)

    const ageingBuckets = Array.from(
      new Set(
        openInvoices.map(inv => getAgeingBucket(isValidIsoDate(inv.balanceDate) ? inv.balanceDate : inv.date, asOfIso))
      )
    )

    const maxAgeDays = openInvoices.reduce((max, inv) => {
      const due = isValidIsoDate(inv.balanceDate) ? inv.balanceDate : inv.date

      return Math.max(max, Math.max(0, diffDaysIso(due, asOfIso)))
    }, 0)

    const resolvedBranch = resolveBranchDisplay(g.branch, branches)

    return {
      customer: g.customer,
      branch: g.branch,
      branchLabel: resolvedBranch.label,
      branchCity: resolvedBranch.city,
      orders: g.orders,
      sales: g.sales,
      totalPaid,
      outstanding: g.outstanding,
      overdue: g.overdue,
      paymentStatus: getPaymentStatus({ sales: g.sales, outstanding: g.outstanding, overdue: g.overdue }),
      lastDate: g.lastDate,
      invoices: [...g.invoices].sort((a, b) => b.date.localeCompare(a.date)),
      crmRecord: crmByCompany.get(g.customer.toLowerCase()),
      maxAgeDays,
      ageingBuckets
    }
  })
}

export function computeCustomerTotals(rows: CustomerSummaryRow[]) {
  return rows.reduce(
    (acc, r) => ({
      orders: acc.orders + r.orders,
      sales: acc.sales + r.sales,
      totalPaid: acc.totalPaid + r.totalPaid,
      outstanding: acc.outstanding + r.outstanding,
      overdue: acc.overdue + r.overdue
    }),
    { orders: 0, sales: 0, totalPaid: 0, outstanding: 0, overdue: 0 }
  )
}
