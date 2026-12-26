export interface WindsealSession {
  user: string
  full_name: string
  email: string
  roles: string[]
  is_admin: boolean
  sync_phase: string
  ownership_rules: Record<string, 'Tally' | 'ERPNext'>
}

export interface WindsealBranch {
  name: string
  slug: string
  warehouse_name: string
  city: string
  state: string
  pincode: string
  role: string
  manager: string
  phone: string
  address: string
}

export interface PaginationMeta {
  page: number
  page_size: number
  total: number
  total_pages: number
  has_next: boolean
}

export interface PaginatedEnvelope<T> {
  data: T[]
  meta: PaginationMeta
}

export interface AgeingBucket {
  bucket: '0-30 Days' | '31-60 Days' | '61-90 Days' | '>90 Days'
  amount: number
  count: number
}

export interface SalesTrendPoint {
  date: string
  amount: number
  count: number
}

export interface BranchSummaryRow {
  warehouse: string
  slug: string
  warehouse_name: string
  city: string
  manager: string
  orders: number
  revenue: number
  outstanding: number
  stock_value: number
  employees: number
  customers: number
}

export interface BusinessOverview {
  branch: string | null
  revenue_total: number
  receivables_outstanding: number
  payables_outstanding: number
  overdue_amount: number
  open_sales_orders: number
  open_leads: number
  active_skus: number
  low_stock_bins: number
  ageing_buckets: AgeingBucket[]
  sales_trend: SalesTrendPoint[]
  branch_summary: BranchSummaryRow[]
  category_stock_value: Array<{ category: string; value: number }>
}

export interface SalesInvoiceRow {
  name: string
  customer: string
  posting_date: string
  due_date?: string
  status: string
  grand_total: number
  outstanding_amount: number
  ws_dispatch_branch?: string
  sync_state?: string
  modified?: string
}

export interface QuotationRow {
  name: string
  party_name: string
  transaction_date: string
  status: string
  grand_total: number
  ws_dispatch_branch?: string
  sync_state?: string
}

export interface SalesOrderRow {
  name: string
  customer: string
  transaction_date: string
  status: string
  grand_total: number
  per_delivered?: number
  per_billed?: number
  ws_dispatch_branch?: string
  sync_state?: string
}

export interface PaymentEntryRow {
  name: string
  payment_type: string
  party_type: string
  party: string
  posting_date: string
  paid_amount: number
  mode_of_payment?: string
  reference_no?: string
  ws_dispatch_branch?: string
  status: string
  sync_state?: string
}

export interface CustomerRow {
  name: string
  customer_name: string
  customer_group: string
  territory: string
  gstin?: string
  email_id?: string
  mobile_no?: string
  ws_preferred_branch?: string
  ws_credit_tier?: string
  disabled?: number
  sync_state?: string
  modified?: string
}

export interface LeadRow {
  name: string
  lead_name: string
  company_name?: string
  email_id?: string
  mobile_no?: string
  status: string
  utm_source?: string
  source?: string
  modified?: string
}

export interface CatalogItemRow {
  name: string
  item_code: string
  item_name: string
  item_group: string
  brand?: string
  stock_uom: string
  gst_hsn_code?: string
  standard_rate: number
  ws_system_type?: string
  ws_material?: string
  ws_finish?: string
}

export interface BinStockRow {
  item_code: string
  warehouse: string
  actual_qty: number
  reserved_qty: number
  projected_qty: number
  valuation_rate: number
}

export interface StaffRow {
  name: string
  full_name: string
  email: string
  phone?: string
  branch: string
  department: 'Sales' | 'Inventory' | 'Operations' | 'Accounts' | 'Support'
  role_title: string
  status: 'Active' | 'On Leave' | 'Inactive'
  joined_date?: string
}

export interface WindsealSettings {
  organization: {
    name: string
    currency: 'INR' | 'USD'
    timezone: 'Asia/Kolkata' | 'UTC'
  }
  notifications: {
    email_alerts_enabled: boolean
    low_stock_alerts_enabled: boolean
    overdue_alerts_enabled: boolean
    weekly_digest_enabled: boolean
    low_stock_threshold: number
    alert_recipient_emails: string
  }
  sync: {
    sync_enabled: boolean
    sync_phase: string
    tally_company_name: string
    tally_agent_status: string
  }
  ownership_rules: Record<string, 'Tally' | 'ERPNext'>
  branches: WindsealBranch[]
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  const payload = (await res.json().catch(() => ({}))) as { data?: T; error?: string }

  if (!res.ok) {
    throw new ApiError(payload.error || `Request failed (${res.status})`, res.status)
  }

  return payload.data as T
}

export async function erpGet<T>(
  method: string,
  query?: Record<string, string | number | boolean | undefined | null>
): Promise<T> {
  const params = new URLSearchParams()

  Object.entries(query ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      params.set(k, String(v))
    }
  })
  const qs = params.toString()
  const res = await fetch(`/api/erp/${method}${qs ? `?${qs}` : ''}`, { cache: 'no-store' })

  return handleResponse<T>(res)
}

export async function erpPost<T>(method: string, body: Record<string, unknown> = {}, idempotencyKey?: string): Promise<T> {
  const res = await fetch(`/api/erp/${method}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey ?? crypto.randomUUID()
    },
    body: JSON.stringify(body)
  })

  return handleResponse<T>(res)
}

export const windsealApi = {
  login: async (usr: string, pwd: string): Promise<WindsealSession> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usr, pwd })
    })

    return handleResponse<WindsealSession>(res)
  },
  logout: async (): Promise<void> => {
    await fetch('/api/auth/logout', { method: 'POST' })
  },
  me: async (): Promise<WindsealSession> => {
    const res = await fetch('/api/auth/me', { cache: 'no-store' })

    return handleResponse<WindsealSession>(res)
  },
  listBranches: () => erpGet<{ branches: WindsealBranch[] }>('catalog.list_branches'),
  getBusinessOverview: (branch?: string | null, days = 30) =>
    erpGet<BusinessOverview>('catalog.business_overview', { branch: branch || undefined, days }),
  listCatalog: (query?: { page?: number; page_size?: number; search?: string; item_group?: string; brand?: string }) =>
    erpGet<PaginatedEnvelope<CatalogItemRow>>('catalog.list_catalog', query),
  branchStock: (query?: { page?: number; page_size?: number; warehouse?: string; low_stock_only?: number }) =>
    erpGet<PaginatedEnvelope<BinStockRow>>('catalog.branch_stock', query),
  listSalesInvoices: (query?: { page?: number; page_size?: number; status?: string; branch?: string; search?: string }) =>
    erpGet<PaginatedEnvelope<SalesInvoiceRow>>('transactions.list_sales_invoices', query),
  createSalesInvoice: (body: { customer: string; items: Array<{ item_code: string; qty: number; rate: number }>; ws_dispatch_branch?: string; due_date?: string }) =>
    erpPost<{ name: string; status: string; grand_total: number }>('transactions.create_sales_invoice', body),
  listQuotations: (query?: { page?: number; page_size?: number; status?: string; branch?: string; search?: string }) =>
    erpGet<PaginatedEnvelope<QuotationRow>>('transactions.list_quotations', query),
  createQuotation: (body: { party_name: string; items: Array<{ item_code: string; qty: number; rate: number }>; ws_dispatch_branch?: string }) =>
    erpPost<{ name: string; status: string; grand_total: number }>('transactions.create_quotation', body),
  listSalesOrders: (query?: { page?: number; page_size?: number; status?: string; branch?: string; search?: string }) =>
    erpGet<PaginatedEnvelope<SalesOrderRow>>('transactions.list_sales_orders', query),
  createSalesOrder: (body: { customer: string; delivery_date: string; items: Array<{ item_code: string; qty: number; rate: number }>; ws_dispatch_branch?: string }) =>
    erpPost<{ name: string; status: string; grand_total: number }>('transactions.create_sales_order', body),
  listPaymentEntries: (query?: { page?: number; page_size?: number; status?: string; branch?: string; search?: string }) =>
    erpGet<PaginatedEnvelope<PaymentEntryRow>>('transactions.list_payment_entries', query),
  createPaymentEntry: (body: { payment_type: string; party_type: string; party: string; paid_amount: number; mode_of_payment?: string; reference_no?: string; ws_dispatch_branch?: string }) =>
    erpPost<{ name: string; status: string; paid_amount: number }>('transactions.create_payment_entry', body),
  listCustomers: (query?: { page?: number; page_size?: number; search?: string; branch?: string }) =>
    erpGet<PaginatedEnvelope<CustomerRow>>('masters.list_customers', query),
  upsertCustomer: (body: { customer_name: string; customer_group?: string; territory?: string; email_id?: string; mobile_no?: string; ws_preferred_branch?: string }) =>
    erpPost<{ name: string; action: string }>('masters.upsert_customer', body),
  upsertItem: (body: { item_code: string; item_name: string; item_group?: string; standard_rate?: number }) =>
    erpPost<{ name: string; action: string }>('masters.upsert_item', body),
  listLeads: (query?: { page?: number; page_size?: number; status?: string; search?: string }) =>
    erpGet<PaginatedEnvelope<LeadRow>>('crm.list_leads', query),
  createLead: (body: { lead_name: string; company_name?: string; email_id?: string; mobile_no?: string; source?: string }) =>
    erpPost<{ name: string; status: string }>('crm.create_lead', body),
  listStaff: (query?: { page?: number; page_size?: number; branch?: string; department?: string; status?: string; search?: string }) =>
    erpGet<PaginatedEnvelope<StaffRow>>('staff.list_staff', query),
  upsertStaff: (body: { full_name: string; email: string; branch: string; department: string; role_title: string; phone?: string; status?: string }) =>
    erpPost<{ name: string; action: string }>('staff.upsert_staff', body),
  getSettings: () => erpGet<WindsealSettings>('settings.get_settings'),
  updateSettings: (body: Record<string, unknown>) => erpPost<WindsealSettings>('settings.update_settings', body),
  triggerAutomation: (kind: 'low_stock' | 'overdue' | 'weekly_digest') =>
    erpPost<{ kind: string; dispatched: boolean }>('settings.trigger_automation', { kind })
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number.isFinite(amount) ? amount : 0)
}

export function formatLakhs(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0'

  if (Math.abs(amount) >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`
  }

  return formatINR(amount)
}

export function formatDate(iso?: string): string {
  if (!iso) return '—'
  const parsed = new Date(iso)

  if (Number.isNaN(parsed.getTime())) return iso

  return parsed.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function shortBranchLabel(warehouse?: string): string {
  if (!warehouse) return 'Unassigned'

  return warehouse.replace(/\s*-\s*[A-Z0-9]+$/, '')
}
