'use client'

import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'

/**
 * Thin Windseal indigo->cyan gradient hairline that sweeps across on every route change.
 */
const RouteProgress = () => {
  const pathname = usePathname()

  return (
    <motion.div
      key={pathname}
      aria-hidden='true'
      initial={{ scaleX: 0, opacity: 1 }}
      animate={{ scaleX: 1, opacity: 0 }}
      transition={{
        scaleX: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
        opacity: { duration: 0.28, delay: 0.32, ease: 'easeOut' }
      }}
      className='pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left'
      style={{
        backgroundImage: 'linear-gradient(90deg, var(--primary) 0%, var(--brand-cyan) 60%, var(--primary) 100%)',
        boxShadow: '0 0 10px color-mix(in oklab, var(--brand-cyan) 55%, transparent)'
      }}
    />
  )
}

export default RouteProgress
