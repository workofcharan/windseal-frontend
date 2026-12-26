// Next Imports
import type { Metadata } from 'next'
import Link from 'next/link'

// Component Imports
import ModeToggle from '@/components/layout/ModeToggle'
import { LoginForm } from '@/components/login-form'
import Logo from '@/components/shared/Logo'

export const metadata: Metadata = {
  title: 'Sign In | Windseal CRM',
  description: 'Sign in to Windseal CRM to manage multi-branch sales, inventory, customers, and receivables.'
}

export default function LoginPage() {
  return (
    <div className='bg-background grid min-h-svh w-full flex-1 lg:grid-cols-2'>
      <div className='flex flex-col gap-6 p-6 md:p-10'>
        <div className='flex items-center justify-between gap-4'>
          <Link href='/dashboard' className='inline-flex items-center'>
            <Logo />
          </Link>
          <ModeToggle />
        </div>

        <div className='flex flex-1 items-center justify-center py-6'>
          <div className='w-full max-w-sm'>
            <LoginForm />
          </div>
        </div>

        <p className='text-muted-foreground text-center text-xs md:text-left'>
          &copy; 2026 Windseal Hardware Industries &middot; ERP + CRM
        </p>
      </div>

      <div className='bg-sidebar relative hidden overflow-hidden lg:block'>
        <img
          src='/images/login-cover.jpg'
          alt='Precision anodized aluminum window and door hardware facade at twilight'
          className='absolute inset-0 size-full object-cover object-center dark:brightness-[0.82]'
        />
        <div
          className='pointer-events-none absolute inset-0'
          style={{ backgroundImage: 'var(--gradient-login-overlay)' }}
        />

        <div className='text-sidebar-foreground relative z-10 flex h-full flex-col justify-end p-10 xl:p-12'>
          <div className='flex max-w-md flex-col gap-3'>
            <div className='flex items-center gap-2 text-xs font-medium tracking-wider uppercase'>
              <span className='bg-brand-cyan size-2 rounded-full' aria-hidden='true' />
              <span className='text-sidebar-foreground/85'>Windseal ERP + CRM</span>
            </div>
            <p className='text-2xl leading-snug font-semibold tracking-tight text-balance'>
              Precision operations across every branch.
            </p>
            <p className='text-sidebar-foreground/75 text-sm'>
              Hyderabad &middot; Bengaluru &middot; Kolkata &middot; Regional
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
