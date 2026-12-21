'use client'

import { useMemo, useState } from 'react'

import { IndianRupeeIcon, PlusIcon, SearchIcon, UserCheckIcon, UsersIcon, WalletIcon } from 'lucide-react'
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
  CUSTOMERS_SEED,
  type CustomerRecord,
  type CustomerStatus,
  formatDate,
  formatINR
} from '@/data/windseal-data'

export function BranchCustomersView({ branch }: { branch: BranchSlug }) {
  const info = BRANCH_MAP[branch]
  const [customers, setCustomers] = useState<CustomerRecord[]>(() => CUSTOMERS_SEED.filter(c => c.branch === branch))
  const [statusFilter, setStatusFilter] = useState<'All' | CustomerStatus>('All')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)

  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState<CustomerStatus>('Customer')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()

    return customers.filter(
      c =>
        (statusFilter === 'All' || c.status === statusFilter) &&
        (!q ||
          c.name.toLowerCase().includes(q) ||
          c.company.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q))
    )
  }, [customers, statusFilter, search])

  const stats = useMemo(
    () => ({
      total: customers.length,
      active: customers.filter(c => c.status === 'Customer').length,
      totalSales: customers.reduce((a, c) => a + c.totalSales, 0),
      outstanding: customers.reduce((a, c) => a + c.outstanding, 0)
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
      owner: info.manager,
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
    toast.success(`Added ${next.company} to ${info.city}`)
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <Badge variant='secondary' className='w-fit'>
            {info.label} · {info.city}
          </Badge>
          <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Customers</h1>
          <p className='text-muted-foreground text-sm'>Manage customer accounts and open balances for {info.city}.</p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <CsvExportButton
            filename={`${branch}-customers.csv`}
            headers={['Name', 'Company', 'Email', 'Phone', 'Owner', 'Status', 'Orders', 'Total Sales', 'Outstanding']}
            rows={filtered.map(c => [c.name, c.company, c.email, c.phone, c.owner, c.status, c.totalOrders, c.totalSales, c.outstanding])}
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>
              <PlusIcon data-icon='inline-start' />
              Add Customer
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Customer</DialogTitle>
                <DialogDescription>Add a customer or prospect to {info.label} ({info.city}).</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAdd} className='flex flex-col gap-4'>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor='bc-company'>Company</FieldLabel>
                    <Input id='bc-company' value={company} onChange={e => setCompany(e.target.value)} placeholder='Company name' required />
                  </Field>
                  <div className='grid grid-cols-2 gap-3'>
                    <Field>
                      <FieldLabel htmlFor='bc-name'>Contact Name</FieldLabel>
                      <Input id='bc-name' value={name} onChange={e => setName(e.target.value)} placeholder='Full name' required />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor='bc-phone'>Phone</FieldLabel>
                      <Input id='bc-phone' value={phone} onChange={e => setPhone(e.target.value)} placeholder='9876543210' />
                    </Field>
                  </div>
                  <div className='grid grid-cols-2 gap-3'>
                    <Field>
                      <FieldLabel htmlFor='bc-email'>Email</FieldLabel>
                      <Input id='bc-email' type='email' value={email} onChange={e => setEmail(e.target.value)} placeholder='contact@company.com' required />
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
        <KpiCard icon={<UsersIcon className='size-4' />} title='Customers' value={String(stats.total)} toneClassName='bg-chart-1/12 text-chart-1' />
        <KpiCard icon={<UserCheckIcon className='size-4' />} title='Active Accounts' value={String(stats.active)} toneClassName='bg-chart-2/12 text-chart-2' />
        <KpiCard icon={<IndianRupeeIcon className='size-4' />} title='Total Sales' value={formatINR(stats.totalSales)} toneClassName='bg-chart-3/12 text-chart-3' />
        <KpiCard icon={<WalletIcon className='size-4' />} title='Outstanding' value={formatINR(stats.outstanding)} toneClassName='bg-chart-4/12 text-chart-4' />
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <div className='relative'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder='Search contact or company...'
            className='bg-card w-64 pl-8'
          />
        </div>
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
              <TableHead>Phone</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead className='text-right'>Total Sales</TableHead>
              <TableHead className='text-right'>Outstanding</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className='pr-6'>Last Invoice</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length ? (
              filtered.map(c => (
                <TableRow key={c.id}>
                  <TableCell className='pl-6'>
                    <div className='flex flex-col'>
                      <span className='font-medium'>{c.name}</span>
                      <span className='text-muted-foreground text-xs'>{c.email}</span>
                    </div>
                  </TableCell>
                  <TableCell>{c.company}</TableCell>
                  <TableCell className='tabular-nums'>{c.phone}</TableCell>
                  <TableCell>{c.owner}</TableCell>
                  <TableCell className='text-right font-medium tabular-nums'>{formatINR(c.totalSales)}</TableCell>
                  <TableCell className='text-right tabular-nums'>{formatINR(c.outstanding)}</TableCell>
                  <TableCell>
                    <StatusBadge value={c.status} />
                  </TableCell>
                  <TableCell className='pr-6 text-muted-foreground'>{formatDate(c.lastInvoiceDate)}</TableCell>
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
    </div>
  )
}
