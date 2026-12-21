import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const SUCCESS_VALUES = new Set(['Paid', 'Active', 'In Stock', 'Customer', 'Completed'])
const WARNING_VALUES = new Set(['Partially Paid', 'Low Stock', 'On Leave', 'Qualified'])
const ATTENTION_VALUES = new Set(['Pending', 'Overdue', 'Out of Stock', 'Failed', 'Inactive'])

export function StatusBadge({ value, className }: { value: string; className?: string }) {
  let tone = 'bg-neutral-badge text-neutral-badge-foreground'

  if (SUCCESS_VALUES.has(value)) {
    tone = 'bg-success text-success-foreground'
  } else if (WARNING_VALUES.has(value)) {
    tone = 'bg-warning text-warning-foreground'
  } else if (ATTENTION_VALUES.has(value)) {
    tone = 'bg-attention text-attention-foreground'
  }

  return <Badge className={cn('h-auto rounded-sm border-none px-2 py-0.5 font-medium', tone, className)}>{value}</Badge>
}
