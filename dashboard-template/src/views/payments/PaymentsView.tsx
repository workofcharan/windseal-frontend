'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import { CheckCircle2Icon, ClockIcon, CreditCardIcon, PlusIcon, SearchIcon } from 'lucide-react'
import { toast } from 'sonner'

import { useWindsealSession } from '@/components/WindsealSessionProvider'
import { CsvExportButton } from '@/components/shared/CsvExportButton'
import { KpiCard } from '@/components/shared/KpiCard'
import { OwnershipBadge } from '@/components/shared/OwnershipBanner'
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
import { type PaymentEntryRow, formatDate, formatINR, shortBranchLabel, windsealApi } from '@/lib/windseal-api'

export function PaymentsView() {
  const { branches, isEntityWritable } = useWindsealSession()
  const writable = isEntityWritable('Payment Entry')
  const [payments, setPayments] = useState<PaymentEntryRow[]>([])
  const [branchFilter, setBranchFilter] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [party, setParty] = useState('')
  const [amount, setAmount] = useState('')
  const [branch, setBranch] = useState('')
  const [mode, setMode] = useState('Bank Draft')
  const [refNo, setRefNo] = useState('')

  const loadPayments = useCallback(async () => {
    try {
      const res = await windsealApi.listPaymentEntries({
        page: 1,
        page_size: 100,
        branch: branchFilter === 'all' ? undefined : branchFilter,
        search: search || undefined
      })

      setPayments(res.data ?? [])
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load payments')
    }
  }, [branchFilter, search])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadPayments()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadPayments])

  const stats = useMemo(
    () => ({
      collected: payments.reduce((a, p) => a + Number(p.paid_amount || 0), 0),
      submitted: payments.filter(p => p.status === 'Submitted').length,
      drafts: payments.filter(p => p.status === 'Draft').length
    }),
    [payments]
  )

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    const amt = Number(amount)

    if (!party.trim() || !amt || amt <= 0) {
      toast.error('Please enter a valid customer name and positive amount.')

      return
    }

    setSubmitting(true)

    try {
      await windsealApi.createPaymentEntry({
        payment_type: 'Receive',
        party_type: 'Customer',
        party: party.trim(),
        paid_amount: amt,
        mode_of_payment: mode,
        reference_no: refNo.trim() || undefined,
        ws_dispatch_branch: branch || undefined
      })
      toast.success(`Recorded ${formatINR(amt)} payment from ${party.trim()}`)
      setParty('')
      setAmount('')
      setRefNo('')
      setOpen(false)
      await loadPayments()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create Payment Entry')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <div className='flex items-center gap-2'>
            <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Payments</h1>
            <OwnershipBadge entityType='Payment Entry' />
          </div>
          <p className='text-muted-foreground text-sm'>Live Payment Entry collections across Windseal branches.</p>
        </div>

        <div className='flex items-center gap-2'>
          <CsvExportButton
            filename='windseal-payments.csv'
            headers={['ID', 'Party', 'Type', 'Branch', 'Amount', 'Reference', 'Status', 'Date']}
            rows={payments.map(p => [
              p.name,
              p.party,
              p.payment_type,
              shortBranchLabel(p.ws_dispatch_branch),
              p.paid_amount,
              p.reference_no || '',
              p.status,
              p.posting_date
            ])}
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button disabled={!writable} />}>
              <PlusIcon data-icon='inline-start' />
              Record Payment
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Record Payment Entry</DialogTitle>
                <DialogDescription>Creates a Payment Entry in ERPNext with automatic idempotency protection.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAdd} className='flex flex-col gap-4'>
                <FieldGroup>
                  <Field>
                    <FieldLabel>Customer</FieldLabel>
                    <Input value={party} onChange={e => setParty(e.target.value)} placeholder='Deccan uPVC Fabricators' />
                  </Field>
                  <div className='grid gap-4 sm:grid-cols-2'>
                    <Field>
                      <FieldLabel>Amount (INR)</FieldLabel>
                      <Input type='number' min={1} value={amount} onChange={e => setAmount(e.target.value)} placeholder='25000' />
                    </Field>
                    <Field>
                      <FieldLabel>Mode of Payment</FieldLabel>
                      <Input value={mode} onChange={e => setMode(e.target.value)} placeholder='UPI / NEFT' />
                    </Field>
                  </div>
                  <div className='grid gap-4 sm:grid-cols-2'>
                    <Field>
                      <FieldLabel>Branch</FieldLabel>
                      <Select value={branch} onValueChange={v => v && setBranch(v)}>
                        <SelectTrigger className='w-full'><SelectValue placeholder='Select branch' /></SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {branches.map(b => (
                              <SelectItem key={b.name} value={b.name}>{b.warehouse_name}</SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field>
                      <FieldLabel>Reference No</FieldLabel>
                      <Input value={refNo} onChange={e => setRefNo(e.target.value)} placeholder='UTR / Cheque #' />
                    </Field>
                  </div>
                </FieldGroup>
                <DialogFooter>
                  <Button type='button' variant='outline' onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type='submit' disabled={submitting}>{submitting ? 'Saving...' : 'Save Payment'}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className='grid gap-4 sm:grid-cols-3'>
        <KpiCard icon={<CreditCardIcon className='size-4' />} title='Total Volume' value={formatINR(stats.collected)} />
        <KpiCard icon={<CheckCircle2Icon className='size-4' />} title='Submitted' value={String(stats.submitted)} />
        <KpiCard icon={<ClockIcon className='size-4' />} title='Drafts' value={String(stats.drafts)} />
      </div>

      <Card className='p-4'>
        <div className='mb-4 flex flex-wrap items-center gap-3'>
          <div className='relative w-64'>
            <SearchIcon className='text-muted-foreground absolute top-2.5 left-2.5 size-4' />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder='Search party or ref...' className='pl-8' />
          </div>
          <Select value={branchFilter} onValueChange={v => v && setBranchFilter(v)}>
            <SelectTrigger className='w-56'><SelectValue placeholder='All Branches' /></SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='all'>All Branches</SelectItem>
                {branches.map(b => (
                  <SelectItem key={b.name} value={b.name}>{b.warehouse_name}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Party</TableHead>
              <TableHead>Branch</TableHead>
              <TableHead>Reference</TableHead>
              <TableHead className='text-right'>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map(p => (
              <TableRow key={p.name}>
                <TableCell className='font-medium'>{p.name}</TableCell>
                <TableCell>{p.party}</TableCell>
                <TableCell>{shortBranchLabel(p.ws_dispatch_branch)}</TableCell>
                <TableCell>{p.reference_no || '—'}</TableCell>
                <TableCell className='text-right tabular-nums'>{formatINR(p.paid_amount)}</TableCell>
                <TableCell><StatusBadge value={p.status} /></TableCell>
                <TableCell>{formatDate(p.posting_date)}</TableCell>
              </TableRow>
            ))}
            {payments.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className='text-muted-foreground py-8 text-center text-sm'>No payment entries found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
