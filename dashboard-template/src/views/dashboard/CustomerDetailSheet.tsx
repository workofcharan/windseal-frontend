'use client'

import Link from 'next/link'

import { ArrowUpRightIcon, Building2Icon, MailIcon, PhoneIcon, UserIcon } from 'lucide-react'

import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { BRANCH_MAP, formatINR } from '@/data/windseal-data'
import { type CustomerSummaryRow, formatDisplayDate } from '@/lib/analytics'
import { cn } from '@/lib/utils'

type CustomerDetailSheetProps = {
  customer: CustomerSummaryRow | null
  onClose: () => void
  periodLabel: string
}

export function CustomerDetailSheet({ customer, onClose, periodLabel }: CustomerDetailSheetProps) {
  return (
    <Sheet open={!!customer} onOpenChange={open => !open && onClose()}>
      <SheetContent className='flex w-full flex-col gap-0 overflow-y-auto sm:max-w-xl'>
        {customer && (
          <>
            <SheetHeader className='border-border border-b pb-4'>
              <div className='flex flex-wrap items-center gap-2'>
                <StatusBadge value={customer.paymentStatus} />
                {customer.crmRecord && (
                  <span className='text-muted-foreground text-xs font-medium'>{customer.crmRecord.id}</span>
                )}
              </div>
              <SheetTitle className='text-xl font-semibold'>{customer.customer}</SheetTitle>
              <SheetDescription>
                {BRANCH_MAP[customer.branch].label} ({customer.branchCity}) · Period: {periodLabel}
              </SheetDescription>
            </SheetHeader>

            <div className='flex flex-1 flex-col gap-5 p-4 sm:p-5'>
              <div className='grid grid-cols-2 gap-3'>
                <div className='bg-muted/40 border-border flex flex-col gap-1 rounded-lg border p-3'>
                  <span className='text-muted-foreground text-xs'>Total Sales</span>
                  <span className='text-foreground text-base font-semibold tabular-nums'>
                    {formatINR(customer.sales)}
                  </span>
                </div>
                <div className='bg-muted/40 border-border flex flex-col gap-1 rounded-lg border p-3'>
                  <span className='text-muted-foreground text-xs'>Total Paid</span>
                  <span className='text-success-foreground dark:text-success-solid text-base font-semibold tabular-nums'>
                    {formatINR(customer.totalPaid)}
                  </span>
                </div>
                <div className='bg-muted/40 border-border flex flex-col gap-1 rounded-lg border p-3'>
                  <span className='text-muted-foreground text-xs'>Outstanding</span>
                  <span className='text-foreground text-base font-semibold tabular-nums'>
                    {formatINR(customer.outstanding)}
                  </span>
                </div>
                <div
                  className={cn(
                    'flex flex-col gap-1 rounded-lg border p-3',
                    customer.overdue > 0 ? 'border-destructive/40 bg-destructive/5' : 'bg-muted/40 border-border'
                  )}
                >
                  <span className='text-muted-foreground text-xs'>Overdue</span>
                  <span
                    className={cn(
                      'text-base font-semibold tabular-nums',
                      customer.overdue > 0 ? 'text-destructive' : 'text-foreground'
                    )}
                  >
                    {formatINR(customer.overdue)}
                  </span>
                </div>
              </div>

              {customer.crmRecord && (
                <>
                  <Separator />
                  <div className='flex flex-col gap-2.5 text-sm'>
                    <h3 className='text-foreground text-xs font-semibold tracking-wide uppercase'>Account Details</h3>
                    <div className='grid gap-2 sm:grid-cols-2'>
                      <div className='flex items-center gap-2'>
                        <UserIcon className='text-muted-foreground size-4 shrink-0' aria-hidden='true' />
                        <span className='truncate'>{customer.crmRecord.name}</span>
                      </div>
                      <div className='flex items-center gap-2'>
                        <Building2Icon className='text-muted-foreground size-4 shrink-0' aria-hidden='true' />
                        <span className='truncate'>Owner: {customer.crmRecord.owner}</span>
                      </div>
                      <div className='flex items-center gap-2'>
                        <MailIcon className='text-muted-foreground size-4 shrink-0' aria-hidden='true' />
                        <a
                          href={`mailto:${customer.crmRecord.email}`}
                          className='text-primary truncate hover:underline'
                        >
                          {customer.crmRecord.email}
                        </a>
                      </div>
                      <div className='flex items-center gap-2'>
                        <PhoneIcon className='text-muted-foreground size-4 shrink-0' aria-hidden='true' />
                        <span className='tabular-nums'>{customer.crmRecord.phone}</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <Separator />

              <div className='flex flex-col gap-2.5'>
                <div className='flex items-center justify-between'>
                  <h3 className='text-foreground text-xs font-semibold tracking-wide uppercase'>
                    Transactions in Period ({customer.invoices.length})
                  </h3>
                  {customer.maxAgeDays > 0 && (
                    <span
                      className={cn(
                        'text-xs font-medium tabular-nums',
                        customer.maxAgeDays > 90 ? 'text-destructive' : 'text-muted-foreground'
                      )}
                    >
                      Max age: {customer.maxAgeDays} days
                    </span>
                  )}
                </div>

                <div className='overflow-hidden rounded-md border'>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className='pl-3'>ID</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead className='text-right'>Amount</TableHead>
                        <TableHead className='pr-3 text-right'>Balance</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customer.invoices.map(inv => (
                        <TableRow key={inv.id}>
                          <TableCell className='pl-3 font-medium tabular-nums'>{inv.id}</TableCell>
                          <TableCell>{inv.type}</TableCell>
                          <TableCell className='text-muted-foreground tabular-nums'>
                            {formatDisplayDate(inv.balanceDate)}
                          </TableCell>
                          <TableCell className='text-right tabular-nums'>{formatINR(inv.amount)}</TableCell>
                          <TableCell
                            className={cn(
                              'pr-3 text-right font-medium tabular-nums',
                              inv.overdue > 0 && 'text-destructive'
                            )}
                          >
                            {formatINR(inv.outstanding)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>

            <SheetFooter className='border-border flex-row flex-wrap gap-2 border-t p-4'>
              <Button
                variant='outline'
                className='flex-1'
                render={<Link href={`/branches/${customer.branch}/sales`} />}
              >
                <span>Branch Sales</span>
                <ArrowUpRightIcon data-icon='inline-end' />
              </Button>
              <Button className='flex-1' render={<Link href='/crm/customers' />}>
                <span>Open CRM Directory</span>
                <ArrowUpRightIcon data-icon='inline-end' />
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
