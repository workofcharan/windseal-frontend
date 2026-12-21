'use client'

import { useMemo, useState } from 'react'

import { AlertCircleIcon, CheckCircle2Icon, ClockIcon, CreditCardIcon, PlusIcon, SearchIcon } from 'lucide-react'
import { toast } from 'sonner'

import { CsvExportButton } from '@/components/shared/CsvExportButton'
import { KpiCard } from '@/components/shared/KpiCard'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  BRANCH_MAP,
  BRANCHES,
  type BranchSlug,
  PAYMENTS_SEED,
  type PaymentMethod,
  type PaymentRecord,
  type PaymentStatus,
  formatDate,
  formatINR
} from '@/data/windseal-data'

const PAGE_SIZE = 8

export function PaymentsView() {
  const [payments, setPayments] = useState<PaymentRecord[]>(PAYMENTS_SEED)
  const [branchFilter, setBranchFilter] = useState<'all' | BranchSlug>('all')
  const [statusFilter, setStatusFilter] = useState<'All' | PaymentStatus>('All')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(false)

  const [customer, setCustomer] = useState('')
  const [amount, setAmount] = useState('')
  const [branch, setBranch] = useState<BranchSlug>('branch-1')
  const [method, setMethod] = useState<PaymentMethod>('UPI')
  const [status, setStatus] = useState<PaymentStatus>('Paid')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()

    return payments.filter(
      p =>
        (branchFilter === 'all' || p.branch === branchFilter) &&
        (statusFilter === 'All' || p.status === statusFilter) &&
        (!q ||
          p.customer.toLowerCase().includes(q) ||
          p.reference.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q))
    )
  }, [payments, branchFilter, statusFilter, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const stats = useMemo(
    () => ({
      collected: payments.filter(p => p.status === 'Paid' || p.status === 'Partially Paid').reduce((a, p) => a + p.amount, 0),
      paidCount: payments.filter(p => p.status === 'Paid').length,
      pending: payments.filter(p => p.status === 'Pending').reduce((a, p) => a + p.amount, 0),
      failed: payments.filter(p => p.status === 'Failed').reduce((a, p) => a + p.amount, 0)
    }),
    [payments]
  )

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const amt = Number(amount)

    if (!customer.trim() || !amt || amt <= 0) {
      toast.error('Please enter a valid customer name and amount.')

      return
    }

    const prefix = method === 'UPI' ? 'UPI' : method === 'Bank Transfer' ? 'NEFT' : method === 'Card' ? 'CRD' : method === 'Cheque' ? 'CHQ' : 'CSH'

    const next: PaymentRecord = {
      id: `PAY-${Math.floor(5100 + Math.random() * 4899)}`,
      reference: `${prefix}/261024/${Math.floor(1000 + Math.random() * 8999)}`,
      branch,
      customer: customer.trim(),
      email: 'billing@customer.com',
      amount: amt,
      method,
      status,
      date: '2026-10-24'
    }

    setPayments(prev => [next, ...prev])
    setCustomer('')
    setAmount('')
    setPage(1)
    setOpen(false)
    toast.success(`Recorded ${formatINR(amt)} payment from ${next.customer}`)
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Payments</h1>
          <p className='text-muted-foreground text-sm'>Track collections, pending settlements, and payment transactions.</p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <CsvExportButton
            filename='windseal-payments.csv'
            headers={['ID', 'Reference', 'Branch', 'Customer', 'Method', 'Amount', 'Status', 'Date']}
            rows={filtered.map(p => [
              p.id,
              p.reference,
              BRANCH_MAP[p.branch].city,
              p.customer,
              p.method,
              p.amount,
              p.status,
              formatDate(p.date)
            ])}
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>
              <PlusIcon data-icon='inline-start' />
              Record Payment
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Record Payment</DialogTitle>
                <DialogDescription>Log a payment transaction against any Windseal branch.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAdd} className='flex flex-col gap-4'>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor='pay-customer'>Customer</FieldLabel>
                    <Input id='pay-customer' value={customer} onChange={e => setCustomer(e.target.value)} placeholder='Customer name' required />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor='pay-amount'>Amount (INR)</FieldLabel>
                    <Input
                      id='pay-amount'
                      type='number'
                      min='1'
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      placeholder='e.g. 50000'
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Branch</FieldLabel>
                    <Select value={branch} onValueChange={v => v && setBranch(v as BranchSlug)}>
                      <SelectTrigger className='w-full'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {BRANCHES.map(b => (
                            <SelectItem key={b.slug} value={b.slug}>
                              {b.label} ({b.city})
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <div className='grid grid-cols-2 gap-3'>
                    <Field>
                      <FieldLabel>Method</FieldLabel>
                      <Select value={method} onValueChange={v => v && setMethod(v as PaymentMethod)}>
                        <SelectTrigger className='w-full'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value='UPI'>UPI</SelectItem>
                            <SelectItem value='Bank Transfer'>Bank Transfer</SelectItem>
                            <SelectItem value='Card'>Card</SelectItem>
                            <SelectItem value='Cheque'>Cheque</SelectItem>
                            <SelectItem value='Cash'>Cash</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field>
                      <FieldLabel>Status</FieldLabel>
                      <Select value={status} onValueChange={v => v && setStatus(v as PaymentStatus)}>
                        <SelectTrigger className='w-full'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value='Paid'>Paid</SelectItem>
                            <SelectItem value='Partially Paid'>Partially Paid</SelectItem>
                            <SelectItem value='Pending'>Pending</SelectItem>
                            <SelectItem value='Failed'>Failed</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                </FieldGroup>
                <DialogFooter>
                  <Button type='button' variant='outline' onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button type='submit'>Save Payment</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <KpiCard icon={<CreditCardIcon className='size-4' />} title='Collected' value={formatINR(stats.collected)} toneClassName='bg-chart-2/12 text-chart-2' />
        <KpiCard icon={<CheckCircle2Icon className='size-4' />} title='Settled Payments' value={String(stats.paidCount)} toneClassName='bg-chart-1/12 text-chart-1' />
        <KpiCard icon={<ClockIcon className='size-4' />} title='Pending Clearing' value={formatINR(stats.pending)} toneClassName='bg-chart-4/12 text-chart-4' />
        <KpiCard icon={<AlertCircleIcon className='size-4' />} title='Failed / Bounced' value={formatINR(stats.failed)} toneClassName='bg-destructive/12 text-destructive' />
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <div className='relative'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder='Search customer or reference...'
            className='bg-card w-64 pl-8'
          />
        </div>
        <Select
          value={branchFilter}
          onValueChange={v => {
            if (v) {
              setBranchFilter(v as 'all' | BranchSlug)
              setPage(1)
            }
          }}
        >
          <SelectTrigger className='bg-card w-44'>
            <SelectValue />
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
        <Select
          value={statusFilter}
          onValueChange={v => {
            if (v) {
              setStatusFilter(v as 'All' | PaymentStatus)
              setPage(1)
            }
          }}
        >
          <SelectTrigger className='bg-card w-40'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value='All'>All Statuses</SelectItem>
              <SelectItem value='Paid'>Paid</SelectItem>
              <SelectItem value='Partially Paid'>Partially Paid</SelectItem>
              <SelectItem value='Pending'>Pending</SelectItem>
              <SelectItem value='Failed'>Failed</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <Card className='gap-0 py-0'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='pl-6'>Payment ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Branch</TableHead>
              <TableHead>Reference</TableHead>
              <TableHead>Method</TableHead>
              <TableHead className='text-right'>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className='pr-6'>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.length ? (
              paged.map(p => (
                <TableRow key={p.id}>
                  <TableCell className='pl-6 font-medium'>{p.id}</TableCell>
                  <TableCell>{p.customer}</TableCell>
                  <TableCell>{BRANCH_MAP[p.branch].city}</TableCell>
                  <TableCell className='font-mono text-xs'>{p.reference}</TableCell>
                  <TableCell>{p.method}</TableCell>
                  <TableCell className='text-right font-medium tabular-nums'>{formatINR(p.amount)}</TableCell>
                  <TableCell>
                    <StatusBadge value={p.status} />
                  </TableCell>
                  <TableCell className='pr-6 text-muted-foreground'>{formatDate(p.date)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className='text-muted-foreground h-24 text-center'>
                  No matching payments found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <div className='border-grid-line flex flex-wrap items-center justify-between gap-3 border-t px-6 py-3'>
          <p className='text-muted-foreground text-sm'>
            Showing {filtered.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0}–
            {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} transactions
          </p>
          <div className='flex items-center gap-1.5'>
            <Button variant='outline' size='sm' disabled={currentPage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>
              Previous
            </Button>
            {Array.from({ length: totalPages }, (_, idx) => {
              const num = idx + 1

              return (
                <Button key={num} variant={num === currentPage ? 'default' : 'outline'} size='sm' onClick={() => setPage(num)}>
                  {num}
                </Button>
              )
            })}
            <Button
              variant='outline'
              size='sm'
              disabled={currentPage >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
