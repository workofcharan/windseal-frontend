'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import { AlertCircleIcon, IndianRupeeIcon, PlusIcon, SearchIcon, WalletIcon } from 'lucide-react'
import { toast } from 'sonner'

import { useWindsealSession } from '@/components/WindsealSessionProvider'
import { CsvExportButton } from '@/components/shared/CsvExportButton'
import { KpiCard } from '@/components/shared/KpiCard'
import { OwnershipBadge } from '@/components/shared/OwnershipBanner'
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatDate, formatINR, windsealApi } from '@/lib/windseal-api'

interface UnifiedSaleRow {
  id: string
  type: 'Invoice' | 'Sales Order' | 'Quotation'
  party: string
  amount: number
  outstanding: number
  status: string
  date: string
}

export function BranchSalesView({ branch }: { branch: string }) {
  const { resolveBranch, isEntityWritable } = useWindsealSession()
  const info = resolveBranch(branch)
  const warehouse = info?.name || branch
  const soWritable = isEntityWritable('Sales Order')

  const [rows, setRows] = useState<UnifiedSaleRow[]>([])
  const [tab, setTab] = useState<'All' | UnifiedSaleRow['type']>('All')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)

  const [customer, setCustomer] = useState('')
  const [itemCode, setItemCode] = useState('WS-RLR-ADJ-120')
  const [qty, setQty] = useState('10')
  const [rate, setRate] = useState('420')

  const [deliveryDate, setDeliveryDate] = useState(() => {
    const d = new Date()

    d.setDate(d.getDate() + 7)

    return d.toISOString().slice(0, 10)
  })

  const loadSales = useCallback(async () => {
    try {
      const [invRes, soRes, qRes] = await Promise.all([
        windsealApi.listSalesInvoices({ page: 1, page_size: 50, branch: warehouse }),
        windsealApi.listSalesOrders({ page: 1, page_size: 50, branch: warehouse }),
        windsealApi.listQuotations({ page: 1, page_size: 50, branch: warehouse })
      ])

      const unified: UnifiedSaleRow[] = [
        ...(invRes.data ?? []).map(r => ({
          id: r.name,
          type: 'Invoice' as const,
          party: r.customer,
          amount: Number(r.grand_total || 0),
          outstanding: Number(r.outstanding_amount || 0),
          status: r.status,
          date: r.posting_date
        })),
        ...(soRes.data ?? []).map(r => ({
          id: r.name,
          type: 'Sales Order' as const,
          party: r.customer,
          amount: Number(r.grand_total || 0),
          outstanding: 0,
          status: r.status,
          date: r.transaction_date
        })),
        ...(qRes.data ?? []).map(r => ({
          id: r.name,
          type: 'Quotation' as const,
          party: r.party_name,
          amount: Number(r.grand_total || 0),
          outstanding: 0,
          status: r.status,
          date: r.transaction_date
        }))
      ]

      setRows(unified)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load branch sales')
    }
  }, [warehouse])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadSales()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadSales])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()

    return rows.filter(
      r => (tab === 'All' || r.type === tab) && (!q || r.party.toLowerCase().includes(q) || r.id.toLowerCase().includes(q))
    )
  }, [rows, tab, search])

  const stats = useMemo(() => {
    const invs = rows.filter(r => r.type === 'Invoice')
    const total = invs.reduce((a, r) => a + r.amount, 0)
    const outstanding = invs.reduce((a, r) => a + r.outstanding, 0)

    return {
      total,
      collected: Math.max(0, total - outstanding),
      outstanding,
      orders: rows.filter(r => r.type === 'Sales Order').length
    }
  }, [rows])

  const handleAddOrder = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!customer.trim() || !itemCode.trim()) {
      toast.error('Customer and item code are required.')

      return
    }

    try {
      await windsealApi.createSalesOrder({
        customer: customer.trim(),
        delivery_date: deliveryDate,
        ws_dispatch_branch: warehouse,
        items: [{ item_code: itemCode.trim(), qty: Number(qty) || 1, rate: Number(rate) || 0 }]
      })
      toast.success(`Created Sales Order for ${customer.trim()}`)
      setCustomer('')
      setOpen(false)
      await loadSales()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create Sales Order')
    }
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <div className='flex items-center gap-2'>
            <Badge variant='secondary'>{info?.city || 'Branch'}</Badge>
            <OwnershipBadge entityType='Sales Invoice' />
          </div>
          <h1 className='text-foreground text-2xl font-semibold tracking-tight'>
            {info?.warehouse_name || branch} — Sales
          </h1>
          <p className='text-muted-foreground text-sm'>Manager: {info?.manager || '—'} · Invoices, Sales Orders &amp; Quotations</p>
        </div>

        <div className='flex items-center gap-2'>
          <CsvExportButton
            filename={`windseal-${branch}-sales.csv`}
            headers={['ID', 'Type', 'Customer', 'Amount', 'Outstanding', 'Status', 'Date']}
            rows={filtered.map(r => [r.id, r.type, r.party, r.amount, r.outstanding, r.status, r.date])}
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button disabled={!soWritable} />}>
              <PlusIcon data-icon='inline-start' />
              New Sales Order
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Branch Sales Order</DialogTitle>
                <DialogDescription>Dispatches from {info?.warehouse_name || warehouse}.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddOrder} className='flex flex-col gap-4'>
                <FieldGroup>
                  <Field><FieldLabel>Customer</FieldLabel><Input value={customer} onChange={e => setCustomer(e.target.value)} placeholder='Deccan uPVC Fabricators' /></Field>
                  <Field><FieldLabel>Item Code</FieldLabel><Input value={itemCode} onChange={e => setItemCode(e.target.value)} /></Field>
                  <div className='grid gap-4 sm:grid-cols-3'>
                    <Field><FieldLabel>Qty</FieldLabel><Input type='number' min={1} value={qty} onChange={e => setQty(e.target.value)} /></Field>
                    <Field><FieldLabel>Rate</FieldLabel><Input type='number' min={0} value={rate} onChange={e => setRate(e.target.value)} /></Field>
                    <Field><FieldLabel>Delivery Date</FieldLabel><Input type='date' value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} /></Field>
                  </div>
                </FieldGroup>
                <DialogFooter>
                  <Button type='button' variant='outline' onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type='submit'>Create Order</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className='grid gap-4 sm:grid-cols-4'>
        <KpiCard icon={<IndianRupeeIcon className='size-4' />} title='Invoiced' value={formatINR(stats.total)} />
        <KpiCard icon={<WalletIcon className='size-4' />} title='Collected' value={formatINR(stats.collected)} />
        <KpiCard icon={<AlertCircleIcon className='size-4' />} title='Outstanding' value={formatINR(stats.outstanding)} />
        <KpiCard icon={<IndianRupeeIcon className='size-4' />} title='Sales Orders' value={String(stats.orders)} />
      </div>

      <Card className='p-4'>
        <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
          <Tabs value={tab} onValueChange={v => setTab(v as typeof tab)}>
            <TabsList>
              <TabsTrigger value='All'>All</TabsTrigger>
              <TabsTrigger value='Invoice'>Invoices</TabsTrigger>
              <TabsTrigger value='Sales Order'>Sales Orders</TabsTrigger>
              <TabsTrigger value='Quotation'>Quotations</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className='relative w-64'>
            <SearchIcon className='text-muted-foreground absolute top-2.5 left-2.5 size-4' />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder='Search customer or doc...' className='pl-8' />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className='text-right'>Amount</TableHead>
              <TableHead className='text-right'>Outstanding</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(r => (
              <TableRow key={`${r.type}-${r.id}`}>
                <TableCell className='font-medium'>{r.id}</TableCell>
                <TableCell>{r.type}</TableCell>
                <TableCell>{r.party}</TableCell>
                <TableCell className='text-right tabular-nums'>{formatINR(r.amount)}</TableCell>
                <TableCell className='text-right tabular-nums'>{formatINR(r.outstanding)}</TableCell>
                <TableCell><StatusBadge value={r.status} /></TableCell>
                <TableCell>{formatDate(r.date)}</TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className='text-muted-foreground py-8 text-center text-sm'>No sales records for this branch yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
