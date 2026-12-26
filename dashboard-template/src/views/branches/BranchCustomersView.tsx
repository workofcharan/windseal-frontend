'use client'

import { useCallback, useEffect, useState } from 'react'

import { PlusIcon, SearchIcon, UsersIcon } from 'lucide-react'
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
import { type CustomerRow, windsealApi } from '@/lib/windseal-api'

export function BranchCustomersView({ branch }: { branch: string }) {
  const { resolveBranch, isEntityWritable } = useWindsealSession()
  const info = resolveBranch(branch)
  const warehouse = info?.name || branch
  const writable = isEntityWritable('Customer')

  const [customers, setCustomers] = useState<CustomerRow[]>([])
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  const loadCustomers = useCallback(async () => {
    try {
      const res = await windsealApi.listCustomers({
        page: 1,
        page_size: 100,
        branch: warehouse,
        search: search || undefined
      })

      setCustomers(res.data ?? [])
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load branch customers')
    }
  }, [warehouse, search])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCustomers()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadCustomers])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!customerName.trim()) {
      toast.error('Customer name is required.')

      return
    }

    try {
      await windsealApi.upsertCustomer({
        customer_name: customerName.trim(),
        email_id: email.trim(),
        mobile_no: phone.trim(),
        ws_preferred_branch: warehouse
      })
      toast.success(`Saved customer ${customerName.trim()}`)
      setCustomerName('')
      setEmail('')
      setPhone('')
      setOpen(false)
      await loadCustomers()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create customer')
    }
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <div className='flex items-center gap-2'>
            <Badge variant='secondary'>{info?.city || 'Branch'}</Badge>
            <OwnershipBadge entityType='Customer' />
          </div>
          <h1 className='text-foreground text-2xl font-semibold tracking-tight'>
            {info?.warehouse_name || branch} — Customers
          </h1>
          <p className='text-muted-foreground text-sm'>Customers with preferred dispatch branch {warehouse}.</p>
        </div>

        <div className='flex items-center gap-2'>
          <CsvExportButton
            filename={`windseal-${branch}-customers.csv`}
            headers={['Customer', 'Segment', 'Territory', 'Credit Tier', 'Email', 'Phone']}
            rows={customers.map(c => [c.customer_name, c.customer_group, c.territory, c.ws_credit_tier || 'Standard', c.email_id || '', c.mobile_no || ''])}
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button disabled={!writable} />}>
              <PlusIcon data-icon='inline-start' />
              Add Customer
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Branch Customer</DialogTitle>
                <DialogDescription>Requires ERPNext ownership on Customer.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAdd} className='flex flex-col gap-4'>
                <FieldGroup>
                  <Field><FieldLabel>Customer Name</FieldLabel><Input value={customerName} onChange={e => setCustomerName(e.target.value)} /></Field>
                  <Field><FieldLabel>Email</FieldLabel><Input value={email} onChange={e => setEmail(e.target.value)} /></Field>
                  <Field><FieldLabel>Phone</FieldLabel><Input value={phone} onChange={e => setPhone(e.target.value)} /></Field>
                </FieldGroup>
                <DialogFooter>
                  <Button type='button' variant='outline' onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type='submit'>Save Customer</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className='grid gap-4 sm:grid-cols-2'>
        <KpiCard icon={<UsersIcon className='size-4' />} title='Assigned Customers' value={String(customers.length)} />
      </div>

      <Card className='p-4'>
        <div className='mb-4 flex items-center gap-3'>
          <div className='relative w-64'>
            <SearchIcon className='text-muted-foreground absolute top-2.5 left-2.5 size-4' />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder='Search customers...' className='pl-8' />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Group</TableHead>
              <TableHead>Territory</TableHead>
              <TableHead>Tier</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Sync</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map(c => (
              <TableRow key={c.name}>
                <TableCell className='font-medium'>{c.customer_name}</TableCell>
                <TableCell>{c.customer_group}</TableCell>
                <TableCell>{c.territory}</TableCell>
                <TableCell>{c.ws_credit_tier || 'Standard'}</TableCell>
                <TableCell>{c.mobile_no || '—'}</TableCell>
                <TableCell><StatusBadge value={c.sync_state || 'Synced'} /></TableCell>
              </TableRow>
            ))}
            {customers.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className='text-muted-foreground py-8 text-center text-sm'>No customers assigned to this branch.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
