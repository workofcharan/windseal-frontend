'use client'

import { useMemo, useState } from 'react'

import { AlertTriangleIcon, BoxesIcon, CheckCircle2Icon, IndianRupeeIcon, PlusIcon, SearchIcon } from 'lucide-react'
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
import {
  BRANCH_MAP,
  type BranchSlug,
  INVENTORY_SEED,
  type InventoryItem,
  type InventoryStatus,
  formatDate,
  formatINR
} from '@/data/windseal-data'

const CATEGORIES: InventoryItem['category'][] = ['UPVC Hardware', 'Fasteners', 'Seals & Gaskets', 'Tools', 'Accessories']

export function BranchInventoryView({ branch }: { branch: BranchSlug }) {
  const info = BRANCH_MAP[branch]
  const [items, setItems] = useState<InventoryItem[]>(() => INVENTORY_SEED.filter(i => i.branch === branch))
  const [categoryFilter, setCategoryFilter] = useState<'All' | InventoryItem['category']>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | InventoryStatus>('All')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)

  const [name, setName] = useState('')
  const [sku, setSku] = useState('')
  const [category, setCategory] = useState<InventoryItem['category']>('UPVC Hardware')
  const [unitPrice, setUnitPrice] = useState('')
  const [stock, setStock] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()

    return items.filter(
      item =>
        (categoryFilter === 'All' || item.category === categoryFilter) &&
        (statusFilter === 'All' || item.status === statusFilter) &&
        (!q || item.name.toLowerCase().includes(q) || item.sku.toLowerCase().includes(q))
    )
  }, [items, categoryFilter, statusFilter, search])

  const stats = useMemo(
    () => ({
      totalSkus: items.length,
      inStock: items.filter(i => i.status === 'In Stock').length,
      attention: items.filter(i => i.status !== 'In Stock').length,
      totalValue: items.reduce((a, i) => a + i.stock * i.unitPrice, 0)
    }),
    [items]
  )

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const qty = Number(stock)
    const price = Number(unitPrice)

    if (!name.trim() || !sku.trim() || price <= 0 || qty < 0) {
      toast.error('Please fill all item fields with valid values.')

      return
    }

    const reorderLevel = 20
    const status: InventoryStatus = qty === 0 ? 'Out of Stock' : qty <= reorderLevel ? 'Low Stock' : 'In Stock'

    const next: InventoryItem = {
      id: `${branch}-INV-${Date.now()}`,
      branch,
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      category,
      unitPrice: price,
      stock: qty,
      reorderLevel,
      status,
      updatedAt: '2026-10-24'
    }

    setItems(prev => [next, ...prev])
    setName('')
    setSku('')
    setUnitPrice('')
    setStock('')
    setOpen(false)
    toast.success(`Added ${next.name} to ${info.city} inventory`)
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <Badge variant='secondary' className='w-fit'>
            {info.label} · {info.city}
          </Badge>
          <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Inventory</h1>
          <p className='text-muted-foreground text-sm'>Track stock levels, SKUs, and reorder alerts for {info.city}.</p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <CsvExportButton
            filename={`${branch}-inventory.csv`}
            headers={['SKU', 'Name', 'Category', 'Unit Price', 'Stock', 'Reorder Level', 'Value', 'Status']}
            rows={filtered.map(i => [i.sku, i.name, i.category, i.unitPrice, i.stock, i.reorderLevel, i.stock * i.unitPrice, i.status])}
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>
              <PlusIcon data-icon='inline-start' />
              Add Item
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Inventory Item</DialogTitle>
                <DialogDescription>Add a new SKU to {info.label} ({info.city}) warehouse stock.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAdd} className='flex flex-col gap-4'>
                <FieldGroup>
                  <div className='grid grid-cols-2 gap-3'>
                    <Field>
                      <FieldLabel htmlFor='inv-sku'>SKU</FieldLabel>
                      <Input id='inv-sku' value={sku} onChange={e => setSku(e.target.value)} placeholder='WS-201' required />
                    </Field>
                    <Field>
                      <FieldLabel>Category</FieldLabel>
                      <Select value={category} onValueChange={v => v && setCategory(v as InventoryItem['category'])}>
                        <SelectTrigger className='w-full'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {CATEGORIES.map(c => (
                              <SelectItem key={c} value={c}>
                                {c}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                  <Field>
                    <FieldLabel htmlFor='inv-name'>Item Name</FieldLabel>
                    <Input id='inv-name' value={name} onChange={e => setName(e.target.value)} placeholder='Product name' required />
                  </Field>
                  <div className='grid grid-cols-2 gap-3'>
                    <Field>
                      <FieldLabel htmlFor='inv-price'>Unit Price (INR)</FieldLabel>
                      <Input
                        id='inv-price'
                        type='number'
                        min='1'
                        value={unitPrice}
                        onChange={e => setUnitPrice(e.target.value)}
                        placeholder='450'
                        required
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor='inv-stock'>Opening Stock</FieldLabel>
                      <Input
                        id='inv-stock'
                        type='number'
                        min='0'
                        value={stock}
                        onChange={e => setStock(e.target.value)}
                        placeholder='50'
                        required
                      />
                    </Field>
                  </div>
                </FieldGroup>
                <DialogFooter>
                  <Button type='button' variant='outline' onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button type='submit'>Save Item</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <KpiCard icon={<BoxesIcon className='size-4' />} title='Total SKUs' value={String(stats.totalSkus)} toneClassName='bg-chart-1/12 text-chart-1' />
        <KpiCard icon={<CheckCircle2Icon className='size-4' />} title='In Stock' value={String(stats.inStock)} toneClassName='bg-chart-2/12 text-chart-2' />
        <KpiCard
          icon={<AlertTriangleIcon className='size-4' />}
          title='Low / Out of Stock'
          value={String(stats.attention)}
          toneClassName='bg-destructive/12 text-destructive'
        />
        <KpiCard
          icon={<IndianRupeeIcon className='size-4' />}
          title='Stock Value'
          value={formatINR(stats.totalValue)}
          toneClassName='bg-chart-3/12 text-chart-3'
        />
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <div className='relative'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder='Search SKU or item...'
            className='bg-card w-60 pl-8'
          />
        </div>
        <Select value={categoryFilter} onValueChange={v => v && setCategoryFilter(v as 'All' | InventoryItem['category'])}>
          <SelectTrigger className='bg-card w-44'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value='All'>All Categories</SelectItem>
              {CATEGORIES.map(c => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={v => v && setStatusFilter(v as 'All' | InventoryStatus)}>
          <SelectTrigger className='bg-card w-40'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value='All'>All Statuses</SelectItem>
              <SelectItem value='In Stock'>In Stock</SelectItem>
              <SelectItem value='Low Stock'>Low Stock</SelectItem>
              <SelectItem value='Out of Stock'>Out of Stock</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <Card className='py-0'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='pl-6'>SKU</TableHead>
              <TableHead>Item Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className='text-right'>Unit Price</TableHead>
              <TableHead className='text-right'>Stock</TableHead>
              <TableHead className='text-right'>Stock Value</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className='pr-6'>Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length ? (
              filtered.map(item => (
                <TableRow key={item.id}>
                  <TableCell className='pl-6 font-medium'>{item.sku}</TableCell>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell className='text-right tabular-nums'>{formatINR(item.unitPrice)}</TableCell>
                  <TableCell className='text-right font-medium tabular-nums'>{item.stock}</TableCell>
                  <TableCell className='text-right tabular-nums'>{formatINR(item.stock * item.unitPrice)}</TableCell>
                  <TableCell>
                    <StatusBadge value={item.status} />
                  </TableCell>
                  <TableCell className='pr-6 text-muted-foreground'>{formatDate(item.updatedAt)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className='text-muted-foreground h-24 text-center'>
                  No matching inventory items found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
