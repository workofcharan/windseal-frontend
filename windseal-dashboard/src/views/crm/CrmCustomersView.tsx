'use client'

import { useMemo, useState } from 'react'

import { AlertCircleIcon, EyeIcon, PlusIcon, SearchIcon, UserCheckIcon, UsersIcon, WalletIcon } from 'lucide-react'
import { toast } from 'sonner'

import { CsvExportButton } from '@/components/shared/CsvExportButton'
import { KpiCard } from '@/components/shared/KpiCard'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  BRANCH_MAP,
  BRANCHES,
  type BranchSlug,
  CUSTOMERS_SEED,
  type CustomerRecord,
  type CustomerStatus,
  formatDate,
  formatINR
} from '@/data/windseal-data'

export function CrmCustomersView() {
  const [customers, setCustomers] = useState<CustomerRecord[]>(CUSTOMERS_SEED)
  const [branchFilter, setBranchFilter] = useState<'all' | BranchSlug>('all')
  const [statusFilter, setStatusFilter] = useState<'All' | CustomerStatus>('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<CustomerRecord | null>(null)
  const [open, setOpen] = useState(false)

  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [branch, setBranch] = useState<BranchSlug>('branch-1')
  const [status, setStatus] = useState<CustomerStatus>('Customer')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()

    return customers.filter(
      c =>
        (branchFilter === 'all' || c.branch === branchFilter) &&
        (statusFilter === 'All' || c.status === statusFilter) &&
        (!q ||
          c.name.toLowerCase().includes(q) ||
          c.company.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.owner.toLowerCase().includes(q))
    )
  }, [customers, branchFilter, statusFilter, search])

  const stats = useMemo(
    () => ({
      total: customers.length,
      active: customers.filter(c => c.status === 'Customer').length,
      outstanding: customers.reduce((a, c) => a + c.outstanding, 0),
      overdue: customers.reduce((a, c) => a + c.overdue, 0)
    }),
    [customers]
  )

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim() || !company.trim() || !email.trim()) {
      toast.error('Please enter contact name, company, and email.')

      return
    }

    const next: CustomerRecord = {
      id: `CUS-${Math.floor(500 + Math.random() * 499)}`,
      branch,
      name: name.trim(),
      company: company.trim(),
      email: email.trim(),
      phone: phone.trim() || '9800000000',
      owner: BRANCH_MAP[branch].manager,
      status,
      totalOrders: 0,
      totalSales: 0,
      outstanding: 0,
      overdue: 0,
      lastInvoiceDate: '2026-10-24'
    }

    setCustomers(prev => [next, ...prev])
    setName('')
    setCompany('')
    setEmail('')
    setPhone('')
    setOpen(false)
    toast.success(`Added ${next.company} to CRM`)
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <Badge variant='secondary' className='w-fit'>
            CRM
          </Badge>
          <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Customers</h1>
          <p className='text-muted-foreground text-sm'>
            Unified customer directory across all 4 Windseal branches.
          </p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <CsvExportButton
            filename='windseal-crm-customers.csv'
            headers={['ID', 'Name', 'Company', 'Branch', 'Email', 'Phone', 'Owner', 'Status', 'Total Sales', 'Outstanding', 'Overdue']}
            rows={filtered.map(c => [
              c.id,
              c.name,
              c.company,
              BRANCH_MAP[c.branch].city,
              c.email,
              c.phone,
              c.owner,
              c.status,
              c.totalSales,
              c.outstanding,
              c.overdue
            ])}
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>
              <PlusIcon data-icon='inline-start' />
              Add Customer
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add CRM Customer</DialogTitle>
                <DialogDescription>Create a centralized customer record assigned to a branch.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAdd} className='flex flex-col gap-4'>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor='crm-company'>Company</FieldLabel>
                    <Input id='crm-company' value={company} onChange={e => setCompany(e.target.value)} placeholder='Company name' required />
                  </Field>
                  <div className='grid grid-cols-2 gap-3'>
                    <Field>
                      <FieldLabel htmlFor='crm-name'>Contact Name</FieldLabel>
                      <Input id='crm-name' value={name} onChange={e => setName(e.target.value)} placeholder='Full name' required />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor='crm-phone'>Phone</FieldLabel>
                      <Input id='crm-phone' value={phone} onChange={e => setPhone(e.target.value)} placeholder='9876543210' />
                    </Field>
                  </div>
                  <Field>
                    <FieldLabel htmlFor='crm-email'>Email</FieldLabel>
                    <Input id='crm-email' type='email' value={email} onChange={e => setEmail(e.target.value)} placeholder='contact@company.com' required />
                  </Field>
                  <div className='grid grid-cols-2 gap-3'>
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
                    <Field>
                      <FieldLabel>Status</FieldLabel>
                      <Select value={status} onValueChange={v => v && setStatus(v as CustomerStatus)}>
                        <SelectTrigger className='w-full'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value='Customer'>Customer</SelectItem>
                            <SelectItem value='Qualified'>Qualified</SelectItem>
                            <SelectItem value='Prospect'>Prospect</SelectItem>
                            <SelectItem value='Inactive'>Inactive</SelectItem>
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
                  <Button type='submit'>Save Customer</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <KpiCard icon={<UsersIcon className='size-4' />} title='Total Customers' value={String(stats.total)} toneClassName='bg-chart-1/12 text-chart-1' />
        <KpiCard icon={<UserCheckIcon className='size-4' />} title='Active Customers' value={String(stats.active)} toneClassName='bg-chart-2/12 text-chart-2' />
        <KpiCard icon={<WalletIcon className='size-4' />} title='Total Outstanding' value={formatINR(stats.outstanding)} toneClassName='bg-chart-4/12 text-chart-4' />
        <KpiCard icon={<AlertCircleIcon className='size-4' />} title='Overdue Balance' value={formatINR(stats.overdue)} toneClassName='bg-destructive/12 text-destructive' />
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <div className='relative'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder='Search name, company, owner...'
            className='bg-card w-64 pl-8'
          />
        </div>
        <Select value={branchFilter} onValueChange={v => v && setBranchFilter(v as 'all' | BranchSlug)}>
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
        <Select value={statusFilter} onValueChange={v => v && setStatusFilter(v as 'All' | CustomerStatus)}>
          <SelectTrigger className='bg-card w-40'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value='All'>All Statuses</SelectItem>
              <SelectItem value='Customer'>Customer</SelectItem>
              <SelectItem value='Qualified'>Qualified</SelectItem>
              <SelectItem value='Prospect'>Prospect</SelectItem>
              <SelectItem value='Inactive'>Inactive</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <Card className='py-0'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='pl-6'>Customer</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Branch</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead className='text-right'>Total Sales</TableHead>
              <TableHead className='text-right'>Outstanding</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className='pr-6 text-right'>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length ? (
              filtered.map(c => (
                <TableRow key={c.id}>
                  <TableCell className='pl-6'>
                    <div className='flex items-center gap-3'>
                      <Avatar className='size-8'>
                        <AvatarFallback className='bg-primary/10 text-primary text-xs font-semibold'>
                          {c.name
                            .split(' ')
                            .map(p => p[0])
                            .join('')
                            .slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className='flex flex-col'>
                        <span className='font-medium'>{c.name}</span>
                        <span className='text-muted-foreground text-xs'>{c.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{c.company}</TableCell>
                  <TableCell>{BRANCH_MAP[c.branch].city}</TableCell>
                  <TableCell>{c.owner}</TableCell>
                  <TableCell className='text-right font-medium tabular-nums'>{formatINR(c.totalSales)}</TableCell>
                  <TableCell className='text-right tabular-nums'>{formatINR(c.outstanding)}</TableCell>
                  <TableCell>
                    <StatusBadge value={c.status} />
                  </TableCell>
                  <TableCell className='pr-6 text-right'>
                    <Button variant='ghost' size='icon-sm' aria-label='View customer' onClick={() => setSelected(c)}>
                      <EyeIcon />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className='text-muted-foreground h-24 text-center'>
                  No matching customers found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Sheet open={!!selected} onOpenChange={v => !v && setSelected(null)}>
        <SheetContent>
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle>{selected.company}</SheetTitle>
                <SheetDescription>
                  {selected.id} · {BRANCH_MAP[selected.branch].label} ({BRANCH_MAP[selected.branch].city})
                </SheetDescription>
              </SheetHeader>
              <div className='flex flex-col gap-4 px-4'>
                <div className='flex items-center justify-between'>
                  <span className='text-muted-foreground text-sm'>Status</span>
                  <StatusBadge value={selected.status} />
                </div>
                <Separator />
                <div className='grid grid-cols-2 gap-3 text-sm'>
                  <div className='bg-muted/50 flex flex-col gap-1 rounded-md p-3'>
                    <span className='text-muted-foreground text-xs'>Total Sales</span>
                    <span className='font-semibold tabular-nums'>{formatINR(selected.totalSales)}</span>
                  </div>
                  <div className='bg-muted/50 flex flex-col gap-1 rounded-md p-3'>
                    <span className='text-muted-foreground text-xs'>Outstanding</span>
                    <span className='font-semibold tabular-nums'>{formatINR(selected.outstanding)}</span>
                  </div>
                </div>
                <div className='flex flex-col gap-2.5 text-sm'>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Contact</span>
                    <span className='font-medium'>{selected.name}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Email</span>
                    <span className='font-medium'>{selected.email}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Phone</span>
                    <span className='font-medium tabular-nums'>{selected.phone}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Owner</span>
                    <span className='font-medium'>{selected.owner}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Orders</span>
                    <span className='font-medium tabular-nums'>{selected.totalOrders}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Overdue</span>
                    <span className='font-medium tabular-nums'>{formatINR(selected.overdue)}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Last Invoice</span>
                    <span className='font-medium'>{formatDate(selected.lastInvoiceDate)}</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
