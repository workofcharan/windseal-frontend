'use client'

import { motion } from 'framer-motion'

import { Skeleton } from '@/components/ui/skeleton'

const PagesLoading = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className='flex flex-col gap-6'
      aria-busy='true'
      aria-label='Loading page'
    >
      <div className='flex flex-col gap-2'>
        <Skeleton className='h-8 w-48 rounded-lg' />
        <Skeleton className='h-4 w-80 max-w-full rounded-md' />
      </div>

      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5'>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className='h-32 w-full rounded-xl' />
        ))}
      </div>

      <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
        <Skeleton className='h-80 w-full rounded-xl lg:col-span-2' />
        <Skeleton className='h-80 w-full rounded-xl' />
      </div>

      <Skeleton className='h-64 w-full rounded-xl' />
    </motion.div>
  )
}

export default PagesLoading
