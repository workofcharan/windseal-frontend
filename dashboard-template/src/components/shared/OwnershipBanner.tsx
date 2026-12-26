'use client'

import Link from 'next/link'

import { LockIcon } from 'lucide-react'

import { useWindsealSession } from '@/components/WindsealSessionProvider'
import { Badge } from '@/components/ui/badge'

export function OwnershipBadge({ entityType }: { entityType: string }) {
  const { getEntityOwner, session } = useWindsealSession()
  const owner = getEntityOwner(entityType)

  if (owner !== 'Tally') {
    return (
      <Badge variant='secondary' className='gap-1 text-xs'>
        Writable (ERPNext)
      </Badge>
    )
  }

  return (
    <Link href='/settings' className='inline-flex items-center'>
      <Badge variant='outline' className='border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 gap-1 text-xs'>
        <LockIcon className='size-3' />
        <span>
          {entityType} owned by Tally ({session?.sync_phase || 'Mirror'})
        </span>
      </Badge>
    </Link>
  )
}
