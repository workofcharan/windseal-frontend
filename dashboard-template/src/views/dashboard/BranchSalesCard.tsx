'use client'

import { Building2Icon } from 'lucide-react'
import { Cell, Label, Pie, PieChart } from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/chart'
import { type BranchSlug, formatINR } from '@/data/windseal-data'
import { type BranchBreakdownItem, formatINRCompact, formatPercent } from '@/lib/analytics'
import { cn } from '@/lib/utils'

const branchChartConfig = {
  sales: { label: 'Sales' },
  'branch-1': { label: 'Hyderabad', color: 'var(--chart-1)' },
  'branch-2': { label: 'Bengaluru', color: 'var(--chart-2)' },
  'branch-3': { label: 'Kolkata', color: 'var(--chart-3)' },
  'branch-4': { label: 'Others', color: 'var(--chart-4)' }
} satisfies ChartConfig

type BranchSalesCardProps = {
  data: BranchBreakdownItem[]
  totalSales: number
  selectedBranch: 'all' | BranchSlug
  onSelectBranch: (branch: 'all' | BranchSlug) => void
  periodLabel: string
}

export function BranchSalesCard({
  data,
  totalSales,
  selectedBranch,
  onSelectBranch,
  periodLabel
}: BranchSalesCardProps) {
  const hasData = totalSales > 0
  const activeItem = selectedBranch === 'all' ? null : data.find(d => d.slug === selectedBranch)

  return (
    <Card className='flex h-full min-w-0 flex-col overflow-hidden border shadow-xs'>
      <CardHeader className='flex flex-row items-start justify-between gap-2 space-y-0'>
        <div className='flex flex-col gap-1'>
          <CardTitle className='text-base font-semibold'>Branch-Wise Sales</CardTitle>
          <CardDescription>Revenue share for {periodLabel}</CardDescription>
        </div>
        {selectedBranch !== 'all' && (
          <button
            type='button'
            onClick={() => onSelectBranch('all')}
            className='text-primary hover:underline focus-visible:ring-ring rounded-sm text-xs font-medium focus-visible:ring-2 focus-visible:outline-none'
          >
            Show all
          </button>
        )}
      </CardHeader>

      <CardContent className='flex flex-1 flex-col justify-between gap-4'>
        {hasData ? (
          <>
            <ChartContainer config={branchChartConfig} className='mx-auto aspect-auto h-48 w-full max-w-64 min-w-0'>
              <PieChart>
                <ChartTooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null

                    const item = payload[0].payload as BranchBreakdownItem

                    return (
                      <div className='bg-popover text-popover-foreground border-border min-w-44 rounded-lg border p-2.5 text-xs shadow-md'>
                        <div className='mb-1.5 flex items-center gap-2 font-semibold'>
                          <span
                            className='size-2.5 shrink-0 rounded-full'
                            style={{ backgroundColor: item.fill }}
                            aria-hidden='true'
                          />
                          <span>
                            {item.city} ({item.label})
                          </span>
                        </div>
                        <div className='flex flex-col gap-1 tabular-nums'>
                          <div className='flex justify-between gap-4'>
                            <span className='text-muted-foreground'>Sales</span>
                            <span className='font-semibold'>{formatINR(item.sales)}</span>
                          </div>
                          <div className='flex justify-between gap-4'>
                            <span className='text-muted-foreground'>Share</span>
                            <span className='font-medium'>{formatPercent(item.percentage, 1)}</span>
                          </div>
                          <div className='flex justify-between gap-4'>
                            <span className='text-muted-foreground'>Orders</span>
                            <span className='font-medium'>{item.orders}</span>
                          </div>
                          <div className='flex justify-between gap-4'>
                            <span className='text-muted-foreground'>Outstanding</span>
                            <span className='font-medium'>{formatINR(item.outstanding)}</span>
                          </div>
                        </div>
                      </div>
                    )
                  }}
                />
                <Pie
                  data={data}
                  dataKey='sales'
                  nameKey='city'
                  innerRadius={56}
                  outerRadius={80}
                  paddingAngle={2}
                  stroke='var(--card)'
                  strokeWidth={2}
                  isAnimationActive={false}
                  onClick={(_, index: number) => {
                    const entry = data[index]

                    if (entry) {
                      onSelectBranch(selectedBranch === entry.slug ? 'all' : entry.slug)
                    }
                  }}
                >
                  {data.map(entry => {
                    const dimmed = selectedBranch !== 'all' && selectedBranch !== entry.slug

                    return (
                      <Cell
                        key={entry.slug}
                        fill={entry.fill}
                        fillOpacity={dimmed ? 0.25 : 1}
                        className='cursor-pointer transition-opacity'
                      />
                    )
                  })}
                  <Label
                    content={({ viewBox }) => {
                      if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                        const labelAmount = activeItem ? activeItem.sales : totalSales
                        const labelText = activeItem ? activeItem.city : 'Total Sales'

                        return (
                          <text x={viewBox.cx} y={viewBox.cy} textAnchor='middle' dominantBaseline='middle'>
                            <tspan
                              x={viewBox.cx}
                              y={(viewBox.cy || 0) - 7}
                              className='fill-foreground text-base font-semibold tabular-nums'
                            >
                              {formatINRCompact(labelAmount)}
                            </tspan>
                            <tspan
                              x={viewBox.cx}
                              y={(viewBox.cy || 0) + 12}
                              className='fill-muted-foreground text-[11px]'
                            >
                              {labelText}
                            </tspan>
                          </text>
                        )
                      }
                    }}
                  />
                </Pie>
              </PieChart>
            </ChartContainer>

            <ul className='flex flex-col gap-2' aria-label='Branch revenue breakdown sorted by sales'>
              {data.map(b => {
                const isSelected = selectedBranch === b.slug
                const isDimmed = selectedBranch !== 'all' && !isSelected

                return (
                  <li key={b.slug}>
                    <button
                      type='button'
                      onClick={() => onSelectBranch(isSelected ? 'all' : b.slug)}
                      aria-pressed={isSelected}
                      className={cn(
                        'hover:bg-muted/60 focus-visible:ring-ring flex w-full flex-col gap-1.5 rounded-md border px-3 py-2 text-left transition-all focus-visible:ring-2 focus-visible:outline-none',
                        isSelected && 'border-primary bg-primary/5',
                        isDimmed && 'opacity-60'
                      )}
                    >
                      <div className='flex items-center justify-between gap-2 text-xs'>
                        <span className='flex min-w-0 items-center gap-2'>
                          <span
                            className='size-2.5 shrink-0 rounded-full'
                            style={{ backgroundColor: b.fill }}
                            aria-hidden='true'
                          />
                          <span className='text-foreground truncate font-medium'>{b.city}</span>
                          <span className='text-muted-foreground hidden shrink-0 sm:inline'>({b.label})</span>
                        </span>
                        <div className='flex shrink-0 items-baseline gap-2 tabular-nums'>
                          <span className='text-foreground font-semibold'>{formatINR(b.sales)}</span>
                          <span className='text-muted-foreground w-11 text-right text-[11px] font-medium'>
                            {formatPercent(b.percentage, 1)}
                          </span>
                        </div>
                      </div>
                      <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
                        <div
                          className='h-full rounded-full transition-all duration-300'
                          style={{ width: `${Math.min(100, b.percentage)}%`, backgroundColor: b.fill }}
                        />
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        ) : (
          <div className='text-muted-foreground flex flex-1 flex-col items-center justify-center gap-2 py-12 text-center'>
            <Building2Icon className='size-8 opacity-40' aria-hidden='true' />
            <p className='text-sm font-medium'>No branch sales in this period</p>
            <p className='max-w-52 text-xs'>Try selecting a wider date range or resetting filters.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
