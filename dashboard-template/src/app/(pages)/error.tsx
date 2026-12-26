'use client'

import { useEffect } from 'react'

import { AlertCircleIcon, RotateCcwIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function PagesError({
  error,
  reset
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Windseal dashboard error:', error)
  }, [error])

  return (
    <Card className='mx-auto my-12 max-w-md border shadow-xs'>
      <CardContent className='flex flex-col items-center gap-4 p-8 text-center'>
        <div className='bg-destructive/10 text-destructive flex size-12 items-center justify-center rounded-full'>
          <AlertCircleIcon className='size-6' aria-hidden='true' />
        </div>
        <div className='flex flex-col gap-1.5'>
          <h2 className='text-foreground text-lg font-semibold'>Something went wrong</h2>
          <p className='text-muted-foreground text-sm'>
            An unexpected error occurred while loading this page. Your underlying data has not been modified.
          </p>
        </div>
        <Button onClick={() => reset()}>
          <RotateCcwIcon data-icon='inline-start' />
          Try Again
        </Button>
      </CardContent>
    </Card>
  )
}
