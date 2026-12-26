import type { ReactNode } from 'react'

import { InfoIcon } from 'lucide-react'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

type KpiCardProps = {
  icon: ReactNode
  title: string
  value: string
  subtitle?: string
  compactValue?: string
  tooltip?: string
  indicator?: ReactNode
  progressValue?: number
  progressToneClassName?: string
  highlight?: 'default' | 'warning' | 'danger'
  toneClassName?: string
  className?: string
}

export function KpiCard({
  icon,
  title,
  value,
  subtitle,
  compactValue,
  tooltip,
  indicator,
  progressValue,
  progressToneClassName,
  highlight = 'default',
  toneClassName,
  className
}: KpiCardProps) {
  return (
    <Card
      className={cn(
        'relative h-full justify-between gap-3 overflow-hidden border py-4 shadow-xs transition-shadow hover:shadow-sm',
        highlight === 'danger' && 'border-destructive/35 bg-card',
        highlight === 'warning' && 'border-chart-4/35 bg-card',
        className
      )}
    >
      <CardHeader className='flex flex-row items-center justify-between gap-1.5 space-y-0 px-3.5'>
        <div className='flex min-w-0 items-center gap-2'>
          <div
            className={cn(
              'bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-md',
              toneClassName
            )}
            aria-hidden='true'
          >
            {icon}
          </div>
          <span className='text-muted-foreground text-xs leading-tight font-medium'>
            {title}
          </span>
        </div>

        {tooltip && (
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type='button'
                  aria-label={`About ${title}`}
                  className='text-muted-foreground/70 hover:text-foreground focus-visible:ring-ring inline-flex size-6 shrink-0 items-center justify-center rounded-sm transition-colors focus-visible:ring-2 focus-visible:outline-none'
                />
              }
            >
              <InfoIcon className='size-3.5' />
            </TooltipTrigger>
            <TooltipContent side='top' className='max-w-60 text-left leading-relaxed'>
              {tooltip}
            </TooltipContent>
          </Tooltip>
        )}
      </CardHeader>

      <CardContent className='flex flex-col gap-2 px-3.5'>
        <div className='flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5'>
          <span className='text-foreground text-[1.45rem] leading-tight font-semibold tracking-tight tabular-nums sm:text-2xl'>
            {value}
          </span>
          {compactValue && (
            <span className='text-muted-foreground text-xs font-medium tabular-nums'>{compactValue}</span>
          )}
        </div>

        {typeof progressValue === 'number' && (
          <div
            className='bg-muted h-1.5 w-full overflow-hidden rounded-full'
            role='progressbar'
            aria-valuenow={Math.round(Math.max(0, Math.min(100, progressValue)))}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${title} indicator`}
          >
            <div
              className={cn('bg-primary h-full rounded-full transition-all duration-500', progressToneClassName)}
              style={{ width: `${Math.max(0, Math.min(100, progressValue))}%` }}
            />
          </div>
        )}

        {(subtitle || indicator) && (
          <div className='flex flex-wrap items-center justify-between gap-1.5 text-xs'>
            {subtitle && <span className='text-muted-foreground leading-snug'>{subtitle}</span>}
            {indicator}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
