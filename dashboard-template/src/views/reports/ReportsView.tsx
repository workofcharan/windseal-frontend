'use client'

import { useEffect, useMemo, useState } from 'react'

import { Building2Icon, IndianRupeeIcon, PackageIcon, UsersIcon } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from 'recharts'
import { toast } from 'sonner'

import { CsvExportButton } from '@/components/shared/CsvExportButton'
import { KpiCard } from '@/components/shared/KpiCard'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  type BinStockRow,
  type BusinessOverview,
  type SalesInvoiceRow,
  type StaffRow,
  formatDate,
  formatINR,
  formatLakhs,
  shortBranchLabel,
  windsealApi
} from '@/lib/windseal-api'

const branchChartConfig = {
  revenue: { label: 'Revenue', color: 'var(--chart-1)' },
  outstanding: { label: 'Outstanding', color: 'var(--chart-4)' }
} satisfies ChartConfig

const categoryChartConfig = {
  value: { label: 'Stock Value', color: 'var(--chart-3)' }
} satisfies ChartConfig

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']

export function ReportsView() {
  const [activeTab, setActiveTab] = useState('sales')
  const [overview, setOverview] = useState<BusinessOverview | null>(null)
  const [invoices, setInvoices] = useState<SalesInvoiceRow[]>([])
  const [bins, setBins] = useState<BinStockRow[]>([])
  const [staff, setStaff] = useState<StaffRow[]>([])

  useEffect(() => {
    void (async () => {
      try {
        const [ov, invRes, binRes, staffRes] = await Promise.all([
          windsealApi.getBusinessOverview(undefined, 90),
          windsealApi.listSalesInvoices({ page: 1, page_size: 100 }),
          windsealApi.branchStock({ page: 1, page_size: 100 }),
          windsealApi.listStaff({ page: 1, page_size: 100 })
        ])

        setOverview(ov)
        setInvoices(invRes.data ?? [])
        setBins(binRes.data ?? [])
        setStaff(staffRes.data ?? [])
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to load reports')
      }
    })()
  }, [])

  const branchSummary = useMemo(() => overview?.branch_summary ?? [], [overview])

  const categoryData = useMemo(
    () =>
      (overview?.category_stock_value ?? []).map((row, idx) => ({
        ...row,
        fill: COLORS[idx % COLORS.length]
      })),
    [overview]
  )

  const totalStockValue = useMemo(() => branchSummary.reduce((acc, b) => acc + b.stock_value, 0), [branchSummary])
  const totalCustomers = useMemo(() => branchSummary.reduce((acc, b) => acc + b.customers, 0), [branchSummary])

  const exportPayload = useMemo(() => {
    if (activeTab === 'branches') {
      return {
        filename: 'windseal-report-branches.csv',
        headers: ['Branch', 'City', 'Manager', 'Orders', 'Revenue', 'Outstanding', 'Stock Value', 'Staff', 'Customers'],
        rows: branchSummary.map(b => [
          b.warehouse_name,
          b.city,
          b.manager,
          b.orders,
          b.revenue,
          b.outstanding,
          b.stock_value,
          b.employees,
          b.customers
        ])
      }
    }

    if (activeTab === 'inventory') {
      return {
        filename: 'windseal-report-inventory.csv',
        headers: ['Item Code', 'Branch', 'Qty', 'Valuation Rate', 'Stock Value'],
        rows: bins.map(b => [
          b.item_code,
          shortBranchLabel(b.warehouse),
          b.actual_qty,
          b.valuation_rate,
          b.actual_qty * b.valuation_rate
        ])
      }
    }

    if (activeTab === 'employees') {
      return {
        filename: 'windseal-report-employees.csv',
        headers: ['ID', 'Name', 'Branch', 'Department', 'Role', 'Status', 'Joined'],
        rows: staff.map(s => [s.name, s.full_name, shortBranchLabel(s.branch), s.department, s.role_title, s.status, formatDate(s.joined_date)])
      }
    }

    return {
      filename: 'windseal-report-sales.csv',
      headers: ['Invoice', 'Branch', 'Customer', 'Total', 'Outstanding', 'Status', 'Date'],
      rows: invoices.map(s => [
        s.name,
        shortBranchLabel(s.ws_dispatch_branch),
        s.customer,
        s.grand_total,
        s.outstanding_amount,
        s.status,
        s.posting_date
      ])
    }
  }, [activeTab, branchSummary, bins, staff, invoices])

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Reports & Analytics</h1>
          <p className='text-muted-foreground text-sm'>Cross-branch financial, inventory, and staff summaries from live ERPNext data.</p>
        </div>
        <CsvExportButton filename={exportPayload.filename} headers={exportPayload.headers} rows={exportPayload.rows} />
      </div>

      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <KpiCard icon={<IndianRupeeIcon className='size-4' />} title='Revenue' value={formatINR(overview?.revenue_total ?? 0)} />
        <KpiCard icon={<PackageIcon className='size-4' />} title='Inventory Value' value={formatINR(totalStockValue)} />
        <KpiCard icon={<Building2Icon className='size-4' />} title='Active Branches' value={String(branchSummary.length)} />
        <KpiCard icon={<UsersIcon className='size-4' />} title='Staff / Customers' value={`${staff.length} / ${totalCustomers}`} />
      </div>

      <div className='grid gap-4 lg:grid-cols-2'>
        <Card>
          <CardHeader>
            <CardTitle>Branch Revenue vs Outstanding</CardTitle>
            <CardDescription>Live sales and unpaid receivables per branch.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={branchChartConfig} className='h-64 w-full'>
              <BarChart data={branchSummary}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey='warehouse_name'
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={v => String(v).replace(/\s+(Branch|Head Office|Factory)$/, '')}
                />
                <YAxis tickLine={false} axisLine={false} tickFormatter={v => formatLakhs(Number(v))} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey='revenue' fill='var(--color-revenue)' radius={[4, 4, 0, 0]} />
                <Bar dataKey='outstanding' fill='var(--color-outstanding)' radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Stock Value by Category</CardTitle>
            <CardDescription>Valuation across Windseal hardware lines.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={categoryChartConfig} className='h-64 w-full'>
              <BarChart data={categoryData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey='category' tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} tickFormatter={v => formatLakhs(Number(v))} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey='value' radius={[4, 4, 0, 0]}>
                  {categoryData.map(entry => (
                    <Cell key={entry.category} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className='flex flex-col gap-4'>
        <TabsList className='w-fit'>
          <TabsTrigger value='sales'>Sales</TabsTrigger>
          <TabsTrigger value='branches'>Branches</TabsTrigger>
          <TabsTrigger value='inventory'>Inventory</TabsTrigger>
          <TabsTrigger value='employees'>Employees</TabsTrigger>
        </TabsList>

        <TabsContent value='sales'>
          <Card>
            <CardContent className='pt-6'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead className='text-right'>Total</TableHead>
                    <TableHead className='text-right'>Outstanding</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map(inv => (
                    <TableRow key={inv.name}>
                      <TableCell className='font-medium'>{inv.name}</TableCell>
                      <TableCell>{inv.customer}</TableCell>
                      <TableCell>{shortBranchLabel(inv.ws_dispatch_branch)}</TableCell>
                      <TableCell className='text-right tabular-nums'>{formatINR(inv.grand_total)}</TableCell>
                      <TableCell className='text-right tabular-nums'>{formatINR(inv.outstanding_amount)}</TableCell>
                      <TableCell><StatusBadge value={inv.status} /></TableCell>
                      <TableCell>{formatDate(inv.posting_date)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='branches'>
          <Card>
            <CardContent className='pt-6'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Branch</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Manager</TableHead>
                    <TableHead className='text-right'>Orders</TableHead>
                    <TableHead className='text-right'>Revenue</TableHead>
                    <TableHead className='text-right'>Stock Value</TableHead>
                    <TableHead className='text-right'>Staff</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {branchSummary.map(b => (
                    <TableRow key={b.warehouse}>
                      <TableCell className='font-medium'>{b.warehouse_name}</TableCell>
                      <TableCell>{b.city}</TableCell>
                      <TableCell>{b.manager || '—'}</TableCell>
                      <TableCell className='text-right tabular-nums'>{b.orders}</TableCell>
                      <TableCell className='text-right tabular-nums'>{formatINR(b.revenue)}</TableCell>
                      <TableCell className='text-right tabular-nums'>{formatINR(b.stock_value)}</TableCell>
                      <TableCell className='text-right tabular-nums'>{b.employees}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='inventory'>
          <Card>
            <CardContent className='pt-6'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item Code</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead className='text-right'>Actual Qty</TableHead>
                    <TableHead className='text-right'>Valuation Rate</TableHead>
                    <TableHead className='text-right'>Total Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bins.map(b => (
                    <TableRow key={`${b.warehouse}:${b.item_code}`}>
                      <TableCell className='font-medium'>{b.item_code}</TableCell>
                      <TableCell>{shortBranchLabel(b.warehouse)}</TableCell>
                      <TableCell className='text-right tabular-nums'>{b.actual_qty}</TableCell>
                      <TableCell className='text-right tabular-nums'>{formatINR(b.valuation_rate)}</TableCell>
                      <TableCell className='text-right tabular-nums'>{formatINR(b.actual_qty * b.valuation_rate)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='employees'>
          <Card>
            <CardContent className='pt-6'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {staff.map(s => (
                    <TableRow key={s.name}>
                      <TableCell className='font-medium'>{s.full_name}</TableCell>
                      <TableCell>{shortBranchLabel(s.branch)}</TableCell>
                      <TableCell>{s.department}</TableCell>
                      <TableCell>{s.role_title}</TableCell>
                      <TableCell><StatusBadge value={s.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
