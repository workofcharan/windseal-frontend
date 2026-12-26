'use client'

import { AlertTriangleIcon, CheckCircle2Icon, FilterIcon, XIcon } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, XAxis, YAxis } from 'recharts'

import { StatusBadge } from '@/components/shared/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/chart'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatINR } from '@/data/windseal-data'
import {
  type AgeingBucket,
  type AgeingBucketSummary,
  formatDisplayDate,
  formatINRAxis,
  formatINRCompact,
  formatPercent
} from '@/lib/analytics'
import { cn } from '@/lib/utils'

const ageingChartConfig = {
  amount: {
    label: 'Outstanding',
    color: 'var(--chart-4)'
  }
} satisfies ChartConfig

type AgeingAnalyticsCardProps = {
  data: AgeingBucketSummary[]
  totalOutstanding: number
  selectedBucket: AgeingBucket | null
  onSelectBucket: (bucket: AgeingBucket | null) => void
  onFilterCustomersByBucket: (bucket: AgeingBucket) => void
  asOfDate: string
}

export function AgeingAnalyticsCard({
  data,
  totalOutstanding,
  selectedBucket,
  onSelectBucket,
  onFilterCustomersByBucket,
  asOfDate
}: AgeingAnalyticsCardProps) {
  const activeBucketData = selectedBucket ? data.find(b => b.bucket === selectedBucket) : null
  const criticalBucket = data.find(b => b.bucket === '90+ Days')

  return (
    <Card className='min-w-0 overflow-hidden border shadow-xs'>
      <CardHeader className='flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between'>
        <div className='flex min-w-0 flex-col gap-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <CardTitle className='text-base font-semibold'>Outstanding Ageing</CardTitle>
            {criticalBucket && criticalBucket.amount > 0 && (
              <Badge
                variant='destructive'
                className='h-auto max-w-full gap-1 rounded-sm py-0.5 font-medium whitespace-normal'
              >
                <AlertTriangleIcon className='size-3' aria-hidden='true' />
                <span>
                  90+ Days: {formatINR(criticalBucket.amount)} ({formatPercent(criticalBucket.percentage, 1)})
                </span>
              </Badge>
            )}
          </div>
          <CardDescription>
            Unpaid balances only, aged from invoice due/balance date as of {formatDisplayDate(asOfDate)}. Click any
            bucket to inspect affected customers.
          </CardDescription>
        </div>

        {selectedBucket && (
          <Button variant='ghost' size='sm' onClick={() => onSelectBucket(null)} className='self-start'>
            <XIcon data-icon='inline-start' />
            Clear Selection
          </Button>
        )}
      </CardHeader>

      <CardContent className='flex flex-col gap-5'>
        {totalOutstanding > 0 ? (
          <>
            <div className='grid gap-3 sm:grid-cols-2 xl:grid-cols-4'>
              {data.map(item => {
                const isSelected = selectedBucket === item.bucket

                return (
                  <button
                    key={item.bucket}
                    type='button'
                    onClick={() => onSelectBucket(isSelected ? null : item.bucket)}
                    aria-pressed={isSelected}
                    className={cn(
                      'bg-card hover:bg-muted/40 focus-visible:ring-ring flex flex-col gap-2 rounded-lg border p-3 text-left transition-all focus-visible:ring-2 focus-visible:outline-none',
                      item.isCritical && item.amount > 0 && 'border-destructive/40 bg-destructive/[0.03]',
                      isSelected && 'border-primary ring-primary/20 ring-2'
                    )}
                  >
                    <div className='flex items-center justify-between gap-2'>
                      <span className='flex items-center gap-1.5 text-xs font-semibold'>
                        <span
                          className='size-2.5 shrink-0 rounded-full'
                          style={{ backgroundColor: item.fill }}
                          aria-hidden='true'
                        />
                        <span>{item.bucket}</span>
                        {item.isCritical && item.amount > 0 && (
                          <AlertTriangleIcon className='text-destructive size-3.5' aria-label='Critical bucket' />
                        )}
                      </span>
                      <span
                        className={cn(
                          'text-xs font-semibold tabular-nums',
                          item.isCritical && item.amount > 0 ? 'text-destructive' : 'text-muted-foreground'
                        )}
                      >
                        {formatPercent(item.percentage, 1)}
                      </span>
                    </div>

                    <div className='flex flex-wrap items-baseline justify-between gap-1'>
                      <span className='text-foreground text-lg font-semibold tracking-tight tabular-nums'>
                        {formatINR(item.amount)}
                      </span>
                    </div>

                    <div className='text-muted-foreground flex items-center justify-between text-xs'>
                      <span>
                        {item.customerCount} {item.customerCount === 1 ? 'customer' : 'customers'} · {item.invoiceCount}{' '}
                        {item.invoiceCount === 1 ? 'invoice' : 'invoices'}
                      </span>
                    </div>

                    <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
                      <div
                        className='h-full rounded-full transition-all duration-300'
                        style={{ width: `${Math.min(100, item.percentage)}%`, backgroundColor: item.fill }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>

            <ChartContainer config={ageingChartConfig} className='aspect-auto h-60 w-full min-w-0'>
              <BarChart data={data} margin={{ left: 4, right: 12, top: 24, bottom: 4 }}>
                <CartesianGrid vertical={false} strokeDasharray='3 3' />
                <XAxis dataKey='bucket' tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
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

                    const item = payload[0].payload as AgeingBucketSummary

                    return (
                      <div className='bg-popover text-popover-foreground border-border max-w-72 rounded-lg border p-3 text-xs shadow-md'>
                        <div className='mb-1 flex items-center gap-2 font-semibold'>
                          <span
                            className='size-2.5 rounded-full'
                            style={{ backgroundColor: item.fill }}
                            aria-hidden='true'
                          />
                          <span>{item.bucket}</span>
                        </div>
                        <p className='text-muted-foreground mb-2'>{item.description}</p>
                        <div className='flex flex-col gap-1 tabular-nums'>
                          <div className='flex justify-between gap-4'>
                            <span className='text-muted-foreground'>Outstanding</span>
                            <span className='font-semibold'>{formatINR(item.amount)}</span>
                          </div>
                          <div className='flex justify-between gap-4'>
                            <span className='text-muted-foreground'>Share of Total</span>
                            <span className='font-medium'>{formatPercent(item.percentage, 1)}</span>
                          </div>
                          <div className='flex justify-between gap-4'>
                            <span className='text-muted-foreground'>Affected Customers</span>
                            <span className='font-medium'>{item.customerCount}</span>
                          </div>
                          <div className='flex justify-between gap-4'>
                            <span className='text-muted-foreground'>Open Invoices</span>
                            <span className='font-medium'>{item.invoiceCount}</span>
                          </div>
                        </div>
                        {item.customers.length > 0 && (
                          <div className='border-border mt-2 border-t pt-1.5'>
                            <span className='text-muted-foreground'>Customers: </span>
                            <span className='font-medium'>{item.customers.join(', ')}</span>
                          </div>
                        )}
                      </div>
                    )
                  }}
                />
                <Bar
                  dataKey='amount'
                  radius={[6, 6, 0, 0]}
                  maxBarSize={76}
                  isAnimationActive={false}
                  onClick={(_, index: number) => {
                    const item = data[index]

                    if (item) {
                      onSelectBucket(selectedBucket === item.bucket ? null : item.bucket)
                    }
                  }}
                >
                  {data.map(item => (
                    <Cell
                      key={item.bucket}
                      fill={item.fill}
                      fillOpacity={selectedBucket && selectedBucket !== item.bucket ? 0.35 : 1}
                      className='cursor-pointer transition-opacity'
                    />
                  ))}
                  <LabelList
                    dataKey='amount'
                    position='top'
                    formatter={(val: unknown) => {
                      const num = Number(val)

                      return num > 0 ? formatINRCompact(num) : '₹0'
                    }}
                    className='fill-foreground text-[11px] font-medium'
                  />
                </Bar>
              </BarChart>
            </ChartContainer>

            {activeBucketData && (
              <div className='border-border bg-muted/25 rounded-lg border p-3 sm:p-4'>
                <div className='mb-3 flex flex-wrap items-center justify-between gap-2'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <span
                      className='size-2.5 rounded-full'
                      style={{ backgroundColor: activeBucketData.fill }}
                      aria-hidden='true'
                    />
                    <h3 className='text-foreground text-sm font-semibold'>
                      {activeBucketData.bucket} — Affected Accounts ({activeBucketData.customerCount})
                    </h3>
                    <span className='text-muted-foreground text-xs'>
                      Total: <strong className='text-foreground tabular-nums'>{formatINR(activeBucketData.amount)}</strong>
                    </span>
                  </div>
                  <Button
                    variant='outline'
                    size='sm'
                    className='bg-card'
                    onClick={() => onFilterCustomersByBucket(activeBucketData.bucket)}
                  >
                    <FilterIcon data-icon='inline-start' />
                    Filter Customer Table
                  </Button>
                </div>

                {activeBucketData.invoices.length > 0 ? (
                  <div className='bg-card overflow-hidden rounded-md border'>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className='pl-4'>Invoice</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Branch</TableHead>
                          <TableHead>Due / Balance Date</TableHead>
                          <TableHead className='text-right'>Age (Days)</TableHead>
                          <TableHead className='text-right'>Outstanding</TableHead>
                          <TableHead className='pr-4'>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {activeBucketData.invoices.map(inv => (
                          <TableRow key={inv.id}>
                            <TableCell className='pl-4 font-medium tabular-nums'>{inv.id}</TableCell>
                            <TableCell className='font-medium'>{inv.customer}</TableCell>
                            <TableCell>{inv.branchCity}</TableCell>
                            <TableCell className='text-muted-foreground tabular-nums'>
                              {formatDisplayDate(inv.dueDate)}
                            </TableCell>
                            <TableCell
                              className={cn(
                                'text-right font-semibold tabular-nums',
                                inv.daysAged > 90 && 'text-destructive'
                              )}
                            >
                              {inv.daysAged}d
                            </TableCell>
                            <TableCell className='text-right font-semibold tabular-nums'>
                              {formatINR(inv.outstanding)}
                            </TableCell>
                            <TableCell className='pr-4'>
                              <StatusBadge value={inv.overdue > 0 ? 'Overdue' : inv.status === 'Partially Paid' ? 'Partially Paid' : 'Outstanding'} />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className='text-muted-foreground text-xs'>No open invoices in the {activeBucketData.bucket} bucket.</p>
                )}
              </div>
            )}
          </>
        ) : (
          <div className='text-muted-foreground flex flex-col items-center justify-center gap-2 py-12 text-center'>
            <CheckCircle2Icon className='text-success-solid size-8 opacity-75' aria-hidden='true' />
            <p className='text-foreground text-sm font-medium'>No outstanding receivables in this period</p>
            <p className='text-xs'>All qualifying invoices in the selected filter range are fully paid.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
