'use client'

import { useMemo, useState } from 'react'

import { AlertCircleIcon, CheckCircle2Icon, IndianRupeeIcon, PlusIcon, SearchIcon, WalletIcon } from 'lucide-react'
import { toast } from 'sonner'

import { CsvExportButton } from '@/components/shared/CsvExportButton'
import { KpiCard } from '@/components/shared/KpiCard'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Badge } from '@/components/ui/badge'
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  BRANCH_MAP,
  type BranchSlug,
  SALES_SEED,
  type SaleRecord,
  type SaleRecordType,
  type SaleStatus,
  formatDate,
  formatINR
} from '@/data/windseal-data'

export function BranchSalesView({ branch }: { branch: BranchSlug }) {
  const info = BRANCH_MAP[branch]
  const [records, setRecords] = useState<SaleRecord[]>(() => SALES_SEED.filter(s => s.branch === branch))
  const [tab, setTab] = useState<'All' | SaleRecordType>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | SaleStatus>('All')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)

  const [customer, setCustomer] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState<SaleRecordType>('Sale')
  const [status, setStatus] = useState<SaleStatus>('Paid')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()

    return records.filter(
      r =>
        (tab === 'All' || r.type === tab) &&
        (statusFilter === 'All' || r.status === statusFilter) &&
        (!q || r.customer.toLowerCase().includes(q) || r.id.toLowerCase().includes(q))
    )
  }, [records, tab, statusFilter, search])

  const stats = useMemo(() => {
    const salesOnly = records.filter(r => r.type !== 'Quotation')

    return {
      total: salesOnly.reduce((a, r) => a + r.amount, 0),
      collected: salesOnly.reduce((a, r) => a + (r.amount - r.outstanding), 0),
      outstanding: salesOnly.reduce((a, r) => a + r.outstanding, 0),
      overdue: salesOnly.reduce((a, r) => a + r.overdue, 0)
    }
  }, [records])

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const amt = Number(amount)

    if (!customer.trim() || !amt || amt <= 0) {
      toast.error('Enter a valid customer name and amount.')

      return
    }

    const outstanding = status === 'Paid' ? 0 : amt
    const overdue = status === 'Overdue' ? amt : 0
    const today = '2026-10-24'

    const next: SaleRecord = {
      id: `SL-${Math.floor(1000 + Math.random() * 8999)}`,
      branch,
      customer: customer.trim(),
      amount: amt,
      outstanding,
      overdue,
      status,
      type,
      date: today,
      balanceDate: today,
      ageBucket: '0-30 Days'
    }

    setRecords(prev => [next, ...prev])
    setCustomer('')
    setAmount('')
    setOpen(false)
    toast.success(`Added ${type} for ${next.customer}`)
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <Badge variant='secondary' className='w-fit'>
            {info.label} · {info.city}
          </Badge>
          <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Sales</h1>
          <p className='text-muted-foreground text-sm'>Manage sales, quotations, invoices, and collections for {info.city}.</p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <CsvExportButton
            filename={`${branch}-sales.csv`}
            headers={['ID', 'Customer', 'Type', 'Amount', 'Outstanding', 'Overdue', 'Status', 'Date']}
            rows={filtered.map(r => [r.id, r.customer, r.type, r.amount, r.outstanding, r.overdue, r.status, formatDate(r.date)])}
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>
              <PlusIcon data-icon='inline-start' />
              New Record
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Sale Record</DialogTitle>
                <DialogDescription>
                  Create a new sale, quotation, invoice, or payment entry for {info.label} ({info.city}).
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAdd} className='flex flex-col gap-4'>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor='sale-customer'>Customer</FieldLabel>
                    <Input
                      id='sale-customer'
                      value={customer}
                      onChange={e => setCustomer(e.target.value)}
                      placeholder='Customer or company name'
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor='sale-amount'>Amount (INR)</FieldLabel>
                    <Input
                      id='sale-amount'
                      type='number'
                      min='1'
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      placeholder='e.g. 85000'
                      required
                    />
                  </Field>
                  <div className='grid grid-cols-2 gap-3'>
                    <Field>
                      <FieldLabel>Type</FieldLabel>
                      <Select value={type} onValueChange={v => v && setType(v as SaleRecordType)}>
                        <SelectTrigger className='w-full'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value='Sale'>Sale</SelectItem>
                            <SelectItem value='Quotation'>Quotation</SelectItem>
                            <SelectItem value='Invoice'>Invoice</SelectItem>
                            <SelectItem value='Payment'>Payment</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field>
                      <FieldLabel>Status</FieldLabel>
                      <Select value={status} onValueChange={v => v && setStatus(v as SaleStatus)}>
                        <SelectTrigger className='w-full'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value='Paid'>Paid</SelectItem>
                            <SelectItem value='Partially Paid'>Partially Paid</SelectItem>
                            <SelectItem value='Pending'>Pending</SelectItem>
                            <SelectItem value='Overdue'>Overdue</SelectItem>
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
                  <Button type='submit'>Save Record</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <KpiCard
          icon={<IndianRupeeIcon className='size-4' />}
          title='Total Sales'
          value={formatINR(stats.total)}
          toneClassName='bg-chart-1/12 text-chart-1'
        />
        <KpiCard
          icon={<CheckCircle2Icon className='size-4' />}
          title='Collected'
          value={formatINR(stats.collected)}
          toneClassName='bg-chart-2/12 text-chart-2'
        />
        <KpiCard
          icon={<WalletIcon className='size-4' />}
          title='Outstanding'
          value={formatINR(stats.outstanding)}
          toneClassName='bg-chart-4/12 text-chart-4'
        />
        <KpiCard
          icon={<AlertCircleIcon className='size-4' />}
          title='Overdue'
          value={formatINR(stats.overdue)}
          toneClassName='bg-destructive/12 text-destructive'
        />
      </div>

      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Tabs value={tab} onValueChange={v => setTab(v as 'All' | SaleRecordType)}>
          <TabsList>
            <TabsTrigger value='All'>All</TabsTrigger>
            <TabsTrigger value='Sale'>Sales</TabsTrigger>
            <TabsTrigger value='Quotation'>Quotations</TabsTrigger>
            <TabsTrigger value='Invoice'>Invoices</TabsTrigger>
            <TabsTrigger value='Payment'>Payments</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className='flex flex-wrap items-center gap-2'>
          <div className='relative'>
            <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder='Search customer or ID...'
              className='bg-card w-56 pl-8'
            />
          </div>
          <Select value={statusFilter} onValueChange={v => v && setStatusFilter(v as 'All' | SaleStatus)}>
            <SelectTrigger className='bg-card w-40'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='All'>All Statuses</SelectItem>
                <SelectItem value='Paid'>Paid</SelectItem>
                <SelectItem value='Partially Paid'>Partially Paid</SelectItem>
                <SelectItem value='Pending'>Pending</SelectItem>
                <SelectItem value='Overdue'>Overdue</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className='py-0'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='pl-6'>ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className='text-right'>Amount</TableHead>
              <TableHead className='text-right'>Outstanding</TableHead>
              <TableHead className='text-right'>Overdue</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className='pr-6'>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length ? (
              filtered.map(r => (
                <TableRow key={r.id}>
                  <TableCell className='pl-6 font-medium'>{r.id}</TableCell>
                  <TableCell>{r.customer}</TableCell>
                  <TableCell>{r.type}</TableCell>
                  <TableCell className='text-right font-medium tabular-nums'>{formatINR(r.amount)}</TableCell>
                  <TableCell className='text-right tabular-nums'>{formatINR(r.outstanding)}</TableCell>
                  <TableCell className='text-right tabular-nums'>{formatINR(r.overdue)}</TableCell>
                  <TableCell>
                    <StatusBadge value={r.status} />
                  </TableCell>
                  <TableCell className='pr-6 text-muted-foreground'>{formatDate(r.date)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className='text-muted-foreground h-24 text-center'>
                  No matching sales records found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
