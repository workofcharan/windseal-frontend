'use client'

// React Imports
import { Fragment, useEffect, useState } from 'react'

// Next Imports
import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Third-party Imports
import { motion } from 'framer-motion'

// Component Imports
import ModeToggle from '@/components/layout/ModeToggle'
import ProfileDropdown from '@/components/shared/ProfileDropdown'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'

// Util Imports
import { cn } from '@/lib/utils'

const VALID_LINK_TARGETS = new Set([
  '/dashboard',
  '/crm/customers',
  '/payments',
  '/reports',
  '/settings'
])

const formatSegment = (segment: string) => {
  if (segment.toLowerCase() === 'crm') return 'CRM'

  const branchLabels: Record<string, string> = {
    'branch-1': 'Branch 1 (Hyderabad)',
    'branch-2': 'Branch 2 (Bengaluru)',
    'branch-3': 'Branch 3 (Kolkata)',
    'branch-4': 'Branch 4 (Others)'
  }

  if (branchLabels[segment]) return branchLabels[segment]

  return segment.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

const Header = () => {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const segments = pathname.split('/').filter(Boolean)

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-all duration-200',
        scrolled ? 'bg-background/80 border-border/60 border-b backdrop-blur-md' : 'bg-transparent'
      )}
    >
      <div className='mx-auto flex max-w-360 items-center justify-between gap-4 px-4 py-3 sm:gap-6 sm:px-6'>
        <div className='flex min-w-0 items-center gap-3 sm:gap-4'>
          <SidebarTrigger className='[&_svg]:size-5!' aria-label='Toggle navigation sidebar' />
          <Separator orientation='vertical' className='hidden h-4! data-vertical:self-center sm:block' />
          <Breadcrumb className='hidden min-w-0 sm:block'>
            <motion.div
              key={pathname}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <BreadcrumbList>
                {segments.map((segment, index) => {
                  const isLast = index === segments.length - 1
                  const label = formatSegment(segment)
                  const href = '/' + segments.slice(0, index + 1).join('/')
                  const canLink = !isLast && VALID_LINK_TARGETS.has(href)

                  return (
                    <Fragment key={href}>
                      <BreadcrumbItem>
                        {isLast ? (
                          <BreadcrumbPage className='truncate font-medium'>{label}</BreadcrumbPage>
                        ) : canLink ? (
                          <Link href={href} className='hover:text-foreground truncate transition-colors'>
                            {label}
                          </Link>
                        ) : (
                          <span className='text-muted-foreground truncate'>{label}</span>
                        )}
                      </BreadcrumbItem>
                      {!isLast && <BreadcrumbSeparator />}
                    </Fragment>
                  )
                })}
              </BreadcrumbList>
            </motion.div>
          </Breadcrumb>
        </div>
        <div className='flex shrink-0 items-center gap-1.5'>
          <ModeToggle />
          <ProfileDropdown />
        </div>
      </div>
    </header>
  )
}

export default Header
