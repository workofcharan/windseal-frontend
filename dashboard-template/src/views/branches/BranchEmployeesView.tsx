'use client'

import { useMemo, useState } from 'react'

import { BriefcaseIcon, ClockIcon, PlusIcon, SearchIcon, UserCheckIcon, UsersIcon } from 'lucide-react'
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  BRANCH_MAP,
  type BranchSlug,
  EMPLOYEES_SEED,
  type EmployeeRecord,
  type EmployeeStatus,
  formatDate
} from '@/data/windseal-data'

const DEPARTMENTS: EmployeeRecord['department'][] = ['Sales', 'Inventory', 'Operations', 'Accounts', 'Support']

export function BranchEmployeesView({ branch }: { branch: BranchSlug }) {
  const info = BRANCH_MAP[branch]
  const [employees, setEmployees] = useState<EmployeeRecord[]>(() => EMPLOYEES_SEED.filter(e => e.branch === branch))
  const [deptFilter, setDeptFilter] = useState<'All' | EmployeeRecord['department']>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | EmployeeStatus>('All')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [department, setDepartment] = useState<EmployeeRecord['department']>('Sales')
  const [role, setRole] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()

    return employees.filter(
      emp =>
        (deptFilter === 'All' || emp.department === deptFilter) &&
        (statusFilter === 'All' || emp.status === statusFilter) &&
        (!q ||
          emp.name.toLowerCase().includes(q) ||
          emp.email.toLowerCase().includes(q) ||
          emp.role.toLowerCase().includes(q))
    )
  }, [employees, deptFilter, statusFilter, search])

  const stats = useMemo(
    () => ({
      total: employees.length,
      active: employees.filter(e => e.status === 'Active').length,
      onLeave: employees.filter(e => e.status === 'On Leave').length,
      departments: new Set(employees.map(e => e.department)).size
    }),
    [employees]
  )

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim() || !email.trim() || !role.trim()) {
      toast.error('Please fill name, email, and role.')

      return
    }

    const initials = name
      .trim()
      .split(/\s+/)
      .map(part => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

    const next: EmployeeRecord = {
      id: `EMP-${Math.floor(200 + Math.random() * 799)}`,
      branch,
      name: name.trim(),
      initials,
      email: email.trim(),
      phone: phone.trim() || '+91 98000 00000',
      department,
      role: role.trim(),
      joinedDate: '2026-10-24',
      status: 'Active'
    }

    setEmployees(prev => [next, ...prev])
    setName('')
    setEmail('')
    setPhone('')
    setRole('')
    setOpen(false)
    toast.success(`Added ${next.name} to ${info.city}`)
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <Badge variant='secondary' className='w-fit'>
            {info.label} · {info.city}
          </Badge>
          <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Employees</h1>
          <p className='text-muted-foreground text-sm'>Team directory, roles, and attendance status for {info.city}.</p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <CsvExportButton
            filename={`${branch}-employees.csv`}
            headers={['ID', 'Name', 'Email', 'Phone', 'Department', 'Role', 'Status', 'Joined']}
            rows={filtered.map(e => [e.id, e.name, e.email, e.phone, e.department, e.role, e.status, formatDate(e.joinedDate)])}
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>
              <PlusIcon data-icon='inline-start' />
              Add Employee
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Employee</DialogTitle>
                <DialogDescription>Register a new team member in {info.label} ({info.city}).</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAdd} className='flex flex-col gap-4'>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor='emp-name'>Full Name</FieldLabel>
                    <Input id='emp-name' value={name} onChange={e => setName(e.target.value)} placeholder='Employee name' required />
                  </Field>
                  <div className='grid grid-cols-2 gap-3'>
                    <Field>
                      <FieldLabel htmlFor='emp-email'>Email</FieldLabel>
                      <Input
                        id='emp-email'
                        type='email'
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder='name@windseal.com'
                        required
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor='emp-phone'>Phone</FieldLabel>
                      <Input
                        id='emp-phone'
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder='+91 98765 43210'
                      />
                    </Field>
                  </div>
                  <div className='grid grid-cols-2 gap-3'>
                    <Field>
                      <FieldLabel>Department</FieldLabel>
                      <Select value={department} onValueChange={v => v && setDepartment(v as EmployeeRecord['department'])}>
                        <SelectTrigger className='w-full'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {DEPARTMENTS.map(d => (
                              <SelectItem key={d} value={d}>
                                {d}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor='emp-role'>Role</FieldLabel>
                      <Input id='emp-role' value={role} onChange={e => setRole(e.target.value)} placeholder='Sales Executive' required />
                    </Field>
                  </div>
                </FieldGroup>
                <DialogFooter>
                  <Button type='button' variant='outline' onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button type='submit'>Save Employee</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <KpiCard icon={<UsersIcon className='size-4' />} title='Total Employees' value={String(stats.total)} toneClassName='bg-chart-1/12 text-chart-1' />
        <KpiCard icon={<UserCheckIcon className='size-4' />} title='Active' value={String(stats.active)} toneClassName='bg-chart-2/12 text-chart-2' />
        <KpiCard icon={<ClockIcon className='size-4' />} title='On Leave' value={String(stats.onLeave)} toneClassName='bg-chart-4/12 text-chart-4' />
        <KpiCard icon={<BriefcaseIcon className='size-4' />} title='Departments' value={String(stats.departments)} toneClassName='bg-chart-3/12 text-chart-3' />
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <div className='relative'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder='Search name, email, or role...'
            className='bg-card w-64 pl-8'
          />
        </div>
        <Select value={deptFilter} onValueChange={v => v && setDeptFilter(v as 'All' | EmployeeRecord['department'])}>
          <SelectTrigger className='bg-card w-44'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value='All'>All Departments</SelectItem>
              {DEPARTMENTS.map(d => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={v => v && setStatusFilter(v as 'All' | EmployeeStatus)}>
          <SelectTrigger className='bg-card w-36'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value='All'>All Statuses</SelectItem>
              <SelectItem value='Active'>Active</SelectItem>
              <SelectItem value='On Leave'>On Leave</SelectItem>
              <SelectItem value='Inactive'>Inactive</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <Card className='py-0'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='pl-6'>Employee</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className='pr-6'>Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length ? (
              filtered.map(emp => (
                <TableRow key={emp.id}>
                  <TableCell className='pl-6'>
                    <div className='flex items-center gap-3'>
                      <Avatar className='size-9'>
                        <AvatarFallback className='bg-primary/10 text-primary text-xs font-semibold'>
                          {emp.initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className='flex flex-col'>
                        <span className='font-medium'>{emp.name}</span>
                        <span className='text-muted-foreground text-xs'>{emp.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className='tabular-nums'>{emp.phone}</TableCell>
                  <TableCell>{emp.department}</TableCell>
                  <TableCell>{emp.role}</TableCell>
                  <TableCell>
                    <StatusBadge value={emp.status} />
                  </TableCell>
                  <TableCell className='pr-6 text-muted-foreground'>{formatDate(emp.joinedDate)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className='text-muted-foreground h-24 text-center'>
                  No matching employees found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
