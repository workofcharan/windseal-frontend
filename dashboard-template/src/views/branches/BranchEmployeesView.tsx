'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import { BriefcaseIcon, ClockIcon, PlusIcon, SearchIcon, UserCheckIcon, UsersIcon } from 'lucide-react'
import { toast } from 'sonner'

import { useWindsealSession } from '@/components/WindsealSessionProvider'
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { type StaffRow, formatDate, windsealApi } from '@/lib/windseal-api'

const DEPARTMENTS: StaffRow['department'][] = ['Sales', 'Inventory', 'Operations', 'Accounts', 'Support']

export function BranchEmployeesView({ branch }: { branch: string }) {
  const { resolveBranch, session } = useWindsealSession()
  const info = resolveBranch(branch)
  const warehouse = info?.name || branch

  const [employees, setEmployees] = useState<StaffRow[]>([])
  const [deptFilter, setDeptFilter] = useState<'All' | StaffRow['department']>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | StaffRow['status']>('All')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [department, setDepartment] = useState<StaffRow['department']>('Sales')
  const [roleTitle, setRoleTitle] = useState('')

  const loadStaff = useCallback(async () => {
    try {
      const res = await windsealApi.listStaff({
        page: 1,
        page_size: 100,
        branch: warehouse,
        department: deptFilter === 'All' ? undefined : deptFilter,
        status: statusFilter === 'All' ? undefined : statusFilter,
        search: search || undefined
      })

      setEmployees(res.data ?? [])
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load branch staff')
    }
  }, [warehouse, deptFilter, statusFilter, search])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadStaff()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadStaff])

  const stats = useMemo(
    () => ({
      total: employees.length,
      active: employees.filter(e => e.status === 'Active').length,
      onLeave: employees.filter(e => e.status === 'On Leave').length,
      departments: new Set(employees.map(e => e.department)).size
    }),
    [employees]
  )

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!fullName.trim() || !email.trim() || !roleTitle.trim()) {
      toast.error('Please fill name, email, and role.')

      return
    }

    try {
      await windsealApi.upsertStaff({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        branch: warehouse,
        department,
        role_title: roleTitle.trim(),
        status: 'Active'
      })
      toast.success(`Added ${fullName.trim()} to ${info?.warehouse_name || warehouse}`)
      setFullName('')
      setEmail('')
      setPhone('')
      setRoleTitle('')
      setOpen(false)
      await loadStaff()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save staff member')
    }
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <Badge variant='secondary' className='w-fit'>{info?.city || 'Branch'}</Badge>
          <h1 className='text-foreground text-2xl font-semibold tracking-tight'>
            {info?.warehouse_name || branch} — Staff
          </h1>
          <p className='text-muted-foreground text-sm'>Managed via Windseal Branch Staff DocType.</p>
        </div>

        <div className='flex items-center gap-2'>
          <CsvExportButton
            filename={`windseal-${branch}-staff.csv`}
            headers={['ID', 'Name', 'Email', 'Phone', 'Department', 'Role', 'Status', 'Joined']}
            rows={employees.map(e => [e.name, e.full_name, e.email, e.phone || '', e.department, e.role_title, e.status, formatDate(e.joined_date)])}
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button disabled={!session?.is_admin} />}>
              <PlusIcon data-icon='inline-start' />
              Add Staff
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Branch Staff</DialogTitle>
                <DialogDescription>Creates a Windseal Branch Staff record assigned to {info?.warehouse_name || warehouse}.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAdd} className='flex flex-col gap-4'>
                <FieldGroup>
                  <Field><FieldLabel>Full Name</FieldLabel><Input value={fullName} onChange={e => setFullName(e.target.value)} /></Field>
                  <Field><FieldLabel>Email</FieldLabel><Input type='email' value={email} onChange={e => setEmail(e.target.value)} /></Field>
                  <Field><FieldLabel>Phone</FieldLabel><Input value={phone} onChange={e => setPhone(e.target.value)} /></Field>
                  <div className='grid gap-4 sm:grid-cols-2'>
                    <Field>
                      <FieldLabel>Department</FieldLabel>
                      <Select value={department} onValueChange={v => v && setDepartment(v as StaffRow['department'])}>
                        <SelectTrigger className='w-full'><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field><FieldLabel>Role / Title</FieldLabel><Input value={roleTitle} onChange={e => setRoleTitle(e.target.value)} /></Field>
                  </div>
                </FieldGroup>
                <DialogFooter>
                  <Button type='button' variant='outline' onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type='submit'>Save Staff</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className='grid gap-4 sm:grid-cols-4'>
        <KpiCard icon={<UsersIcon className='size-4' />} title='Total Staff' value={String(stats.total)} />
        <KpiCard icon={<UserCheckIcon className='size-4' />} title='Active' value={String(stats.active)} />
        <KpiCard icon={<ClockIcon className='size-4' />} title='On Leave' value={String(stats.onLeave)} />
        <KpiCard icon={<BriefcaseIcon className='size-4' />} title='Departments' value={String(stats.departments)} />
      </div>

      <Card className='p-4'>
        <div className='mb-4 flex flex-wrap items-center gap-3'>
          <div className='relative w-64'>
            <SearchIcon className='text-muted-foreground absolute top-2.5 left-2.5 size-4' />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder='Search staff...' className='pl-8' />
          </div>
          <Select value={deptFilter} onValueChange={v => v && setDeptFilter(v as typeof deptFilter)}>
            <SelectTrigger className='w-44'><SelectValue placeholder='Department' /></SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='All'>All Departments</SelectItem>
                {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={v => v && setStatusFilter(v as typeof statusFilter)}>
            <SelectTrigger className='w-36'><SelectValue placeholder='Status' /></SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='All'>All Status</SelectItem>
                <SelectItem value='Active'>Active</SelectItem>
                <SelectItem value='On Leave'>On Leave</SelectItem>
                <SelectItem value='Inactive'>Inactive</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employees.map(emp => {
              const initials = emp.full_name.split(/\s+/).map(p => p[0]).join('').slice(0, 2).toUpperCase()

              return (
                <TableRow key={emp.name}>
                  <TableCell>
                    <div className='flex items-center gap-2.5'>
                      <Avatar className='size-8'><AvatarFallback>{initials}</AvatarFallback></Avatar>
                      <div className='flex flex-col'>
                        <span className='font-medium'>{emp.full_name}</span>
                        <span className='text-muted-foreground text-xs'>{emp.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{emp.department}</TableCell>
                  <TableCell>{emp.role_title}</TableCell>
                  <TableCell>{emp.phone || '—'}</TableCell>
                  <TableCell><StatusBadge value={emp.status} /></TableCell>
                  <TableCell>{formatDate(emp.joined_date)}</TableCell>
                </TableRow>
              )
            })}
            {employees.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className='text-muted-foreground py-8 text-center text-sm'>No staff members found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
