import {
  AlertCircleIcon,
  CheckCircle2Icon,
  CircleDotIcon,
  ClockIcon
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const SUCCESS_VALUES = new Set(['Paid', 'Active', 'In Stock', 'Customer', 'Completed'])
const WARNING_VALUES = new Set(['Partially Paid', 'Low Stock', 'On Leave', 'Qualified'])
const INFO_VALUES = new Set(['Outstanding'])
const ATTENTION_VALUES = new Set(['Pending', 'Overdue', 'Out of Stock', 'Failed', 'Inactive'])

const PAYMENT_ICONS: Record<string, typeof CheckCircle2Icon> = {
  Paid: CheckCircle2Icon,
  'Partially Paid': CircleDotIcon,
  Outstanding: ClockIcon,
  Overdue: AlertCircleIcon
}

export function StatusBadge({
  value,
  showIcon = true,
  className
}: {
  value: string
  showIcon?: boolean
  className?: string
}) {
  let tone = 'bg-neutral-badge text-neutral-badge-foreground'

  if (SUCCESS_VALUES.has(value)) {
    tone = 'bg-success text-success-foreground'
  } else if (WARNING_VALUES.has(value)) {
    tone = 'bg-warning text-warning-foreground'
  } else if (INFO_VALUES.has(value)) {
    tone = 'bg-neutral-badge text-neutral-badge-foreground'
  } else if (ATTENTION_VALUES.has(value)) {
    tone = 'bg-attention text-attention-foreground'
  }

  const Icon = showIcon ? PAYMENT_ICONS[value] : undefined

  return (
    <Badge
      className={cn(
        'h-auto gap-1 rounded-sm border-none px-2 py-0.5 font-medium whitespace-nowrap',
        tone,
        className
      )}
    >
      {Icon && <Icon className='size-3 shrink-0' aria-hidden='true' />}
      <span>{value}</span>
    </Badge>
  )
}
