'use client'

import { useMemo, useState } from 'react'

import { AlertCircleIcon, IndianRupeeIcon, RefreshCwIcon, SearchIcon, ShoppingBagIcon, UsersIcon, WalletIcon } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Label, Pie, PieChart, XAxis, YAxis } from 'recharts'

import { CsvExportButton } from '@/components/shared/CsvExportButton'
import { KpiCard } from '@/components/shared/KpiCard'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  BRANCH_MAP,
  BRANCHES,
  type BranchSlug,
  SALES_SEED,
  formatDate,
  formatINR,
  formatLakhs
} from '@/data/windseal-data'

const BRANCH_COLORS: Record<BranchSlug, string> = {
  'branch-1': 'var(--chart-1)',
  'branch-2': 'var(--chart-2)',
  'branch-3': 'var(--chart-3)',
  'branch-4': 'var(--chart-4)'
}

const AGE_BUCKETS: Array<'0-30 Days' | '31-60 Days' | '61-90 Days' | '>90 Days'> = [
  '0-30 Days',
  '31-60 Days',
  '61-90 Days',
  '>90 Days'
]

const trendChartConfig = {
  amount: {
    label: 'Sales',
    color: 'var(--chart-1)'
  }
} satisfies ChartConfig

const branchChartConfig = {
  sales: { label: 'Sales' },
  'branch-1': { label: 'Branch 1 (Hyderabad)', color: 'var(--chart-1)' },
  'branch-2': { label: 'Branch 2 (Bengaluru)', color: 'var(--chart-2)' },
  'branch-3': { label: 'Branch 3 (Kolkata)', color: 'var(--chart-3)' },
  'branch-4': { label: 'Branch 4 (Others)', color: 'var(--chart-4)' }
} satisfies ChartConfig

const ageingChartConfig = {
  amount: {
    label: 'Outstanding',
    color: 'var(--chart-4)'
  }
} satisfies ChartConfig

export function DashboardView() {
  const [branchFilter, setBranchFilter] = useState<'all' | BranchSlug>('all')
  const [rangeDays, setRangeDays] = useState<'7' | '14' | '30'>('30')
  const [search, setSearch] = useState('')

  const filteredSales = useMemo(() => {
    const endDate = new Date('2026-10-24')
    const cutoff = new Date(endDate)

    cutoff.setDate(cutoff.getDate() - Number(rangeDays))
    const cutoffIso = cutoff.toISOString().slice(0, 10)

    return SALES_SEED.filter(
      item => item.type !== 'Quotation' && (branchFilter === 'all' || item.branch === branchFilter) && item.date >= cutoffIso
    )
  }, [branchFilter, rangeDays])

  const totals = useMemo(() => {
    const totalSales = filteredSales.reduce((acc, s) => acc + s.amount, 0)
    const totalOutstanding = filteredSales.reduce((acc, s) => acc + s.outstanding, 0)
    const totalOverdue = filteredSales.reduce((acc, s) => acc + s.overdue, 0)
    const uniqueCustomers = new Set(filteredSales.map(s => s.customer)).size

    return { totalSales, totalOutstanding, totalOverdue, uniqueCustomers, orders: filteredSales.length }
  }, [filteredSales])

  const trendData = useMemo(() => {
    const byDate = new Map<string, number>()

    filteredSales.forEach(item => {
      byDate.set(item.date, (byDate.get(item.date) ?? 0) + item.amount)
    })

    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, amount]) => ({
        date: new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
        amount
      }))
  }, [filteredSales])

  const branchData = useMemo(
    () =>
      BRANCHES.map(b => ({
        slug: b.slug,
        name: b.city,
        sales: SALES_SEED.filter(s => s.type !== 'Quotation' && s.branch === b.slug).reduce((acc, s) => acc + s.amount, 0),
        fill: BRANCH_COLORS[b.slug]
      })),
    []
  )

  const branchTotal = useMemo(() => branchData.reduce((acc, b) => acc + b.sales, 0), [branchData])

  const ageingData = useMemo(
    () =>
      AGE_BUCKETS.map((bucket, idx) => ({
        bucket,
        amount: filteredSales.filter(s => s.ageBucket === bucket).reduce((acc, s) => acc + s.outstanding, 0),
        fill: ['var(--chart-2)', 'var(--chart-1)', 'var(--chart-4)', 'var(--destructive)'][idx]
      })),
    [filteredSales]
  )

  const customerRows = useMemo(() => {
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
      }
    >()

    filteredSales.forEach(item => {
      const prev = grouped.get(item.customer)

      if (!prev) {
        grouped.set(item.customer, {
          customer: item.customer,
          branch: item.branch,
          orders: 1,
          sales: item.amount,
          outstanding: item.outstanding,
          overdue: item.overdue,
          lastDate: item.date
        })
      } else {
        prev.orders += 1
        prev.sales += item.amount
        prev.outstanding += item.outstanding
        prev.overdue += item.overdue
        if (item.date > prev.lastDate) prev.lastDate = item.date
      }
    })

    const q = search.trim().toLowerCase()

    return Array.from(grouped.values())
      .filter(row => !q || row.customer.toLowerCase().includes(q) || BRANCH_MAP[row.branch].city.toLowerCase().includes(q))
      .sort((a, b) => b.sales - a.sales)
  }, [filteredSales, search])

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Dashboard</h1>
          <p className='text-muted-foreground text-sm'>
            Multi-branch sales, orders, collections, and outstanding overview for Windseal CRM.
          </p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <Select value={branchFilter} onValueChange={v => v && setBranchFilter(v as 'all' | BranchSlug)}>
            <SelectTrigger className='bg-card w-44'>
              <SelectValue placeholder='All Branches' />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='all'>All Branches</SelectItem>
                {BRANCHES.map(b => (
                  <SelectItem key={b.slug} value={b.slug}>
                    {b.label} ({b.city})
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          <Select value={rangeDays} onValueChange={v => v && setRangeDays(v as '7' | '14' | '30')}>
            <SelectTrigger className='bg-card w-36'>
              <SelectValue placeholder='Last 30 Days' />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='7'>Last 7 Days</SelectItem>
                <SelectItem value='14'>Last 14 Days</SelectItem>
                <SelectItem value='30'>Last 30 Days</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          <Button
            variant='outline'
            className='bg-card'
            onClick={() => {
              setBranchFilter('all')
              setRangeDays('30')
              setSearch('')
            }}
          >
            <RefreshCwIcon data-icon='inline-start' />
            Reset
          </Button>
        </div>
      </div>

      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'>
        <KpiCard
          icon={<IndianRupeeIcon className='size-4' />}
          title='Total Sales'
          value={formatINR(totals.totalSales)}
          subtitle='Invoice & order value'
          toneClassName='bg-chart-1/12 text-chart-1'
        />
        <KpiCard
          icon={<ShoppingBagIcon className='size-4' />}
          title='Total Orders'
          value={String(totals.orders)}
          subtitle='Sales, invoices & payments'
          toneClassName='bg-chart-2/12 text-chart-2'
        />
        <KpiCard
          icon={<UsersIcon className='size-4' />}
          title='Customers'
          value={String(totals.uniqueCustomers)}
          subtitle='Active in selected range'
          toneClassName='bg-chart-3/12 text-chart-3'
        />
        <KpiCard
          icon={<WalletIcon className='size-4' />}
          title='Total Outstanding'
          value={formatINR(totals.totalOutstanding)}
          subtitle='Open receivables'
          toneClassName='bg-chart-4/12 text-chart-4'
        />
        <KpiCard
          icon={<AlertCircleIcon className='size-4' />}
          title='Overdue'
          value={formatINR(totals.totalOverdue)}
          subtitle='Needs follow-up'
          toneClassName='bg-destructive/12 text-destructive'
        />
      </div>

      <div className='grid gap-6 lg:grid-cols-3'>
        <Card className='lg:col-span-2'>
          <CardHeader>
            <CardTitle>Sales Trend</CardTitle>
            <CardDescription>Daily billed sales value across the selected date window</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={trendChartConfig} className='h-64 w-full'>
              <BarChart data={trendData} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray='3 3' />
                <XAxis dataKey='date' tickLine={false} axisLine={false} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={54}
                  tickFormatter={val => `₹${(Number(val) / 100000).toFixed(1)}L`}
                />
                <ChartTooltip content={<ChartTooltipContent formatter={value => formatINR(Number(value))} />} />
                <Bar dataKey='amount' fill='var(--color-amount)' radius={[6, 6, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Branch Wise Sales</CardTitle>
            <CardDescription>Revenue share across Branches 1–4</CardDescription>
          </CardHeader>
          <CardContent className='flex flex-col gap-4'>
            <ChartContainer config={branchChartConfig} className='mx-auto h-48 w-full'>
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent formatter={value => formatINR(Number(value))} />} />
                <Pie data={branchData} dataKey='sales' nameKey='name' innerRadius={56} outerRadius={78} paddingAngle={2}>
                  <Label
                    content={({ viewBox }) => {
                      if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                        return (
                          <text x={viewBox.cx} y={viewBox.cy} textAnchor='middle' dominantBaseline='middle'>
                            <tspan x={viewBox.cx} y={(viewBox.cy || 0) - 8} className='fill-foreground text-base font-semibold'>
                              {formatLakhs(branchTotal)}
                            </tspan>
                            <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 12} className='fill-muted-foreground text-xs'>
                              Total Sales
                            </tspan>
                          </text>
                        )
                      }
                    }}
                  />
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className='grid grid-cols-2 gap-2 text-xs'>
              {branchData.map(b => (
                <div key={b.slug} className='flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5'>
                  <span className='flex items-center gap-1.5 truncate'>
                    <span className='size-2.5 shrink-0 rounded-full' style={{ backgroundColor: b.fill }} />
                    <span className='truncate'>{b.name}</span>
                  </span>
                  <span className='font-medium tabular-nums'>
                    {Math.round((b.sales * 100) / (branchTotal || 1))}%
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Outstanding Ageing</CardTitle>
          <CardDescription>Open receivable balances grouped by ageing bucket</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={ageingChartConfig} className='h-56 w-full'>
            <BarChart data={ageingData} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray='3 3' />
              <XAxis dataKey='bucket' tickLine={false} axisLine={false} />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={54}
                tickFormatter={val => `₹${(Number(val) / 100000).toFixed(1)}L`}
              />
              <ChartTooltip content={<ChartTooltipContent formatter={value => formatINR(Number(value))} />} />
              <Bar dataKey='amount' radius={[6, 6, 0, 0]} maxBarSize={64}>
                {ageingData.map(item => (
                  <Cell key={item.bucket} fill={item.fill} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className='gap-4'>
        <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-3 space-y-0'>
          <div className='flex flex-col gap-1'>
            <CardTitle>Customer Wise Sales &amp; Outstanding</CardTitle>
            <CardDescription>Summary of billed revenue and open balances by customer</CardDescription>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <div className='relative'>
              <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder='Search customer...'
                className='w-56 pl-8'
              />
            </div>
            <CsvExportButton
              filename='windseal-dashboard-customers.csv'
              headers={['Customer', 'Branch', 'Orders', 'Total Sales', 'Outstanding', 'Overdue', 'Last Invoice']}
              rows={customerRows.map(r => [
                r.customer,
                BRANCH_MAP[r.branch].city,
                r.orders,
                r.sales,
                r.outstanding,
                r.overdue,
                formatDate(r.lastDate)
              ])}
            />
          </div>
        </CardHeader>
        <CardContent className='px-0'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='pl-6'>Customer</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead className='text-right'>Orders</TableHead>
                <TableHead className='text-right'>Total Sales</TableHead>
                <TableHead className='text-right'>Outstanding</TableHead>
                <TableHead className='text-right'>Overdue</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className='pr-6'>Last Invoice</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customerRows.length ? (
                customerRows.map(row => (
                  <TableRow key={row.customer}>
                    <TableCell className='pl-6 font-medium'>{row.customer}</TableCell>
                    <TableCell>{BRANCH_MAP[row.branch].city}</TableCell>
                    <TableCell className='text-right tabular-nums'>{row.orders}</TableCell>
                    <TableCell className='text-right font-medium tabular-nums'>{formatINR(row.sales)}</TableCell>
                    <TableCell className='text-right tabular-nums'>{formatINR(row.outstanding)}</TableCell>
                    <TableCell className='text-right tabular-nums'>{formatINR(row.overdue)}</TableCell>
                    <TableCell>
                      <StatusBadge value={row.overdue > 0 ? 'Overdue' : row.outstanding > 0 ? 'Partially Paid' : 'Paid'} />
                    </TableCell>
                    <TableCell className='pr-6 text-muted-foreground'>{formatDate(row.lastDate)}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className='text-muted-foreground h-24 text-center'>
                    No matching customers found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
