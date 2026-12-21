import type { ReactNode } from 'react'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type KpiCardProps = {
  icon: ReactNode
  title: string
  value: string
  subtitle?: string
  toneClassName?: string
  className?: string
}

export function KpiCard({ icon, title, value, subtitle, toneClassName, className }: KpiCardProps) {
  return (
    <Card className={cn('gap-3 py-5', className)}>
      <CardHeader className='flex flex-row items-center gap-3 space-y-0'>
        <div
          className={cn(
            'bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-md',
            toneClassName
          )}
        >
          {icon}
        </div>
        <span className='text-muted-foreground text-sm font-medium'>{title}</span>
      </CardHeader>
      <CardContent className='flex flex-col gap-1'>
        <span className='text-foreground text-2xl font-semibold tracking-tight tabular-nums'>{value}</span>
        {subtitle && <span className='text-muted-foreground text-xs'>{subtitle}</span>}
      </CardContent>
    </Card>
  )
}
