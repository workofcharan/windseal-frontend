'use client'

import { useMemo, useState } from 'react'

import {
  AlertCircleIcon,
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  SearchIcon,
  XIcon
} from 'lucide-react'

import { CsvExportButton } from '@/components/shared/CsvExportButton'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  type AgeingBucket,
  type BranchSlug,
  type CustomerPaymentStatus,
  type CustomerSummaryRow,
  type OutstandingFilter,
  computeCustomerTotals,
  formatDisplayDate
} from '@/lib/analytics'
import { cn } from '@/lib/utils'
import { type WindsealBranch, formatINR } from '@/lib/windseal-api'

type SortField = 'customer' | 'branchCity' | 'sales' | 'totalPaid' | 'outstanding' | 'overdue' | 'paymentStatus' | 'lastDate'
type SortDir = 'asc' | 'desc'

const PAYMENT_STATUS_ORDER: Record<CustomerPaymentStatus, number> = {
  Overdue: 0,
  Outstanding: 1,
  'Partially Paid': 2,
  Paid: 3
}

type CustomerSalesTableProps = {
  rows: CustomerSummaryRow[]
  branches: WindsealBranch[]
  branchFilter: 'all' | BranchSlug
  onBranchChange: (branch: 'all' | BranchSlug) => void
  ageingFilter: AgeingBucket | null
  onClearAgeingFilter: () => void
  onSelectCustomer: (row: CustomerSummaryRow) => void
  exportDateIso: string
  periodLabel: string
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
}

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50]

const STATUS_ITEMS: Record<string, string> = {
  all: 'All Statuses',
  Paid: 'Paid',
  'Partially Paid': 'Partially Paid',
  Outstanding: 'Outstanding',
  Overdue: 'Overdue'
}

const OUTSTANDING_ITEMS: Record<string, string> = {
  all: 'All Balances',
  has_outstanding: 'Has Outstanding',
  overdue_only: 'Overdue Only',
  over_1l: 'Outstanding > ₹1L',
  settled: 'Fully Paid (₹0)'
}

const PAGE_SIZE_ITEMS: Record<string, string> = Object.fromEntries(
  PAGE_SIZE_OPTIONS.map(size => [String(size), String(size)])
)

function SortableHead({
  field,
  label,
  sortField,
  sortDir,
  onSort,
  align = 'left',
  className
}: {
  field: SortField
  label: string
  sortField: SortField
  sortDir: SortDir
  onSort: (field: SortField) => void
  align?: 'left' | 'right'
  className?: string
}) {
  const icon =
    sortField !== field ? (
      <ArrowUpDownIcon className='text-muted-foreground/60 size-3.5 shrink-0' aria-hidden='true' />
    ) : sortDir === 'asc' ? (
      <ArrowUpIcon className='text-primary size-3.5 shrink-0' aria-hidden='true' />
    ) : (
      <ArrowDownIcon className='text-primary size-3.5 shrink-0' aria-hidden='true' />
    )

  return (
    <TableHead
      className={cn(align === 'right' && 'text-right', className)}
      aria-sort={sortField === field ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      <button
        type='button'
        onClick={() => onSort(field)}
        className={cn(
          'hover:text-foreground focus-visible:ring-ring inline-flex items-center gap-1 rounded-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none',
          align === 'right' && 'ml-auto flex-row-reverse'
        )}
      >
        <span>{label}</span>
        {icon}
      </button>
    </TableHead>
  )
}

export function CustomerSalesTable({
  rows,
  branches,
  branchFilter,
  onBranchChange,
  ageingFilter,
  onClearAgeingFilter,
  onSelectCustomer,
  exportDateIso,
  periodLabel,
  isLoading = false,
  error = null,
  onRetry
}: CustomerSalesTableProps) {
  const branchItems: Record<string, string> = {
    all: 'All Branches',
    ...Object.fromEntries(branches.map(b => [b.slug, `${b.warehouse_name} (${b.city || b.warehouse_name})`]))
  }

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | CustomerPaymentStatus>('all')
  const [outstandingFilter, setOutstandingFilter] = useState<OutstandingFilter>('all')
  const [sortField, setSortField] = useState<SortField>('sales')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const handleSort = (field: SortField) => {
    setPage(1)

    if (sortField === field) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir(field === 'customer' || field === 'branchCity' ? 'asc' : 'desc')
    }
  }

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase()

    const filtered = rows.filter(row => {
      if (ageingFilter && !row.ageingBuckets.includes(ageingFilter)) return false
      if (statusFilter !== 'all' && row.paymentStatus !== statusFilter) return false

      if (outstandingFilter === 'has_outstanding' && row.outstanding <= 0) return false
      if (outstandingFilter === 'overdue_only' && row.overdue <= 0) return false
      if (outstandingFilter === 'over_1l' && row.outstanding <= 100_000) return false
      if (outstandingFilter === 'settled' && row.outstanding > 0) return false

      if (q) {
        const hay = [
          row.customer,
          row.branchCity,
          row.crmRecord?.name ?? '',
          row.crmRecord?.email ?? '',
          row.crmRecord?.owner ?? ''
        ]
          .join(' ')
          .toLowerCase()

        if (!hay.includes(q)) return false
      }

      return true
    })

    return [...filtered].sort((a, b) => {
      let cmp = 0

      switch (sortField) {
        case 'customer':
          cmp = a.customer.localeCompare(b.customer)
          break
        case 'branchCity':
          cmp = a.branchCity.localeCompare(b.branchCity)
          break
        case 'sales':
          cmp = a.sales - b.sales
          break
        case 'totalPaid':
          cmp = a.totalPaid - b.totalPaid
          break
        case 'outstanding':
          cmp = a.outstanding - b.outstanding
          break
        case 'overdue':
          cmp = a.overdue - b.overdue
          break
        case 'paymentStatus':
          cmp = PAYMENT_STATUS_ORDER[a.paymentStatus] - PAYMENT_STATUS_ORDER[b.paymentStatus]
          break
        case 'lastDate':
          cmp = a.lastDate.localeCompare(b.lastDate)
          break
      }

      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [rows, ageingFilter, statusFilter, outstandingFilter, search, sortField, sortDir])

  const totals = useMemo(() => computeCustomerTotals(filteredAndSorted), [filteredAndSorted])

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginatedRows = filteredAndSorted.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const hasTableFilters =
    search.trim().length > 0 ||
    statusFilter !== 'all' ||
    outstandingFilter !== 'all' ||
    ageingFilter !== null

  const clearTableFilters = () => {
    setSearch('')
    setStatusFilter('all')
    setOutstandingFilter('all')
    onClearAgeingFilter()
    setPage(1)
  }

  const overdueOnlyActive = outstandingFilter === 'overdue_only'

  return (
    <Card className='min-w-0 gap-4 overflow-hidden border shadow-xs' id='customer-sales-table'>
      <CardHeader className='flex flex-col gap-4 space-y-0'>
        <div className='flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
          <div className='flex flex-col gap-1'>
            <div className='flex flex-wrap items-center gap-2'>
              <CardTitle className='text-base font-semibold'>Customer Wise Sales &amp; Outstanding</CardTitle>
              <Badge variant='secondary' className='rounded-md font-normal tabular-nums'>
                {filteredAndSorted.length} {filteredAndSorted.length === 1 ? 'customer' : 'customers'}
              </Badge>
            </div>
            <CardDescription>
              Reporting period: {periodLabel}. Click any customer row to view contact info and itemized invoices.
            </CardDescription>
          </div>

          <div className='flex flex-wrap items-center gap-2'>
            <CsvExportButton
              filename={`windseal_customer_report_${exportDateIso}.csv`}
              headers={[
                'Customer Name',
                'Branch',
                'Orders',
                'Total Sales',
                'Total Paid',
                'Outstanding',
                'Overdue',
                'Payment Status',
                'Last Transaction'
              ]}
              rows={filteredAndSorted.map(r => [
                r.customer,
                r.branchCity,
                r.orders,
                formatINR(r.sales),
                formatINR(r.totalPaid),
                formatINR(r.outstanding),
                formatINR(r.overdue),
                r.paymentStatus,
                formatDisplayDate(r.lastDate)
              ])}
              summaryRow={[
                `TOTAL (${filteredAndSorted.length} customers)`,
                branchFilter === 'all' ? 'All Branches' : branches.find(b => b.slug === branchFilter)?.city ?? '',
                totals.orders,
                formatINR(totals.sales),
                formatINR(totals.totalPaid),
                formatINR(totals.outstanding),
                formatINR(totals.overdue),
                '',
                ''
              ]}
            />
          </div>
        </div>

        <div className='flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center'>
          <div className='relative w-full sm:w-64'>
            <Label htmlFor='customer-table-search' className='sr-only'>
              Search customers
            </Label>
            <SearchIcon
              className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2'
              aria-hidden='true'
            />
            <Input
              id='customer-table-search'
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder='Search customer, branch, contact...'
              className='bg-background w-full pl-8'
            />
          </div>

          <Select
            items={branchItems}
            value={branchFilter}
            onValueChange={v => {
              if (v) {
                onBranchChange(v as 'all' | BranchSlug)
                setPage(1)
              }
            }}
          >
            <SelectTrigger aria-label='Filter table by branch' className='bg-background w-full sm:w-44'>
              <SelectValue placeholder='All Branches' />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='all'>All Branches</SelectItem>
                {branches.map(b => (
                  <SelectItem key={b.slug} value={b.slug}>
                    {b.warehouse_name} ({b.city || b.warehouse_name})
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          <Select
            items={STATUS_ITEMS}
            value={statusFilter}
            onValueChange={v => {
              if (v) {
                setStatusFilter(v as 'all' | CustomerPaymentStatus)
                setPage(1)
              }
            }}
          >
            <SelectTrigger aria-label='Filter by payment status' className='bg-background w-full sm:w-40'>
              <SelectValue placeholder='All Statuses' />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='all'>All Statuses</SelectItem>
                <SelectItem value='Paid'>Paid</SelectItem>
                <SelectItem value='Partially Paid'>Partially Paid</SelectItem>
                <SelectItem value='Outstanding'>Outstanding</SelectItem>
                <SelectItem value='Overdue'>Overdue</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          <Select
            items={OUTSTANDING_ITEMS}
            value={outstandingFilter}
            onValueChange={v => {
              if (v) {
                setOutstandingFilter(v as OutstandingFilter)
                setPage(1)
              }
            }}
          >
            <SelectTrigger aria-label='Filter by outstanding balance' className='bg-background w-full sm:w-44'>
              <SelectValue placeholder='All Balances' />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='all'>All Balances</SelectItem>
                <SelectItem value='has_outstanding'>Has Outstanding</SelectItem>
                <SelectItem value='overdue_only'>Overdue Only</SelectItem>
                <SelectItem value='over_1l'>Outstanding &gt; ₹1L</SelectItem>
                <SelectItem value='settled'>Fully Paid (₹0)</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          <Button
            variant={overdueOnlyActive ? 'destructive' : 'outline'}
            size='default'
            onClick={() => {
              setOutstandingFilter(prev => (prev === 'overdue_only' ? 'all' : 'overdue_only'))
              setPage(1)
            }}
            aria-pressed={overdueOnlyActive}
            className='w-full sm:w-auto'
          >
            <AlertCircleIcon data-icon='inline-start' />
            Overdue Only
          </Button>

          {ageingFilter && (
            <Badge variant='secondary' className='h-8 gap-1.5 rounded-md px-2.5 text-xs font-medium'>
              <span>Ageing: {ageingFilter}</span>
              <button
                type='button'
                onClick={onClearAgeingFilter}
                aria-label='Remove ageing bucket filter'
                className='hover:text-foreground focus-visible:ring-ring rounded-sm focus-visible:ring-2 focus-visible:outline-none'
              >
                <XIcon className='size-3.5' />
              </button>
            </Badge>
          )}

          {hasTableFilters && (
            <Button variant='ghost' size='sm' onClick={clearTableFilters} className='w-full sm:w-auto'>
              <XIcon data-icon='inline-start' />
              Clear Filters
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className='px-0 pb-0'>
        {error ? (
          <div className='flex flex-col items-center justify-center gap-3 px-6 py-12 text-center' role='alert'>
            <AlertCircleIcon className='text-destructive size-8' aria-hidden='true' />
            <div className='flex flex-col gap-1'>
              <p className='text-foreground text-sm font-semibold'>Unable to load customer data</p>
              <p className='text-muted-foreground text-xs'>{error}</p>
            </div>
            {onRetry && (
              <Button variant='outline' size='sm' onClick={onRetry}>
                Try Again
              </Button>
            )}
          </div>
        ) : isLoading ? (
          <div className='flex flex-col gap-3 px-6 py-6' aria-busy='true' aria-label='Loading customer rows'>
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton key={idx} className='h-11 w-full rounded-md' />
            ))}
          </div>
        ) : paginatedRows.length === 0 ? (
          <div className='text-muted-foreground flex flex-col items-center justify-center gap-3 px-6 py-14 text-center'>
            <SearchIcon className='size-8 opacity-40' aria-hidden='true' />
            <div className='flex flex-col gap-1'>
              <p className='text-foreground text-sm font-medium'>No matching customers found</p>
              <p className='text-xs'>
                {hasTableFilters
                  ? 'Try clearing or broadening your search and filter criteria.'
                  : 'No qualifying sales records exist in the selected reporting period.'}
              </p>
            </div>
            {hasTableFilters && (
              <Button variant='outline' size='sm' onClick={clearTableFilters}>
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile card layout (320px - 767px) */}
            <div className='divide-grid-line flex flex-col divide-y border-t md:hidden'>
              {paginatedRows.map(row => (
                <button
                  key={row.customer}
                  type='button'
                  onClick={() => onSelectCustomer(row)}
                  className='hover:bg-muted/50 focus-visible:ring-ring flex w-full flex-col gap-2.5 p-4 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset'
                >
                  <div className='flex items-start justify-between gap-2'>
                    <div className='flex min-w-0 flex-col'>
                      <span className='text-foreground truncate text-sm font-semibold'>{row.customer}</span>
                      <span className='text-muted-foreground text-xs'>
                        {row.branchCity} · {row.orders} {row.orders === 1 ? 'order' : 'orders'}
                      </span>
                    </div>
                    <StatusBadge value={row.paymentStatus} />
                  </div>

                  <div className='grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs tabular-nums'>
                    <div className='flex justify-between gap-2'>
                      <span className='text-muted-foreground'>Sales</span>
                      <span className='font-semibold'>{formatINR(row.sales)}</span>
                    </div>
                    <div className='flex justify-between gap-2'>
                      <span className='text-muted-foreground'>Paid</span>
                      <span className='font-medium'>{formatINR(row.totalPaid)}</span>
                    </div>
                    <div className='flex justify-between gap-2'>
                      <span className='text-muted-foreground'>Outstanding</span>
                      <span className='font-medium'>{formatINR(row.outstanding)}</span>
                    </div>
                    <div className='flex justify-between gap-2'>
                      <span className='text-muted-foreground'>Overdue</span>
                      <span className={cn('font-semibold', row.overdue > 0 && 'text-destructive')}>
                        {formatINR(row.overdue)}
                      </span>
                    </div>
                  </div>

                  <div className='text-muted-foreground flex items-center justify-between text-[11px]'>
                    <span>Last txn: {formatDisplayDate(row.lastDate)}</span>
                    <span className='text-primary font-medium'>View details →</span>
                  </div>
                </button>
              ))}

              <div className='bg-muted/40 flex flex-col gap-1.5 p-4 text-xs tabular-nums'>
                <div className='text-foreground font-semibold'>Filtered Totals ({filteredAndSorted.length})</div>
                <div className='grid grid-cols-2 gap-2'>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Sales</span>
                    <span className='font-semibold'>{formatINR(totals.sales)}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Paid</span>
                    <span className='font-semibold'>{formatINR(totals.totalPaid)}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Outstanding</span>
                    <span className='font-semibold'>{formatINR(totals.outstanding)}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Overdue</span>
                    <span className={cn('font-semibold', totals.overdue > 0 && 'text-destructive')}>
                      {formatINR(totals.overdue)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Desktop / Tablet data table */}
            <div className='hidden md:block'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <SortableHead field='customer' label='Customer Name' sortField={sortField} sortDir={sortDir} onSort={handleSort} className='pl-6' />
                    <SortableHead field='branchCity' label='Branch' sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                    <SortableHead field='sales' label='Total Sales' align='right' sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                    <SortableHead field='totalPaid' label='Total Paid' align='right' sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                    <SortableHead field='outstanding' label='Outstanding' align='right' sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                    <SortableHead field='overdue' label='Overdue' align='right' sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                    <SortableHead field='paymentStatus' label='Payment Status' sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                    <SortableHead field='lastDate' label='Last Transaction' sortField={sortField} sortDir={sortDir} onSort={handleSort} className='pr-6' />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedRows.map(row => (
                    <TableRow
                      key={row.customer}
                      tabIndex={0}
                      role='button'
                      aria-label={`View details for ${row.customer}`}
                      onClick={() => onSelectCustomer(row)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          onSelectCustomer(row)
                        }
                      }}
                      className='focus-visible:bg-accent/60 cursor-pointer focus-visible:outline-none'
                    >
                      <TableCell className='pl-6'>
                        <div className='flex flex-col'>
                          <span className='text-foreground font-medium'>{row.customer}</span>
                          {row.crmRecord?.name && (
                            <span className='text-muted-foreground text-xs'>
                              {row.crmRecord.name} · {row.orders} {row.orders === 1 ? 'order' : 'orders'}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{row.branchCity}</TableCell>
                      <TableCell className='text-right font-semibold tabular-nums'>{formatINR(row.sales)}</TableCell>
                      <TableCell className='text-right tabular-nums'>{formatINR(row.totalPaid)}</TableCell>
                      <TableCell className='text-right tabular-nums'>{formatINR(row.outstanding)}</TableCell>
                      <TableCell
                        className={cn('text-right font-medium tabular-nums', row.overdue > 0 && 'text-destructive')}
                      >
                        {formatINR(row.overdue)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge value={row.paymentStatus} />
                      </TableCell>
                      <TableCell className='text-muted-foreground pr-6 tabular-nums'>
                        {formatDisplayDate(row.lastDate)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableFooter>
                  <TableRow className='text-xs sm:text-sm'>
                    <TableCell className='pl-6 font-semibold'>
                      Total ({filteredAndSorted.length}{' '}
                      {filteredAndSorted.length === 1 ? 'customer' : 'customers'})
                    </TableCell>
                    <TableCell className='text-muted-foreground'>{totals.orders} orders</TableCell>
                    <TableCell className='text-right font-semibold tabular-nums'>{formatINR(totals.sales)}</TableCell>
                    <TableCell className='text-right font-semibold tabular-nums'>
                      {formatINR(totals.totalPaid)}
                    </TableCell>
                    <TableCell className='text-right font-semibold tabular-nums'>
                      {formatINR(totals.outstanding)}
                    </TableCell>
                    <TableCell
                      className={cn('text-right font-semibold tabular-nums', totals.overdue > 0 && 'text-destructive')}
                    >
                      {formatINR(totals.overdue)}
                    </TableCell>
                    <TableCell colSpan={2} className='pr-6' />
                  </TableRow>
                </TableFooter>
              </Table>
            </div>
          </>
        )}

        {/* Pagination bar */}
        {!error && !isLoading && filteredAndSorted.length > 0 && (
          <div className='border-grid-line flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6'>
            <div className='flex flex-wrap items-center gap-3 text-xs sm:text-sm'>
              <p className='text-muted-foreground tabular-nums'>
                Showing{' '}
                <span className='text-foreground font-medium'>
                  {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filteredAndSorted.length)}
                </span>{' '}
                of <span className='text-foreground font-medium'>{filteredAndSorted.length}</span>
              </p>
              <div className='flex items-center gap-1.5'>
                <Label htmlFor='customer-page-size' className='text-muted-foreground text-xs'>
                  Rows:
                </Label>
                <Select
                  items={PAGE_SIZE_ITEMS}
                  value={String(pageSize)}
                  onValueChange={v => {
                    if (v) {
                      setPageSize(Number(v))
                      setPage(1)
                    }
                  }}
                >
                  <SelectTrigger id='customer-page-size' size='sm' className='w-18'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {PAGE_SIZE_OPTIONS.map(size => (
                        <SelectItem key={size} value={String(size)}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className='flex items-center gap-1.5 self-end sm:self-auto'>
              <Button
                variant='outline'
                size='sm'
                disabled={currentPage <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                aria-label='Previous page'
              >
                <ChevronLeftIcon data-icon='inline-start' />
                <span className='hidden sm:inline'>Prev</span>
              </Button>
              <span className='text-muted-foreground px-2 text-xs font-medium tabular-nums'>
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant='outline'
                size='sm'
                disabled={currentPage >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                aria-label='Next page'
              >
                <span className='hidden sm:inline'>Next</span>
                <ChevronRightIcon data-icon='inline-end' />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
