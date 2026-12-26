'use client'

import { CalendarIcon, RotateCcwIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  type BranchSlug,
  DATE_PRESET_OPTIONS,
  type DatePreset,
  type DateRange,
  formatDisplayDate,
  formatRangeLabel
} from '@/lib/analytics'
import { type WindsealBranch } from '@/lib/windseal-api'

type DashboardFiltersProps = {
  branches: WindsealBranch[]
  branchFilter: 'all' | BranchSlug
  onBranchChange: (branch: 'all' | BranchSlug) => void
  datePreset: DatePreset
  onDatePresetChange: (preset: DatePreset) => void
  customFrom: string
  customTo: string
  onCustomFromChange: (value: string) => void
  onCustomToChange: (value: string) => void
  activeRange: DateRange
  maxDate: string
  dateError?: string
  hasActiveFilters: boolean
  onReset: () => void
}

const DATE_PRESET_ITEMS: Record<string, string> = Object.fromEntries(
  DATE_PRESET_OPTIONS.map(opt => [opt.value, opt.label])
)

export function DashboardFilters({
  branches,
  branchFilter,
  onBranchChange,
  datePreset,
  onDatePresetChange,
  customFrom,
  customTo,
  onCustomFromChange,
  onCustomToChange,
  activeRange,
  maxDate,
  dateError,
  hasActiveFilters,
  onReset
}: DashboardFiltersProps) {
  const branchItems: Record<string, string> = {
    all: 'All Branches',
    ...Object.fromEntries(branches.map(b => [b.slug, `${b.warehouse_name} (${b.city || b.warehouse_name})`]))
  }

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between'>
        <div className='flex flex-col gap-1.5'>
          <div className='flex flex-wrap items-center gap-2'>
            <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Dashboard</h1>
            <Badge variant='secondary' className='gap-1.5 rounded-md font-normal'>
              <CalendarIcon className='size-3' aria-hidden='true' />
              <span>{formatRangeLabel(activeRange.from, activeRange.to)}</span>
            </Badge>
          </div>
          <p className='text-muted-foreground text-sm'>
            Multi-branch sales, orders, collections, and receivables analytics · Data as of{' '}
            <span className='text-foreground font-medium'>{formatDisplayDate(maxDate)}</span> (IST)
          </p>
        </div>

        <div
          className='flex min-w-0 flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap'
          role='group'
          aria-label='Dashboard reporting filters'
        >
          <div className='w-full sm:w-auto'>
            <Label htmlFor='dash-branch-filter' className='sr-only'>
              Filter by branch
            </Label>
            <Select
              items={branchItems}
              value={branchFilter}
              onValueChange={v => v && onBranchChange(v as 'all' | BranchSlug)}
            >
              <SelectTrigger id='dash-branch-filter' className='bg-card w-full sm:w-48'>
                <SelectValue placeholder='All Branches' />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value='all'>All Branches</SelectItem>
                  {branches.map(b => (
                    <SelectItem key={b.slug} value={b.slug}>
                      {b.warehouse_name} ({b.city || b.warehouse_name})
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='w-full sm:w-auto'>
            <Label htmlFor='dash-date-preset' className='sr-only'>
              Select reporting period
            </Label>
            <Select
              items={DATE_PRESET_ITEMS}
              value={datePreset}
              onValueChange={v => v && onDatePresetChange(v as DatePreset)}
            >
              <SelectTrigger id='dash-date-preset' className='bg-card w-full sm:w-38'>
                <SelectValue placeholder='Last 30 Days' />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {DATE_PRESET_OPTIONS.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <Button
            variant='outline'
            className='bg-card w-full shrink-0 sm:w-auto'
            onClick={onReset}
            disabled={!hasActiveFilters}
            aria-label='Reset all dashboard filters'
          >
            <RotateCcwIcon data-icon='inline-start' />
            Reset
          </Button>
        </div>
      </div>

      {datePreset === 'custom' && (
        <div
          className='bg-card border-border flex flex-col gap-3 rounded-lg border p-3 shadow-xs sm:flex-row sm:flex-wrap sm:items-end'
          role='group'
          aria-label='Custom date range selection'
        >
          <div className='flex flex-col gap-1'>
            <Label htmlFor='dash-from-date' className='text-muted-foreground text-xs font-medium'>
              From Date
            </Label>
            <Input
              id='dash-from-date'
              type='date'
              value={customFrom}
              max={customTo && customTo <= maxDate ? customTo : maxDate}
              onChange={e => onCustomFromChange(e.target.value)}
              className='w-full sm:w-44'
              aria-invalid={!!dateError}
            />
          </div>

          <div className='flex flex-col gap-1'>
            <Label htmlFor='dash-to-date' className='text-muted-foreground text-xs font-medium'>
              To Date
            </Label>
            <Input
              id='dash-to-date'
              type='date'
              value={customTo}
              min={customFrom || undefined}
              max={maxDate}
              onChange={e => onCustomToChange(e.target.value)}
              className='w-full sm:w-44'
              aria-invalid={!!dateError}
            />
          </div>

          <p className='text-muted-foreground text-xs sm:pb-2'>
            Available through {formatDisplayDate(maxDate)}. Future dates are disabled.
          </p>

          {dateError && (
            <p className='text-destructive w-full text-xs font-medium' role='alert'>
              {dateError}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
