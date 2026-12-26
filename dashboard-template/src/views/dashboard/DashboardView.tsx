'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  AlertCircleIcon,
  IndianRupeeIcon,
  ShoppingBagIcon,
  TrendingUpIcon,
  UsersIcon,
  WalletIcon
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from 'recharts'

import { KpiCard } from '@/components/shared/KpiCard'
import { useWindsealSession } from '@/components/WindsealSessionProvider'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/chart'
import {
  type AgeingBucket,
  type BranchSlug,
  type CustomerRecord,
  type CustomerSummaryRow,
  type DatePreset,
  type SaleRecord,
  type SaleStatus,
  type TrendPoint,
  buildCustomerSummaries,
  computeAgeingBreakdown,
  computeBranchBreakdown,
  computeDashboardMetrics,
  computeTrendSeries,
  filterSalesByBranch,
  filterSalesByPeriod,
  formatINRAxis,
  formatINRCompact,
  formatPercent,
  formatRangeLabel,
  getAgeingBucket,
  getPresetRange,
  getQualifyingSales,
  getReferenceDate,
  getTodayLocalIso,
  validateDateRange
} from '@/lib/analytics'
import {
  type CustomerRow,
  type SalesInvoiceRow,
  type WindsealBranch,
  formatINR,
  windsealApi
} from '@/lib/windseal-api'

import { AgeingAnalyticsCard } from './AgeingAnalyticsCard'
import { BranchSalesCard } from './BranchSalesCard'
import { CustomerDetailSheet } from './CustomerDetailSheet'
import { CustomerSalesTable } from './CustomerSalesTable'
import { DashboardFilters } from './DashboardFilters'

const trendChartConfig = {
  amount: {
    label: 'Sales',
    color: 'var(--chart-1)'
  }
} satisfies ChartConfig

function matchBranchSlug(
  rawBranch: string | undefined,
  branches: WindsealBranch[],
  fallbackBranch?: string
): BranchSlug {
  const candidates = [rawBranch, fallbackBranch].filter((v): v is string => Boolean(v && v.trim()))

  for (const candidate of candidates) {
    const found = branches.find(b => b.slug === candidate || b.name === candidate || b.warehouse_name === candidate)

    if (found) return found.slug
  }

  return branches[0]?.slug ?? 'unassigned'
}

function mapInvoiceStatus(inv: SalesInvoiceRow, todayIso: string): { status: SaleStatus; overdue: number } {
  const outstanding = Math.max(0, Number(inv.outstanding_amount ?? 0))
  const total = Math.max(0, Number(inv.grand_total ?? 0))
  const dueDate = inv.due_date || inv.posting_date

  if (outstanding <= 0) {
    return { status: 'Paid', overdue: 0 }
  }

  if (inv.status === 'Overdue' || (dueDate && dueDate < todayIso)) {
    return { status: 'Overdue', overdue: outstanding }
  }

  if (inv.status === 'Partly Paid' || outstanding < total) {
    return { status: 'Partially Paid', overdue: 0 }
  }

  return { status: 'Pending', overdue: 0 }
}

export function DashboardView() {
  const { branches } = useWindsealSession()

  const [invoices, setInvoices] = useState<SalesInvoiceRow[]>([])
  const [customers, setCustomers] = useState<CustomerRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    try {
      const [invRes, custRes] = await Promise.all([
        windsealApi.listSalesInvoices({ page_size: 200 }),
        windsealApi.listCustomers({ page_size: 200 })
      ])

      setInvoices(invRes.data ?? [])
      setCustomers(custRes.data ?? [])
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Windseal dashboard analytics')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadData])

  const mappedSales = useMemo<SaleRecord[]>(() => {
    const todayIso = getTodayLocalIso()
    const customerMap = new Map(customers.map(c => [c.name, c]))

    return invoices.map(inv => {
      const cust = customerMap.get(inv.customer)
      const branch = matchBranchSlug(inv.ws_dispatch_branch, branches, cust?.ws_preferred_branch)
      const amount = Math.max(0, Number(inv.grand_total ?? 0))
      const outstanding = Math.max(0, Number(inv.outstanding_amount ?? 0))
      const { status, overdue } = mapInvoiceStatus(inv, todayIso)
      const date = inv.posting_date || todayIso
      const balanceDate = inv.due_date || date
      const rawBucket = getAgeingBucket(balanceDate, todayIso)

      return {
        id: inv.name,
        branch,
        customer: cust?.customer_name || inv.customer,
        amount,
        outstanding,
        overdue,
        status,
        type: 'Invoice',
        date,
        balanceDate,
        ageBucket: rawBucket === '90+ Days' ? '>90 Days' : rawBucket
      }
    })
  }, [invoices, customers, branches])

  const mappedCustomers = useMemo<CustomerRecord[]>(() => {
    return customers.map(c => ({
      id: c.name,
      branch: matchBranchSlug(c.ws_preferred_branch, branches),
      name: c.customer_name || c.name,
      company: c.customer_name || c.name,
      email: c.email_id || '',
      phone: c.mobile_no || '',
      owner: c.territory || 'Sales',
      status: c.disabled ? 'Inactive' : 'Customer',
      totalOrders: 0,
      totalSales: 0,
      outstanding: 0,
      overdue: 0,
      lastInvoiceDate: c.modified?.slice(0, 10) || ''
    }))
  }, [customers, branches])

  // Derive qualifying sales once (excludes non-binding Quotations & guards duplicates)
  const qualifyingSales = useMemo(() => getQualifyingSales(mappedSales), [mappedSales])
  const referenceDate = useMemo(() => getReferenceDate(qualifyingSales), [qualifyingSales])
  const defaultRange = useMemo(() => getPresetRange('last_30', referenceDate), [referenceDate])

  const [branchFilter, setBranchFilter] = useState<'all' | BranchSlug>('all')
  const [datePreset, setDatePreset] = useState<DatePreset>('last_30')
  const [userCustomRange, setUserCustomRange] = useState<{ from: string; to: string } | null>(null)
  const [selectedAgeingBucket, setSelectedAgeingBucket] = useState<AgeingBucket | null>(null)
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerSummaryRow | null>(null)

  const customFrom = userCustomRange?.from ?? defaultRange.from
  const customTo = userCustomRange?.to ?? defaultRange.to

  const dateValidation = useMemo(() => {
    if (datePreset !== 'custom') return { valid: true as const }

    return validateDateRange(customFrom, customTo, referenceDate)
  }, [datePreset, customFrom, customTo, referenceDate])

  const activeRange = useMemo(() => {
    if (datePreset === 'custom') {
      return { from: customFrom, to: customTo }
    }

    return getPresetRange(datePreset, referenceDate)
  }, [datePreset, customFrom, customTo, referenceDate])

  const periodLabel = useMemo(
    () => (dateValidation.valid ? formatRangeLabel(activeRange.from, activeRange.to) : 'Invalid range'),
    [dateValidation.valid, activeRange]
  )

  // Period-filtered records feed Branch-Wise Sales so branch shares reflect the selected reporting window.
  const periodSales = useMemo(() => {
    if (!dateValidation.valid) return []

    return filterSalesByPeriod(qualifyingSales, activeRange)
  }, [qualifyingSales, activeRange, dateValidation.valid])

  // Fully filtered records (period + branch) feed KPIs, trend, ageing, and customer summary table.
  const filteredSales = useMemo(
    () => filterSalesByBranch(periodSales, branchFilter),
    [periodSales, branchFilter]
  )

  const metrics = useMemo(() => computeDashboardMetrics(filteredSales), [filteredSales])
  const trendData = useMemo(() => computeTrendSeries(filteredSales), [filteredSales])
  const branchBreakdown = useMemo(() => computeBranchBreakdown(periodSales, branches), [periodSales, branches])

  const periodTotalSales = useMemo(
    () => periodSales.reduce((acc, s) => acc + s.amount, 0),
    [periodSales]
  )

  const ageingData = useMemo(
    () => computeAgeingBreakdown(filteredSales, referenceDate, branches),
    [filteredSales, referenceDate, branches]
  )

  const customerRows = useMemo(
    () => buildCustomerSummaries(filteredSales, mappedCustomers, referenceDate, branches),
    [filteredSales, mappedCustomers, referenceDate, branches]
  )

  const hasActiveFilters =
    branchFilter !== 'all' || datePreset !== 'last_30' || selectedAgeingBucket !== null

  const handleDatePresetChange = useCallback(
    (preset: DatePreset) => {
      setDatePreset(preset)

      if (preset !== 'custom') {
        const range = getPresetRange(preset, referenceDate)

        setUserCustomRange(range)
      }
    },
    [referenceDate]
  )

  const handleReset = useCallback(() => {
    setBranchFilter('all')
    setDatePreset('last_30')
    setUserCustomRange(null)
    setSelectedAgeingBucket(null)
    setSelectedCustomer(null)
  }, [])

  const handleFilterCustomersByBucket = useCallback((bucket: AgeingBucket) => {
    setSelectedAgeingBucket(bucket)
    const el = document.getElementById('customer-sales-table')

    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  return (
    <div className='flex w-full min-w-0 flex-col gap-6'>
      <DashboardFilters
        branches={branches}
        branchFilter={branchFilter}
        onBranchChange={setBranchFilter}
        datePreset={datePreset}
        onDatePresetChange={handleDatePresetChange}
        customFrom={customFrom}
        customTo={customTo}
        onCustomFromChange={value => setUserCustomRange(prev => ({ from: value, to: prev?.to ?? defaultRange.to }))}
        onCustomToChange={value => setUserCustomRange(prev => ({ from: prev?.from ?? defaultRange.from, to: value }))}
        activeRange={activeRange}
        maxDate={referenceDate}
        dateError={dateValidation.error}
        hasActiveFilters={hasActiveFilters}
        onReset={handleReset}
      />

      {/* KPI Summary Grid */}
      <section aria-label='Key financial metrics' className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'>
        <KpiCard
          icon={<IndianRupeeIcon className='size-4' />}
          title='Total Sales'
          value={formatINR(metrics.totalSales)}
          compactValue={metrics.totalSales >= 100_000 ? formatINRCompact(metrics.totalSales) : undefined}
          tooltip='Total value of submitted Sales Invoices within the selected reporting period and branch filter.'
          progressValue={metrics.collectionRate}
          progressToneClassName='bg-chart-2'
          subtitle={`${formatPercent(metrics.collectionRate, 1)} collected`}
          toneClassName='bg-chart-1/12 text-chart-1'
        />
        <KpiCard
          icon={<ShoppingBagIcon className='size-4' />}
          title='Total Orders'
          value={String(metrics.orders)}
          tooltip='Count of submitted Sales Invoices within the selected reporting period.'
          subtitle={
            metrics.orders > 0
              ? `Avg. ${formatINR(metrics.avgOrderValue)} / order`
              : 'No qualifying orders'
          }
          toneClassName='bg-chart-2/12 text-chart-2'
        />
        <KpiCard
          icon={<UsersIcon className='size-4' />}
          title='Total Customers'
          value={String(metrics.uniqueCustomers)}
          tooltip='Number of unique customer accounts with at least one invoice in the selected reporting period and branch.'
          subtitle={branchFilter === 'all' ? `Across all ${branches.length || 5} branches` : 'In selected branch'}
          toneClassName='bg-chart-3/12 text-chart-3'
        />
        <KpiCard
          icon={<WalletIcon className='size-4' />}
          title='Total Outstanding'
          value={formatINR(metrics.totalOutstanding)}
          compactValue={metrics.totalOutstanding >= 100_000 ? formatINRCompact(metrics.totalOutstanding) : undefined}
          tooltip='Total unpaid invoice balance across records in the selected period and branch filter.'
          progressValue={metrics.outstandingShare}
          progressToneClassName='bg-chart-4'
          subtitle={`${formatPercent(metrics.outstandingShare, 1)} of total sales`}
          highlight={metrics.totalOutstanding > 0 ? 'warning' : 'default'}
          toneClassName='bg-chart-4/12 text-chart-4'
        />
        <KpiCard
          icon={<AlertCircleIcon className='size-4' />}
          title='Overdue Amount'
          value={formatINR(metrics.totalOverdue)}
          compactValue={metrics.totalOverdue >= 100_000 ? formatINRCompact(metrics.totalOverdue) : undefined}
          tooltip='Portion of outstanding balance that is past its applicable due date and requires follow-up.'
          progressValue={metrics.overdueShareOfOutstanding}
          progressToneClassName='bg-destructive'
          subtitle={
            metrics.totalOutstanding > 0
              ? `${formatPercent(metrics.overdueShareOfOutstanding, 1)} of outstanding`
              : 'No overdue balance'
          }
          highlight={metrics.totalOverdue > 0 ? 'danger' : 'default'}
          toneClassName='bg-destructive/12 text-destructive'
        />
      </section>

      {/* Sales Trend & Branch-Wise Sales */}
      <div className='grid min-w-0 gap-6 lg:grid-cols-3'>
        <Card className='flex min-w-0 flex-col overflow-hidden border shadow-xs lg:col-span-2'>
          <CardHeader className='flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between'>
            <div className='flex flex-col gap-1'>
              <CardTitle className='text-base font-semibold'>Sales Trend</CardTitle>
              <CardDescription>Daily billed sales value across {periodLabel}</CardDescription>
            </div>
            {metrics.orders > 0 && (
              <Badge variant='secondary' className='w-fit gap-1 rounded-md font-medium tabular-nums'>
                <TrendingUpIcon className='size-3' aria-hidden='true' />
                <span>{formatINR(metrics.totalSales)} total</span>
              </Badge>
            )}
          </CardHeader>
          <CardContent className='flex flex-1 flex-col justify-center'>
            {trendData.length > 0 ? (
              <ChartContainer config={trendChartConfig} className='aspect-auto h-68 w-full min-w-0'>
                <BarChart data={trendData} margin={{ left: 4, right: 12, top: 24, bottom: 4 }}>
                  <CartesianGrid vertical={false} strokeDasharray='3 3' />
                  <XAxis dataKey='date' tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={60}
                    tickFormatter={val => formatINRAxis(Number(val))}
                  />
                  <ChartTooltip
                    cursor={{ fill: 'var(--muted)', opacity: 0.4 }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null

                      const pt = payload[0].payload as TrendPoint

                      return (
                        <div className='bg-popover text-popover-foreground border-border min-w-44 rounded-lg border p-2.5 text-xs shadow-md'>
                          <div className='mb-1.5 font-semibold'>{pt.fullDate}</div>
                          <div className='flex flex-col gap-1 tabular-nums'>
                            <div className='flex justify-between gap-4'>
                              <span className='text-muted-foreground'>Sales</span>
                              <span className='font-semibold'>{formatINR(pt.amount)}</span>
                            </div>
                            <div className='flex justify-between gap-4'>
                              <span className='text-muted-foreground'>Orders</span>
                              <span className='font-medium'>{pt.orders}</span>
                            </div>
                          </div>
                        </div>
                      )
                    }}
                  />
                  <Bar
                    dataKey='amount'
                    fill='var(--color-amount)'
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey='amount'
                      position='top'
                      formatter={(val: unknown) => formatINRCompact(Number(val))}
                      className='fill-muted-foreground hidden text-[10px] font-medium sm:block'
                    />
                  </Bar>
                </BarChart>
              </ChartContainer>
            ) : (
              <div className='text-muted-foreground flex flex-col items-center justify-center gap-2 py-16 text-center'>
                <TrendingUpIcon className='size-8 opacity-40' aria-hidden='true' />
                <p className='text-sm font-medium'>
                  {loading ? 'Loading live ERPNext invoices...' : 'No sales activity in this reporting window'}
                </p>
                <p className='max-w-xs text-xs'>
                  {dateValidation.error ?? 'Choose a different date range or reset filters to view daily trends.'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <BranchSalesCard
          data={branchBreakdown}
          totalSales={periodTotalSales}
          selectedBranch={branchFilter}
          onSelectBranch={setBranchFilter}
          periodLabel={periodLabel}
        />
      </div>

      {/* Outstanding Ageing Analytics */}
      <AgeingAnalyticsCard
        data={ageingData}
        totalOutstanding={metrics.totalOutstanding}
        selectedBucket={selectedAgeingBucket}
        onSelectBucket={setSelectedAgeingBucket}
        onFilterCustomersByBucket={handleFilterCustomersByBucket}
        asOfDate={referenceDate}
      />

      {/* Customer Wise Sales & Outstanding Table */}
      <CustomerSalesTable
        rows={customerRows}
        branches={branches}
        branchFilter={branchFilter}
        onBranchChange={setBranchFilter}
        ageingFilter={selectedAgeingBucket}
        onClearAgeingFilter={() => setSelectedAgeingBucket(null)}
        onSelectCustomer={setSelectedCustomer}
        exportDateIso={referenceDate}
        periodLabel={periodLabel}
        isLoading={loading}
        error={error}
        onRetry={() => {
          setLoading(true)
          void loadData()
        }}
      />

      {/* Customer Detail Drawer */}
      <CustomerDetailSheet
        customer={selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
        periodLabel={periodLabel}
      />
    </div>
  )
}
