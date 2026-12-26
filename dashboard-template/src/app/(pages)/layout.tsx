'use client'

// React Imports
import { Suspense } from 'react'
import type { ReactNode } from 'react'

// Next Imports
import Link from 'next/link'

// Third-party Imports
import { Loader2Icon, RefreshCwIcon } from 'lucide-react'

// Component Imports
import Footer from '@/components/layout/Footer'
import Header from '@/components/layout/Header'
import RouteProgress from '@/components/layout/RouteProgress'
import Sidebar from '@/components/layout/Sidebar'
import { useWindsealSession } from '@/components/WindsealSessionProvider'
import { Button } from '@/components/ui/button'
import { SidebarInset } from '@/components/ui/sidebar'
import { Toaster } from '@/components/ui/sonner'

const PagesLayout = ({ children }: Readonly<{ children: ReactNode }>) => {
  const { session, loading, error, refreshSession } = useWindsealSession()

  if (loading || (!session && !error)) {
    return (
      <div className='bg-background flex min-h-svh w-full flex-1 flex-col items-center justify-center gap-3 p-6 text-center'>
        <Loader2Icon className='text-primary size-8 animate-spin' />
        <p className='text-muted-foreground text-sm'>Checking Windseal ERP session...</p>
      </div>
    )
  }

  if (!session && error) {
    return (
      <div className='bg-background flex min-h-svh w-full flex-1 flex-col items-center justify-center gap-4 p-6 text-center'>
        <div className='max-w-md space-y-2'>
          <h1 className='text-lg font-semibold'>Unable to reach Windseal ERPNext backend</h1>
          <p className='text-muted-foreground text-sm'>{error}</p>
        </div>
        <div className='flex gap-2'>
          <Button onClick={() => void refreshSession()}>
            <RefreshCwIcon className='mr-2 size-4' />
            Retry Connection
          </Button>
          <Button variant='outline' render={<Link href='/login' />}>
            Back to Sign In
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className='flex h-full w-full min-w-0 overflow-x-clip'>
      <RouteProgress />
      <Suspense>
        <Sidebar />
      </Suspense>
      <SidebarInset className='flex min-w-0 flex-1 flex-col'>
        <Header />
        <div className='mx-auto size-full min-w-0 max-w-360 flex-1 px-4 py-6 sm:px-6'>{children}</div>
        <Toaster />
        <Footer />
      </SidebarInset>
    </div>
  )
}

export default PagesLayout
