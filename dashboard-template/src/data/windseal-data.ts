export type BranchSlug = 'branch-1' | 'branch-2' | 'branch-3' | 'branch-4'

export interface BranchInfo {
  slug: BranchSlug
  label: string
  city: string
  manager: string
  phone: string
  address: string
}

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

export type InventoryStatus = 'In Stock' | 'Low Stock' | 'Out of Stock'

export interface InventoryItem {
  id: string
  sku: string
  branch: BranchSlug
  name: string
  category: 'UPVC Hardware' | 'Fasteners' | 'Seals & Gaskets' | 'Tools' | 'Accessories'
  unitPrice: number
  stock: number
  reorderLevel: number
  status: InventoryStatus
  updatedAt: string
}

export type EmployeeStatus = 'Active' | 'On Leave' | 'Inactive'

export interface EmployeeRecord {
  id: string
  branch: BranchSlug
  name: string
  initials: string
  email: string
  phone: string
  department: 'Sales' | 'Inventory' | 'Operations' | 'Accounts' | 'Support'
  role: string
  joinedDate: string
  status: EmployeeStatus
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

export type PaymentStatus = 'Paid' | 'Partially Paid' | 'Pending' | 'Failed'
export type PaymentMethod = 'UPI' | 'Bank Transfer' | 'Card' | 'Cheque' | 'Cash'

export interface PaymentRecord {
  id: string
  reference: string
  branch: BranchSlug
  customer: string
  email: string
  amount: number
  method: PaymentMethod
  status: PaymentStatus
  date: string
}

export const BRANCHES: BranchInfo[] = [
  {
    slug: 'branch-1',
    label: 'Branch 1',
    city: 'Hyderabad',
    manager: 'Charan',
    phone: '+91 98765 43210',
    address: 'Plot 14, Balanagar Industrial Estate, Hyderabad'
  },
  {
    slug: 'branch-2',
    label: 'Branch 2',
    city: 'Bengaluru',
    manager: 'Rohan',
    phone: '+91 91234 56789',
    address: '82 Peenya Industrial Area, Bengaluru'
  },
  {
    slug: 'branch-3',
    label: 'Branch 3',
    city: 'Kolkata',
    manager: 'Meera',
    phone: '+91 99887 66544',
    address: '27 Salt Lake Sector V, Kolkata'
  },
  {
    slug: 'branch-4',
    label: 'Branch 4',
    city: 'Others',
    manager: 'Ananya',
    phone: '+91 90011 22334',
    address: 'Regional Distribution Hub, Pune & Chennai'
  }
]

export const BRANCH_MAP: Record<BranchSlug, BranchInfo> = {
  'branch-1': BRANCHES[0],
  'branch-2': BRANCHES[1],
  'branch-3': BRANCHES[2],
  'branch-4': BRANCHES[3]
}

export const formatINR = (amount: number) => {
  const rounded = Math.round(amount)
  const sign = rounded < 0 ? '-' : ''

  return `${sign}₹${Math.abs(rounded).toLocaleString('en-IN')}`
}

export const formatLakhs = (amount: number) => `₹${(amount / 100000).toFixed(2)}L`

export const formatDate = (isoDate: string) => {
  const parts = isoDate.split('-')

  if (parts.length !== 3) return isoDate

  return `${parts[2]}-${parts[1]}-${parts[0]}`
}

export const SALES_SEED: SaleRecord[] = [
  { id: 'SL-1001', branch: 'branch-1', customer: 'ABC Fabrications', amount: 548320, outstanding: 0, overdue: 0, status: 'Paid', type: 'Sale', date: '2026-10-24', balanceDate: '2026-10-24', ageBucket: '0-30 Days' },
  { id: 'SL-1002', branch: 'branch-1', customer: 'Prime UPVC Solutions', amount: 248900, outstanding: 118750, overdue: 45000, status: 'Partially Paid', type: 'Sale', date: '2026-10-20', balanceDate: '2026-08-16', ageBucket: '61-90 Days' },
  { id: 'SL-1003', branch: 'branch-1', customer: 'Allied Fabricators', amount: 185320, outstanding: 95480, overdue: 0, status: 'Partially Paid', type: 'Invoice', date: '2026-10-17', balanceDate: '2026-10-09', ageBucket: '0-30 Days' },
  { id: 'SL-1004', branch: 'branch-1', customer: 'Deccan Windows', amount: 132000, outstanding: 132000, overdue: 132000, status: 'Overdue', type: 'Invoice', date: '2026-10-12', balanceDate: '2026-07-04', ageBucket: '>90 Days' },
  { id: 'SL-1005', branch: 'branch-1', customer: 'ABC Fabrications', amount: 68500, outstanding: 0, overdue: 0, status: 'Paid', type: 'Quotation', date: '2026-10-21', balanceDate: '2026-10-21', ageBucket: '0-30 Days' },

  { id: 'SL-2001', branch: 'branch-2', customer: 'Sri Sai Traders', amount: 385600, outstanding: 145320, overdue: 45000, status: 'Partially Paid', type: 'Sale', date: '2026-10-23', balanceDate: '2026-10-13', ageBucket: '0-30 Days' },
  { id: 'SL-2002', branch: 'branch-2', customer: 'Om Sai Enterprises', amount: 224560, outstanding: 195420, overdue: 150000, status: 'Pending', type: 'Sale', date: '2026-10-19', balanceDate: '2026-07-16', ageBucket: '>90 Days' },
  { id: 'SL-2003', branch: 'branch-2', customer: 'Vertex Facades', amount: 312400, outstanding: 0, overdue: 0, status: 'Paid', type: 'Sale', date: '2026-10-22', balanceDate: '2026-10-22', ageBucket: '0-30 Days' },
  { id: 'SL-2004', branch: 'branch-2', customer: 'Sri Sai Traders', amount: 54000, outstanding: 54000, overdue: 0, status: 'Pending', type: 'Quotation', date: '2026-10-21', balanceDate: '2026-10-21', ageBucket: '0-30 Days' },
  { id: 'SL-2005', branch: 'branch-2', customer: 'Metro Glass & UPVC', amount: 164800, outstanding: 0, overdue: 0, status: 'Paid', type: 'Payment', date: '2026-10-18', balanceDate: '2026-10-18', ageBucket: '0-30 Days' },

  { id: 'SL-3001', branch: 'branch-3', customer: 'Modern Builders', amount: 342180, outstanding: 228760, overdue: 150000, status: 'Pending', type: 'Sale', date: '2026-10-22', balanceDate: '2026-09-12', ageBucket: '31-60 Days' },
  { id: 'SL-3002', branch: 'branch-3', customer: 'Lakshmi Hardware', amount: 295430, outstanding: 0, overdue: 0, status: 'Paid', type: 'Sale', date: '2026-10-21', balanceDate: '2026-10-21', ageBucket: '0-30 Days' },
  { id: 'SL-3003', branch: 'branch-3', customer: 'Bengal Fenestration', amount: 215000, outstanding: 85000, overdue: 0, status: 'Partially Paid', type: 'Invoice', date: '2026-10-16', balanceDate: '2026-09-10', ageBucket: '31-60 Days' },
  { id: 'SL-3004', branch: 'branch-3', customer: 'Eastern Windows Co.', amount: 98500, outstanding: 0, overdue: 0, status: 'Paid', type: 'Payment', date: '2026-10-20', balanceDate: '2026-10-20', ageBucket: '0-30 Days' },

  { id: 'SL-4001', branch: 'branch-4', customer: 'SSI Builders', amount: 198420, outstanding: 0, overdue: 0, status: 'Paid', type: 'Sale', date: '2026-10-18', balanceDate: '2026-10-18', ageBucket: '0-30 Days' },
  { id: 'SL-4002', branch: 'branch-4', customer: 'Coastal Glazing', amount: 174200, outstanding: 64200, overdue: 32000, status: 'Partially Paid', type: 'Sale', date: '2026-10-19', balanceDate: '2026-08-22', ageBucket: '61-90 Days' },
  { id: 'SL-4003', branch: 'branch-4', customer: 'Apex Aluminum Works', amount: 126500, outstanding: 126500, overdue: 0, status: 'Pending', type: 'Quotation', date: '2026-10-21', balanceDate: '2026-10-21', ageBucket: '0-30 Days' },
  { id: 'SL-4004', branch: 'branch-4', customer: 'Southern Frame Tech', amount: 148900, outstanding: 0, overdue: 0, status: 'Paid', type: 'Invoice', date: '2026-10-15', balanceDate: '2026-10-15', ageBucket: '0-30 Days' }
]

const PRODUCT_CATALOG: Array<Omit<InventoryItem, 'id' | 'branch' | 'stock' | 'status' | 'updatedAt'>> = [
  { sku: 'WS-101', name: 'Casement Friction Stay (12")', category: 'UPVC Hardware', unitPrice: 320, reorderLevel: 40 },
  { sku: 'WS-102', name: 'Multi-Point Espag Lock (800mm)', category: 'UPVC Hardware', unitPrice: 485, reorderLevel: 35 },
  { sku: 'WS-103', name: 'Sliding Window Roller (Heavy Duty)', category: 'Accessories', unitPrice: 145, reorderLevel: 60 },
  { sku: 'WS-104', name: 'EPDM Weather Seal Gasket (Roll)', category: 'Seals & Gaskets', unitPrice: 1250, reorderLevel: 15 },
  { sku: 'WS-105', name: 'SS Self-Drilling Screws (Box 500)', category: 'Fasteners', unitPrice: 690, reorderLevel: 25 },
  { sku: 'WS-106', name: 'Silicone Neutral Sealant (300ml)', category: 'Seals & Gaskets', unitPrice: 280, reorderLevel: 50 },
  { sku: 'WS-107', name: '3D Adjustable Door Hinge', category: 'UPVC Hardware', unitPrice: 640, reorderLevel: 20 },
  { sku: 'WS-108', name: 'Pneumatic Glazing Bead Hammer', category: 'Tools', unitPrice: 1850, reorderLevel: 8 }
]

const STOCK_MATRIX: Record<BranchSlug, number[]> = {
  'branch-1': [180, 92, 240, 28, 14, 130, 56, 0],
  'branch-2': [140, 22, 190, 34, 65, 38, 42, 12],
  'branch-3': [64, 58, 45, 9, 48, 95, 0, 15],
  'branch-4': [96, 44, 110, 18, 30, 42, 25, 6]
}

export const INVENTORY_SEED: InventoryItem[] = BRANCHES.flatMap(b =>
  PRODUCT_CATALOG.map((p, idx) => {
    const stock = STOCK_MATRIX[b.slug][idx]

    const status: InventoryStatus =
      stock === 0 ? 'Out of Stock' : stock <= p.reorderLevel ? 'Low Stock' : 'In Stock'

    return {
      ...p,
      id: `${b.slug}-INV-${idx + 1}`,
      branch: b.slug,
      stock,
      status,
      updatedAt: `2026-10-${String(24 - (idx % 6)).padStart(2, '0')}`
    }
  })
)

const makeInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const EMP_RAW: Array<[BranchSlug, string, string, EmployeeRecord['department'], string, EmployeeStatus, string]> = [
  ['branch-1', 'Charan Reddy', 'charan@windseal.com', 'Sales', 'Branch Manager', 'Active', '2022-04-10'],
  ['branch-1', 'Kiran Kumar', 'kiran@windseal.com', 'Sales', 'Senior Sales Executive', 'Active', '2023-02-14'],
  ['branch-1', 'Swathi Rao', 'swathi@windseal.com', 'Inventory', 'Store Supervisor', 'Active', '2023-07-01'],
  ['branch-1', 'Deepak Nair', 'deepak@windseal.com', 'Accounts', 'Billing Specialist', 'On Leave', '2024-01-19'],

  ['branch-2', 'Rohan Deshmukh', 'rohan@windseal.com', 'Sales', 'Branch Manager', 'Active', '2021-11-05'],
  ['branch-2', 'Kavya Menon', 'kavya@windseal.com', 'Sales', 'Sales Executive', 'Active', '2023-09-12'],
  ['branch-2', 'Arvind Joshi', 'arvind@windseal.com', 'Inventory', 'Warehouse Lead', 'Active', '2022-08-22'],
  ['branch-2', 'Pooja Bhat', 'pooja@windseal.com', 'Support', 'Dispatch Coordinator', 'Inactive', '2024-03-04'],

  ['branch-3', 'Meera Chatterjee', 'meera@windseal.com', 'Sales', 'Branch Manager', 'Active', '2022-01-17'],
  ['branch-3', 'Sourav Sen', 'sourav@windseal.com', 'Sales', 'Field Executive', 'Active', '2023-06-08'],
  ['branch-3', 'Rituparna Das', 'rituparna@windseal.com', 'Accounts', 'Accounts Executive', 'On Leave', '2023-11-28'],
  ['branch-3', 'Bikash Roy', 'bikash@windseal.com', 'Operations', 'Logistics Lead', 'Active', '2022-05-16'],

  ['branch-4', 'Ananya Sharma', 'ananya@windseal.com', 'Sales', 'Regional Manager', 'Active', '2021-09-01'],
  ['branch-4', 'Nikhil Patil', 'nikhil@windseal.com', 'Sales', 'Sales Executive', 'Active', '2023-04-03'],
  ['branch-4', 'Divya Krishnan', 'divya@windseal.com', 'Inventory', 'Inventory Analyst', 'Active', '2024-02-11'],
  ['branch-4', 'Harish Iyer', 'harish@windseal.com', 'Support', 'Client Support', 'On Leave', '2023-10-15']
]

export const EMPLOYEES_SEED: EmployeeRecord[] = EMP_RAW.map((row, idx) => ({
  id: `EMP-${101 + idx}`,
  branch: row[0],
  name: row[1],
  initials: makeInitials(row[1]),
  email: row[2],
  phone: `+91 98${String(40000000 + idx * 123456).slice(0, 8)}`,
  department: row[3],
  role: row[4],
  status: row[5],
  joinedDate: row[6]
}))

export const CUSTOMERS_SEED: CustomerRecord[] = [
  { id: 'CUS-101', branch: 'branch-1', name: 'Ravi Kumar', company: 'ABC Fabrications', email: 'ravi@abcfab.com', phone: '9876543210', owner: 'Charan', status: 'Customer', totalOrders: 8, totalSales: 616820, outstanding: 0, overdue: 0, lastInvoiceDate: '2026-10-24' },
  { id: 'CUS-102', branch: 'branch-1', name: 'Suresh Verma', company: 'Prime UPVC Solutions', email: 'suresh@primeupvc.com', phone: '9848011223', owner: 'Kiran', status: 'Customer', totalOrders: 5, totalSales: 248900, outstanding: 118750, overdue: 45000, lastInvoiceDate: '2026-10-20' },
  { id: 'CUS-103', branch: 'branch-1', name: 'Mahesh Gupta', company: 'Allied Fabricators', email: 'mahesh@alliedfab.com', phone: '9849022334', owner: 'Charan', status: 'Qualified', totalOrders: 4, totalSales: 185320, outstanding: 95480, overdue: 0, lastInvoiceDate: '2026-10-17' },
  { id: 'CUS-104', branch: 'branch-1', name: 'Latha Reddy', company: 'Deccan Windows', email: 'latha@deccanwindows.com', phone: '9849133445', owner: 'Kiran', status: 'Inactive', totalOrders: 2, totalSales: 132000, outstanding: 132000, overdue: 132000, lastInvoiceDate: '2026-10-12' },

  { id: 'CUS-201', branch: 'branch-2', name: 'Priya Sharma', company: 'Sri Sai Traders', email: 'priya@srisai.com', phone: '9123456789', owner: 'Rohan', status: 'Customer', totalOrders: 6, totalSales: 439600, outstanding: 199320, overdue: 45000, lastInvoiceDate: '2026-10-23' },
  { id: 'CUS-202', branch: 'branch-2', name: 'Vikram Hegde', company: 'Om Sai Enterprises', email: 'vikram@omsai.com', phone: '9880112233', owner: 'Kavya', status: 'Customer', totalOrders: 4, totalSales: 224560, outstanding: 195420, overdue: 150000, lastInvoiceDate: '2026-10-19' },
  { id: 'CUS-203', branch: 'branch-2', name: 'Sneha Iyer', company: 'Vertex Facades', email: 'sneha@vertexfacades.com', phone: '9880223344', owner: 'Rohan', status: 'Customer', totalOrders: 7, totalSales: 312400, outstanding: 0, overdue: 0, lastInvoiceDate: '2026-10-22' },
  { id: 'CUS-204', branch: 'branch-2', name: 'Manoj Rao', company: 'Metro Glass & UPVC', email: 'manoj@metroglass.com', phone: '9880334455', owner: 'Kavya', status: 'Prospect', totalOrders: 3, totalSales: 164800, outstanding: 0, overdue: 0, lastInvoiceDate: '2026-10-18' },

  { id: 'CUS-301', branch: 'branch-3', name: 'Arjun Mehta', company: 'Modern Builders', email: 'arjun@modernbuilders.com', phone: '9988766544', owner: 'Meera', status: 'Customer', totalOrders: 5, totalSales: 342180, outstanding: 228760, overdue: 150000, lastInvoiceDate: '2026-10-22' },
  { id: 'CUS-302', branch: 'branch-3', name: 'Debashish Ghosh', company: 'Lakshmi Hardware', email: 'dghosh@lakshmihw.com', phone: '9830112233', owner: 'Sourav', status: 'Customer', totalOrders: 6, totalSales: 295430, outstanding: 0, overdue: 0, lastInvoiceDate: '2026-10-21' },
  { id: 'CUS-303', branch: 'branch-3', name: 'Ankita Bose', company: 'Bengal Fenestration', email: 'ankita@bengalfen.com', phone: '9830223344', owner: 'Meera', status: 'Qualified', totalOrders: 3, totalSales: 215000, outstanding: 85000, overdue: 0, lastInvoiceDate: '2026-10-16' },
  { id: 'CUS-304', branch: 'branch-3', name: 'Ratan Pal', company: 'Eastern Windows Co.', email: 'ratan@easternwin.com', phone: '9830334455', owner: 'Sourav', status: 'Prospect', totalOrders: 2, totalSales: 98500, outstanding: 0, overdue: 0, lastInvoiceDate: '2026-10-20' },

  { id: 'CUS-401', branch: 'branch-4', name: 'Neha Verma', company: 'SSI Builders', email: 'neha@ssibuilders.com', phone: '9001122334', owner: 'Ananya', status: 'Customer', totalOrders: 5, totalSales: 198420, outstanding: 0, overdue: 0, lastInvoiceDate: '2026-10-18' },
  { id: 'CUS-402', branch: 'branch-4', name: 'Anita Desai', company: 'Coastal Glazing', email: 'anita@coastalglazing.com', phone: '9765112233', owner: 'Nikhil', status: 'Customer', totalOrders: 3, totalSales: 174200, outstanding: 64200, overdue: 32000, lastInvoiceDate: '2026-10-19' },
  { id: 'CUS-403', branch: 'branch-4', name: 'Siddharth Kulkarni', company: 'Apex Aluminum Works', email: 'sid@apexalu.com', phone: '9765223344', owner: 'Ananya', status: 'Prospect', totalOrders: 1, totalSales: 126500, outstanding: 126500, overdue: 0, lastInvoiceDate: '2026-10-21' },
  { id: 'CUS-404', branch: 'branch-4', name: 'Karthik Subramanian', company: 'Southern Frame Tech', email: 'karthik@southernframe.com', phone: '9765334455', owner: 'Nikhil', status: 'Qualified', totalOrders: 4, totalSales: 148900, outstanding: 0, overdue: 0, lastInvoiceDate: '2026-10-15' }
]

export const PAYMENTS_SEED: PaymentRecord[] = [
  { id: 'PAY-5001', reference: 'UPI/261024/8821', branch: 'branch-1', customer: 'ABC Fabrications', email: 'ravi@abcfab.com', amount: 548320, method: 'Bank Transfer', status: 'Paid', date: '2026-10-24' },
  { id: 'PAY-5002', reference: 'NEFT/261023/4412', branch: 'branch-2', customer: 'Sri Sai Traders', email: 'priya@srisai.com', amount: 240280, method: 'Bank Transfer', status: 'Partially Paid', date: '2026-10-23' },
  { id: 'PAY-5003', reference: 'CHQ/261022/0914', branch: 'branch-3', customer: 'Modern Builders', email: 'arjun@modernbuilders.com', amount: 113420, method: 'Cheque', status: 'Pending', date: '2026-10-22' },
  { id: 'PAY-5004', reference: 'UPI/261022/7712', branch: 'branch-2', customer: 'Vertex Facades', email: 'sneha@vertexfacades.com', amount: 312400, method: 'UPI', status: 'Paid', date: '2026-10-22' },
  { id: 'PAY-5005', reference: 'NEFT/261021/3309', branch: 'branch-3', customer: 'Lakshmi Hardware', email: 'dghosh@lakshmihw.com', amount: 295430, method: 'Bank Transfer', status: 'Paid', date: '2026-10-21' },
  { id: 'PAY-5006', reference: 'CRD/261020/1198', branch: 'branch-1', customer: 'Prime UPVC Solutions', email: 'suresh@primeupvc.com', amount: 130150, method: 'Card', status: 'Partially Paid', date: '2026-10-20' },
  { id: 'PAY-5007', reference: 'UPI/261019/6650', branch: 'branch-4', customer: 'Coastal Glazing', email: 'anita@coastalglazing.com', amount: 110000, method: 'UPI', status: 'Partially Paid', date: '2026-10-19' },
  { id: 'PAY-5008', reference: 'CHQ/261019/0881', branch: 'branch-2', customer: 'Om Sai Enterprises', email: 'vikram@omsai.com', amount: 29140, method: 'Cheque', status: 'Failed', date: '2026-10-19' },
  { id: 'PAY-5009', reference: 'UPI/261018/5519', branch: 'branch-4', customer: 'SSI Builders', email: 'neha@ssibuilders.com', amount: 198420, method: 'UPI', status: 'Paid', date: '2026-10-18' },
  { id: 'PAY-5010', reference: 'CSH/261017/2104', branch: 'branch-1', customer: 'Allied Fabricators', email: 'mahesh@alliedfab.com', amount: 89840, method: 'Cash', status: 'Paid', date: '2026-10-17' },
  { id: 'PAY-5011', reference: 'NEFT/261016/9941', branch: 'branch-3', customer: 'Bengal Fenestration', email: 'ankita@bengalfen.com', amount: 130000, method: 'Bank Transfer', status: 'Partially Paid', date: '2026-10-16' },
  { id: 'PAY-5012', reference: 'CRD/261012/7734', branch: 'branch-1', customer: 'Deccan Windows', email: 'latha@deccanwindows.com', amount: 132000, method: 'Card', status: 'Pending', date: '2026-10-12' }
]
