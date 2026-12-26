'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import { AlertTriangleIcon, BoxesIcon, CheckCircle2Icon, IndianRupeeIcon, PlusIcon, SearchIcon } from 'lucide-react'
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
import { type BinStockRow, type CatalogItemRow, formatINR, windsealApi } from '@/lib/windseal-api'

interface MergedStockRow {
  item_code: string
  item_name: string
  item_group: string
  actual_qty: number
  valuation_rate: number
  status: 'In Stock' | 'Low Stock' | 'Out of Stock'
}

export function BranchInventoryView({ branch }: { branch: string }) {
  const { resolveBranch, isEntityWritable } = useWindsealSession()
  const info = resolveBranch(branch)
  const warehouse = info?.name || branch
  const itemWritable = isEntityWritable('Item')

  const [bins, setBins] = useState<BinStockRow[]>([])
  const [catalog, setCatalog] = useState<CatalogItemRow[]>([])
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [itemCode, setItemCode] = useState('')
  const [itemName, setItemName] = useState('')
  const [itemGroup, setItemGroup] = useState('Rollers & Wheels')
  const [rate, setRate] = useState('')

  const loadStock = useCallback(async () => {
    try {
      const [binRes, catRes] = await Promise.all([
        windsealApi.branchStock({ page: 1, page_size: 100, warehouse }),
        windsealApi.listCatalog({ page: 1, page_size: 100 })
      ])

      setBins(binRes.data ?? [])
      setCatalog(catRes.data ?? [])
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load branch inventory')
    }
  }, [warehouse])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadStock()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadStock])

  const merged = useMemo<MergedStockRow[]>(() => {
    const catMap = new Map(catalog.map(c => [c.item_code, c]))

    return bins.map(b => {
      const meta = catMap.get(b.item_code)
      const qty = Number(b.actual_qty || 0)
      const status: MergedStockRow['status'] = qty <= 0 ? 'Out of Stock' : qty <= 10 ? 'Low Stock' : 'In Stock'

      return {
        item_code: b.item_code,
        item_name: meta?.item_name || b.item_code,
        item_group: meta?.item_group || 'Hardware',
        actual_qty: qty,
        valuation_rate: Number(b.valuation_rate || meta?.standard_rate || 0),
        status
      }
    })
  }, [bins, catalog])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()

    if (!q) return merged

    return merged.filter(
      r =>
        r.item_code.toLowerCase().includes(q) ||
        r.item_name.toLowerCase().includes(q) ||
        r.item_group.toLowerCase().includes(q)
    )
  }, [merged, search])

  const stats = useMemo(
    () => ({
      totalSkus: merged.length,
      inStock: merged.filter(i => i.status === 'In Stock').length,
      attention: merged.filter(i => i.status !== 'In Stock').length,
      totalValue: merged.reduce((a, i) => a + i.actual_qty * i.valuation_rate, 0)
    }),
    [merged]
  )

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!itemCode.trim() || !itemName.trim()) {
      toast.error('Item code and name are required.')

      return
    }

    try {
      await windsealApi.upsertItem({
        item_code: itemCode.trim(),
        item_name: itemName.trim(),
        item_group: itemGroup,
        standard_rate: Number(rate) || 0
      })
      toast.success(`Saved item ${itemCode.trim()}`)
      setItemCode('')
      setItemName('')
      setRate('')
      setOpen(false)
      await loadStock()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save item')
    }
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <div className='flex items-center gap-2'>
            <Badge variant='secondary'>{info?.city || 'Branch'}</Badge>
            <OwnershipBadge entityType='Item' />
          </div>
          <h1 className='text-foreground text-2xl font-semibold tracking-tight'>
            {info?.warehouse_name || branch} — Inventory
          </h1>
          <p className='text-muted-foreground text-sm'>Live stock levels and valuation for {warehouse}.</p>
        </div>

        <div className='flex items-center gap-2'>
          <CsvExportButton
            filename={`windseal-${branch}-inventory.csv`}
            headers={['SKU', 'Name', 'Category', 'Qty', 'Rate', 'Value', 'Status']}
            rows={filtered.map(r => [r.item_code, r.item_name, r.item_group, r.actual_qty, r.valuation_rate, r.actual_qty * r.valuation_rate, r.status])}
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button disabled={!itemWritable} />}>
              <PlusIcon data-icon='inline-start' />
              Add SKU
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Hardware SKU</DialogTitle>
                <DialogDescription>Requires ERPNext ownership on Item.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddItem} className='flex flex-col gap-4'>
                <FieldGroup>
                  <Field><FieldLabel>Item Code</FieldLabel><Input value={itemCode} onChange={e => setItemCode(e.target.value)} /></Field>
                  <Field><FieldLabel>Item Name</FieldLabel><Input value={itemName} onChange={e => setItemName(e.target.value)} /></Field>
                  <Field><FieldLabel>Category</FieldLabel><Input value={itemGroup} onChange={e => setItemGroup(e.target.value)} /></Field>
                  <Field><FieldLabel>Standard Rate (INR)</FieldLabel><Input type='number' value={rate} onChange={e => setRate(e.target.value)} /></Field>
                </FieldGroup>
                <DialogFooter>
                  <Button type='button' variant='outline' onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type='submit'>Save SKU</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className='grid gap-4 sm:grid-cols-4'>
        <KpiCard icon={<BoxesIcon className='size-4' />} title='Stocked SKUs' value={String(stats.totalSkus)} />
        <KpiCard icon={<CheckCircle2Icon className='size-4' />} title='Healthy Stock' value={String(stats.inStock)} />
        <KpiCard icon={<AlertTriangleIcon className='size-4' />} title='Low / Out' value={String(stats.attention)} />
        <KpiCard icon={<IndianRupeeIcon className='size-4' />} title='Stock Value' value={formatINR(stats.totalValue)} />
      </div>

      <Card className='p-4'>
        <div className='mb-4 flex items-center gap-3'>
          <div className='relative w-64'>
            <SearchIcon className='text-muted-foreground absolute top-2.5 left-2.5 size-4' />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder='Search SKU or name...' className='pl-8' />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Item Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className='text-right'>Qty</TableHead>
              <TableHead className='text-right'>Unit Value</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(r => (
              <TableRow key={r.item_code}>
                <TableCell className='font-mono text-xs font-medium'>{r.item_code}</TableCell>
                <TableCell>{r.item_name}</TableCell>
                <TableCell>{r.item_group}</TableCell>
                <TableCell className='text-right tabular-nums'>{r.actual_qty}</TableCell>
                <TableCell className='text-right tabular-nums'>{formatINR(r.valuation_rate)}</TableCell>
                <TableCell><StatusBadge value={r.status} /></TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className='text-muted-foreground py-8 text-center text-sm'>No stock bins found for this branch.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
