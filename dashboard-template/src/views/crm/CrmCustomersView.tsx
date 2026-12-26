'use client'

import { useCallback, useEffect, useState } from 'react'

import { EyeIcon, PlusIcon, SearchIcon, UserCheckIcon, UsersIcon } from 'lucide-react'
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
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { type CustomerRow, type LeadRow, formatDate, shortBranchLabel, windsealApi } from '@/lib/windseal-api'

export function CrmCustomersView() {
  const { branches, isEntityWritable } = useWindsealSession()
  const customerWritable = isEntityWritable('Customer')
  const [customers, setCustomers] = useState<CustomerRow[]>([])
  const [leads, setLeads] = useState<LeadRow[]>([])
  const [branchFilter, setBranchFilter] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<CustomerRow | null>(null)
  const [openLead, setOpenLead] = useState(false)
  const [openCust, setOpenCust] = useState(false)

  const [leadName, setLeadName] = useState('')
  const [leadCompany, setLeadCompany] = useState('')
  const [leadEmail, setLeadEmail] = useState('')
  const [leadPhone, setLeadPhone] = useState('')

  const [custName, setCustName] = useState('')
  const [custEmail, setCustEmail] = useState('')
  const [custPhone, setCustPhone] = useState('')
  const [custBranch, setCustBranch] = useState('')

  const loadData = useCallback(async () => {
    try {
      const [cRes, lRes] = await Promise.all([
        windsealApi.listCustomers({
          page: 1,
          page_size: 100,
          branch: branchFilter === 'all' ? undefined : branchFilter,
          search: search || undefined
        }),
        windsealApi.listLeads({ page: 1, page_size: 100, search: search || undefined })
      ])

      setCustomers(cRes.data ?? [])
      setLeads(lRes.data ?? [])
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load CRM records')
    }
  }, [branchFilter, search])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadData])

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!leadName.trim()) {
      toast.error('Lead name is required.')

      return
    }

    try {
      await windsealApi.createLead({
        lead_name: leadName.trim(),
        company_name: leadCompany.trim(),
        email_id: leadEmail.trim(),
        mobile_no: leadPhone.trim(),
        source: 'Dashboard CRM'
      })
      toast.success(`Added lead ${leadName.trim()}`)
      setLeadName('')
      setLeadCompany('')
      setLeadEmail('')
      setLeadPhone('')
      setOpenLead(false)
      await loadData()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create lead')
    }
  }

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!custName.trim()) {
      toast.error('Customer name is required.')

      return
    }

    try {
      await windsealApi.upsertCustomer({
        customer_name: custName.trim(),
        email_id: custEmail.trim(),
        mobile_no: custPhone.trim(),
        ws_preferred_branch: custBranch || undefined
      })
      toast.success(`Saved customer ${custName.trim()}`)
      setCustName('')
      setCustEmail('')
      setCustPhone('')
      setOpenCust(false)
      await loadData()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save customer')
    }
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <div className='flex items-center gap-2'>
            <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Customers &amp; Leads</h1>
            <OwnershipBadge entityType='Customer' />
          </div>
          <p className='text-muted-foreground text-sm'>ERPNext B2B fabricators, dealers, distributors, and CRM enquiries.</p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <CsvExportButton
            filename='windseal-customers.csv'
            headers={['Customer', 'Group', 'Territory', 'Branch', 'Tier', 'Email', 'Phone']}
            rows={customers.map(c => [
              c.customer_name,
              c.customer_group,
              c.territory,
              shortBranchLabel(c.ws_preferred_branch),
              c.ws_credit_tier || 'Standard',
              c.email_id || '',
              c.mobile_no || ''
            ])}
          />

          <Dialog open={openLead} onOpenChange={setOpenLead}>
            <DialogTrigger render={<Button variant='outline' />}>
              <PlusIcon data-icon='inline-start' />
              Add Lead
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New CRM Lead</DialogTitle>
                <DialogDescription>Always writable in ERPNext and triggers n8n lead alerts.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateLead} className='flex flex-col gap-4'>
                <FieldGroup>
                  <Field><FieldLabel>Contact Name</FieldLabel><Input value={leadName} onChange={e => setLeadName(e.target.value)} /></Field>
                  <Field><FieldLabel>Company</FieldLabel><Input value={leadCompany} onChange={e => setLeadCompany(e.target.value)} /></Field>
                  <Field><FieldLabel>Email</FieldLabel><Input value={leadEmail} onChange={e => setLeadEmail(e.target.value)} /></Field>
                  <Field><FieldLabel>Phone</FieldLabel><Input value={leadPhone} onChange={e => setLeadPhone(e.target.value)} /></Field>
                </FieldGroup>
                <DialogFooter>
                  <Button type='button' variant='outline' onClick={() => setOpenLead(false)}>Cancel</Button>
                  <Button type='submit'>Create Lead</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={openCust} onOpenChange={setOpenCust}>
            <DialogTrigger render={<Button disabled={!customerWritable} />}>
              <PlusIcon data-icon='inline-start' />
              Add Customer
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Customer</DialogTitle>
                <DialogDescription>Requires ERPNext ownership on Customer.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateCustomer} className='flex flex-col gap-4'>
                <FieldGroup>
                  <Field><FieldLabel>Customer Name</FieldLabel><Input value={custName} onChange={e => setCustName(e.target.value)} /></Field>
                  <Field><FieldLabel>Email</FieldLabel><Input value={custEmail} onChange={e => setCustEmail(e.target.value)} /></Field>
                  <Field><FieldLabel>Phone</FieldLabel><Input value={custPhone} onChange={e => setCustPhone(e.target.value)} /></Field>
                  <Field>
                    <FieldLabel>Preferred Branch</FieldLabel>
                    <Select value={custBranch} onValueChange={v => v && setCustBranch(v)}>
                      <SelectTrigger className='w-full'><SelectValue placeholder='Select branch' /></SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {branches.map(b => <SelectItem key={b.name} value={b.name}>{b.warehouse_name}</SelectItem>)}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                </FieldGroup>
                <DialogFooter>
                  <Button type='button' variant='outline' onClick={() => setOpenCust(false)}>Cancel</Button>
                  <Button type='submit'>Save Customer</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className='grid gap-4 sm:grid-cols-2'>
        <KpiCard icon={<UsersIcon className='size-4' />} title='Customers' value={String(customers.length)} />
        <KpiCard icon={<UserCheckIcon className='size-4' />} title='Active CRM Leads' value={String(leads.length)} />
      </div>

      <Card className='p-4'>
        <div className='mb-4 flex flex-wrap items-center gap-3'>
          <div className='relative w-64'>
            <SearchIcon className='text-muted-foreground absolute top-2.5 left-2.5 size-4' />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder='Search...' className='pl-8' />
          </div>
          <Select value={branchFilter} onValueChange={v => v && setBranchFilter(v)}>
            <SelectTrigger className='w-56'><SelectValue placeholder='All Branches' /></SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='all'>All Branches</SelectItem>
                {branches.map(b => <SelectItem key={b.name} value={b.name}>{b.warehouse_name}</SelectItem>)}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <Tabs defaultValue='customers'>
          <TabsList className='mb-4 w-fit'>
            <TabsTrigger value='customers'>Customers ({customers.length})</TabsTrigger>
            <TabsTrigger value='leads'>Leads ({leads.length})</TabsTrigger>
          </TabsList>

          <TabsContent value='customers'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Segment</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead>Sync</TableHead>
                  <TableHead className='text-right'>View</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map(c => (
                  <TableRow key={c.name}>
                    <TableCell className='font-medium'>{c.customer_name}</TableCell>
                    <TableCell>{c.customer_group}</TableCell>
                    <TableCell>{shortBranchLabel(c.ws_preferred_branch)}</TableCell>
                    <TableCell>{c.ws_credit_tier || 'Standard'}</TableCell>
                    <TableCell><StatusBadge value={c.sync_state || 'Synced'} /></TableCell>
                    <TableCell className='text-right'>
                      <Button variant='ghost' size='icon-sm' aria-label='View customer' onClick={() => setSelected(c)}>
                        <EyeIcon className='size-4' />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>

          <TabsContent value='leads'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lead</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.map(l => (
                  <TableRow key={l.name}>
                    <TableCell className='font-medium'>{l.lead_name}</TableCell>
                    <TableCell>{l.company_name || '—'}</TableCell>
                    <TableCell>{l.mobile_no || '—'}</TableCell>
                    <TableCell>{l.utm_source || l.source || '—'}</TableCell>
                    <TableCell><StatusBadge value={l.status} /></TableCell>
                    <TableCell>{formatDate(l.modified)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>
        </Tabs>
      </Card>

      <Sheet open={Boolean(selected)} onOpenChange={v => !v && setSelected(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{selected?.customer_name}</SheetTitle>
            <SheetDescription>{selected?.customer_group} · {selected?.territory}</SheetDescription>
          </SheetHeader>
          {selected && (
            <div className='mt-6 space-y-3 text-sm'>
              <div className='flex justify-between'><span className='text-muted-foreground'>Branch</span><span>{shortBranchLabel(selected.ws_preferred_branch)}</span></div>
              <div className='flex justify-between'><span className='text-muted-foreground'>GSTIN</span><span>{selected.gstin || '—'}</span></div>
              <div className='flex justify-between'><span className='text-muted-foreground'>Email</span><span>{selected.email_id || '—'}</span></div>
              <div className='flex justify-between'><span className='text-muted-foreground'>Phone</span><span>{selected.mobile_no || '—'}</span></div>
              <div className='flex justify-between'><span className='text-muted-foreground'>Credit Tier</span><span>{selected.ws_credit_tier || 'Standard'}</span></div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
