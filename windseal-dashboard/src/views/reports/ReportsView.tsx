'use client'

import { useMemo, useState } from 'react'

import { BarChart3Icon, Building2Icon, IndianRupeeIcon, PackageIcon, UsersIcon } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from 'recharts'

import { CsvExportButton } from '@/components/shared/CsvExportButton'
import { KpiCard } from '@/components/shared/KpiCard'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  BRANCH_MAP,
  BRANCHES,
  CUSTOMERS_SEED,
  EMPLOYEES_SEED,
  INVENTORY_SEED,
  SALES_SEED,
  formatDate,
  formatINR
} from '@/data/windseal-data'

const branchChartConfig = {
  revenue: { label: 'Revenue', color: 'var(--chart-1)' },
  outstanding: { label: 'Outstanding', color: 'var(--chart-4)' }
} satisfies ChartConfig

const categoryChartConfig = {
  value: { label: 'Stock Value', color: 'var(--chart-3)' }
} satisfies ChartConfig

export function ReportsView() {
  const [activeTab, setActiveTab] = useState('sales')

  const branchSummary = useMemo(
    () =>
      BRANCHES.map(b => {
        const sales = SALES_SEED.filter(s => s.branch === b.slug && s.type !== 'Quotation')
        const inv = INVENTORY_SEED.filter(i => i.branch === b.slug)
        const emps = EMPLOYEES_SEED.filter(e => e.branch === b.slug)
        const custs = CUSTOMERS_SEED.filter(c => c.branch === b.slug)

        return {
          slug: b.slug,
          label: b.label,
          city: b.city,
          manager: b.manager,
          revenue: sales.reduce((acc, s) => acc + s.amount, 0),
          outstanding: sales.reduce((acc, s) => acc + s.outstanding, 0),
          orders: sales.length,
          stockValue: inv.reduce((acc, i) => acc + i.stock * i.unitPrice, 0),
          employees: emps.length,
          customers: custs.length
        }
      }),
    []
  )

  const categoryData = useMemo(() => {
    const map = new Map<string, number>()

    INVENTORY_SEED.forEach(item => {
      map.set(item.category, (map.get(item.category) ?? 0) + item.stock * item.unitPrice)
    })

    const colors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']

    return Array.from(map.entries()).map(([category, value], idx) => ({
      category,
      value,
      fill: colors[idx % colors.length]
    }))
  }, [])

  const totalRevenue = useMemo(() => branchSummary.reduce((acc, b) => acc + b.revenue, 0), [branchSummary])
  const totalStockValue = useMemo(() => branchSummary.reduce((acc, b) => acc + b.stockValue, 0), [branchSummary])
  const totalEmployees = EMPLOYEES_SEED.length
  const totalCustomers = CUSTOMERS_SEED.length

  const exportPayload = useMemo(() => {
    if (activeTab === 'branches') {
      return {
        filename: 'windseal-report-branches.csv',
        headers: ['Branch', 'City', 'Manager', 'Orders', 'Revenue', 'Outstanding', 'Stock Value', 'Employees', 'Customers'],
        rows: branchSummary.map(b => [b.label, b.city, b.manager, b.orders, b.revenue, b.outstanding, b.stockValue, b.employees, b.customers])
      }
    }

    if (activeTab === 'inventory') {
      return {
        filename: 'windseal-report-inventory.csv',
        headers: ['SKU', 'Branch', 'Item', 'Category', 'Stock', 'Unit Price', 'Value', 'Status'],
        rows: INVENTORY_SEED.map(i => [
          i.sku,
          BRANCH_MAP[i.branch].city,
          i.name,
          i.category,
          i.stock,
          i.unitPrice,
          i.stock * i.unitPrice,
          i.status
        ])
      }
    }

    if (activeTab === 'employees') {
      return {
        filename: 'windseal-report-employees.csv',
        headers: ['ID', 'Name', 'Branch', 'Department', 'Role', 'Status', 'Joined'],
        rows: EMPLOYEES_SEED.map(e => [e.id, e.name, BRANCH_MAP[e.branch].city, e.department, e.role, e.status, formatDate(e.joinedDate)])
      }
    }

    return {
      filename: 'windseal-report-sales.csv',
      headers: ['ID', 'Branch', 'Customer', 'Type', 'Amount', 'Outstanding', 'Status', 'Date'],
      rows: SALES_SEED.map(s => [
        s.id,
        BRANCH_MAP[s.branch].city,
        s.customer,
        s.type,
        s.amount,
        s.outstanding,
        s.status,
        formatDate(s.date)
      ])
    }
  }, [activeTab, branchSummary])

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Reports</h1>
          <p className='text-muted-foreground text-sm'>
            Performance insights across sales, branches, inventory, employees, and customers.
          </p>
        </div>
        <CsvExportButton {...exportPayload} />
      </div>

      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <KpiCard
          icon={<IndianRupeeIcon className='size-4' />}
          title='Total Revenue'
          value={formatINR(totalRevenue)}
          subtitle='All 4 branches combined'
          toneClassName='bg-chart-1/12 text-chart-1'
        />
        <KpiCard
          icon={<Building2Icon className='size-4' />}
          title='Branches'
          value={String(BRANCHES.length)}
          subtitle='Hyderabad, Bengaluru, Kolkata, Others'
          toneClassName='bg-chart-3/12 text-chart-3'
        />
        <KpiCard
          icon={<PackageIcon className='size-4' />}
          title='Inventory Value'
          value={formatINR(totalStockValue)}
          subtitle={`${INVENTORY_SEED.length} SKU records`}
          toneClassName='bg-chart-2/12 text-chart-2'
        />
        <KpiCard
          icon={<UsersIcon className='size-4' />}
          title='People'
          value={`${totalCustomers} / ${totalEmployees}`}
          subtitle='Customers / Employees'
          toneClassName='bg-chart-5/12 text-chart-5'
        />
      </div>

      <div className='grid gap-6 lg:grid-cols-2'>
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <BarChart3Icon className='text-primary size-4' />
              Revenue vs Outstanding by Branch
            </CardTitle>
            <CardDescription>Comparison of billed sales and open receivables</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={branchChartConfig} className='h-64 w-full'>
              <BarChart data={branchSummary} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray='3 3' />
                <XAxis dataKey='city' tickLine={false} axisLine={false} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={54}
                  tickFormatter={v => `₹${(Number(v) / 100000).toFixed(1)}L`}
                />
                <ChartTooltip content={<ChartTooltipContent formatter={value => formatINR(Number(value))} />} />
                <Bar dataKey='revenue' fill='var(--color-revenue)' radius={[6, 6, 0, 0]} maxBarSize={32} />
                <Bar dataKey='outstanding' fill='var(--color-outstanding)' radius={[6, 6, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Inventory Value by Category</CardTitle>
            <CardDescription>Combined stock valuation across all branches</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={categoryChartConfig} className='h-64 w-full'>
              <BarChart data={categoryData} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray='3 3' />
                <XAxis dataKey='category' tickLine={false} axisLine={false} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={54}
                  tickFormatter={v => `₹${(Number(v) / 1000).toFixed(0)}K`}
                />
                <ChartTooltip content={<ChartTooltipContent formatter={value => formatINR(Number(value))} />} />
                <Bar dataKey='value' radius={[6, 6, 0, 0]} maxBarSize={42}>
                  {categoryData.map(item => (
                    <Cell key={item.category} fill={item.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className='flex flex-col gap-4'>
        <TabsList className='w-fit'>
          <TabsTrigger value='sales'>Sales Overview</TabsTrigger>
          <TabsTrigger value='branches'>Branches</TabsTrigger>
          <TabsTrigger value='inventory'>Inventory</TabsTrigger>
          <TabsTrigger value='employees'>Employees</TabsTrigger>
        </TabsList>

        <TabsContent value='sales'>
          <Card className='py-0'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='pl-6'>ID</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className='text-right'>Amount</TableHead>
                  <TableHead className='text-right'>Outstanding</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className='pr-6'>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {SALES_SEED.map(s => (
                  <TableRow key={s.id}>
                    <TableCell className='pl-6 font-medium'>{s.id}</TableCell>
                    <TableCell>{BRANCH_MAP[s.branch].city}</TableCell>
                    <TableCell>{s.customer}</TableCell>
                    <TableCell>{s.type}</TableCell>
                    <TableCell className='text-right tabular-nums'>{formatINR(s.amount)}</TableCell>
                    <TableCell className='text-right tabular-nums'>{formatINR(s.outstanding)}</TableCell>
                    <TableCell>
                      <StatusBadge value={s.status} />
                    </TableCell>
                    <TableCell className='pr-6 text-muted-foreground'>{formatDate(s.date)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value='branches'>
          <Card className='py-0'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='pl-6'>Branch</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Manager</TableHead>
                  <TableHead className='text-right'>Orders</TableHead>
                  <TableHead className='text-right'>Revenue</TableHead>
                  <TableHead className='text-right'>Outstanding</TableHead>
                  <TableHead className='text-right'>Stock Value</TableHead>
                  <TableHead className='pr-6 text-right'>Customers</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {branchSummary.map(b => (
                  <TableRow key={b.slug}>
                    <TableCell className='pl-6 font-medium'>{b.label}</TableCell>
                    <TableCell>{b.city}</TableCell>
                    <TableCell>{b.manager}</TableCell>
                    <TableCell className='text-right tabular-nums'>{b.orders}</TableCell>
                    <TableCell className='text-right font-medium tabular-nums'>{formatINR(b.revenue)}</TableCell>
                    <TableCell className='text-right tabular-nums'>{formatINR(b.outstanding)}</TableCell>
                    <TableCell className='text-right tabular-nums'>{formatINR(b.stockValue)}</TableCell>
                    <TableCell className='pr-6 text-right tabular-nums'>{b.customers}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value='inventory'>
          <Card className='py-0'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='pl-6'>SKU</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className='text-right'>Stock</TableHead>
                  <TableHead className='text-right'>Value</TableHead>
                  <TableHead className='pr-6'>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {INVENTORY_SEED.map(i => (
                  <TableRow key={i.id}>
                    <TableCell className='pl-6 font-medium'>{i.sku}</TableCell>
                    <TableCell>{BRANCH_MAP[i.branch].city}</TableCell>
                    <TableCell>{i.name}</TableCell>
                    <TableCell>{i.category}</TableCell>
                    <TableCell className='text-right tabular-nums'>{i.stock}</TableCell>
                    <TableCell className='text-right tabular-nums'>{formatINR(i.stock * i.unitPrice)}</TableCell>
                    <TableCell className='pr-6'>
                      <StatusBadge value={i.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value='employees'>
          <Card className='py-0'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='pl-6'>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className='pr-6'>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {EMPLOYEES_SEED.map(e => (
                  <TableRow key={e.id}>
                    <TableCell className='pl-6 font-medium'>{e.id}</TableCell>
                    <TableCell>{e.name}</TableCell>
                    <TableCell>{BRANCH_MAP[e.branch].city}</TableCell>
                    <TableCell>{e.department}</TableCell>
                    <TableCell>{e.role}</TableCell>
                    <TableCell>
                      <StatusBadge value={e.status} />
                    </TableCell>
                    <TableCell className='pr-6 text-muted-foreground'>{formatDate(e.joinedDate)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
