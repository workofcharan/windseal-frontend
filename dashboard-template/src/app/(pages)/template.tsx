'use client'

import type { ReactNode } from 'react'

import { motion } from 'framer-motion'

const PAGE_EASE = [0.16, 1, 0.3, 1] as const

/**
 * Remounts on every route change inside Next.js App Router (pages) layout,
 * producing silky GPU-accelerated enter transitions without remounting the sidebar or header.
 */
const PagesTemplate = ({ children }: Readonly<{ children: ReactNode }>) => {
  return (
    <motion.div
      data-page-stage='true'
      initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.34, ease: PAGE_EASE }}
      className='flex size-full min-w-0 flex-col will-change-[transform,opacity]'
    >
      {children}
    </motion.div>
  )
}

export default PagesTemplate
