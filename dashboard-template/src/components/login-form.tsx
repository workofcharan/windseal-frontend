'use client'

// React Imports
import { useState } from 'react'
import type { FormEvent } from 'react'

// Next Imports
import { useRouter } from 'next/navigation'

// Third-party Imports
import { AlertCircleIcon, EyeIcon, EyeOffIcon, InfoIcon, LayoutDashboardIcon, Loader2Icon } from 'lucide-react'
import { toast } from 'sonner'

// Component Imports
import { useWindsealSession } from '@/components/WindsealSessionProvider'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldSeparator } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'

// Util Imports
import { cn } from '@/lib/utils'
import { ApiError, windsealApi } from '@/lib/windseal-api'

type LoginErrors = {
  email?: string
  password?: string
  form?: string
}

const DEMO_USERS = [
  { label: 'Admin', email: 'admin@windseal.local' },
  { label: 'Sales', email: 'sales@windseal.local' },
  { label: 'Accounts', email: 'accounts@windseal.local' }
] as const

export function LoginForm({ className, ...props }: React.ComponentProps<'form'>) {
  const router = useRouter()
  const { refreshSession } = useWindsealSession()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showResetHelp, setShowResetHelp] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<LoginErrors>({})

  const performLogin = async (usr: string, pwd: string) => {
    setIsSubmitting(true)
    setErrors({})

    try {
      const session = await windsealApi.login(usr, pwd)

      await refreshSession()
      toast.success(`Signed in as ${session.full_name || session.user}`)
      router.replace('/dashboard')
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to sign in. Verify your credentials and ensure the Windseal ERPNext server is running.'

      setErrors({ form: message })
      toast.error(message)
      setIsSubmitting(false)
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors: LoginErrors = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your work email or username.'
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    await performLogin(trimmedEmail, password)
  }

  const handleDemoAccess = async () => {
    const demoEmail = 'admin@windseal.local'
    const demoPassword = 'windseal-demo'

    setEmail(demoEmail)
    setPassword(demoPassword)
    await performLogin(demoEmail, demoPassword)
  }

  const applyDemoCredential = (demoEmail: string) => {
    setEmail(demoEmail)
    setPassword('windseal-demo')
    setErrors({})
  }

  return (
    <form className={cn('flex flex-col gap-6', className)} onSubmit={handleSubmit} noValidate {...props}>
      <FieldGroup className='gap-5'>
        <div className='flex flex-col items-center gap-1.5 text-center'>
          <h1 className='text-foreground text-2xl font-semibold tracking-tight'>Sign in to Windseal</h1>
          <p className='text-muted-foreground text-sm text-balance'>
            Enter your work email and password to access your branch dashboard
          </p>
        </div>

        {errors.form && (
          <Alert variant='destructive'>
            <AlertCircleIcon />
            <AlertDescription>{errors.form}</AlertDescription>
          </Alert>
        )}

        <Field data-invalid={Boolean(errors.email) || undefined}>
          <FieldLabel htmlFor='email'>Email</FieldLabel>
          <Input
            id='email'
            name='email'
            type='email'
            autoComplete='email'
            placeholder='admin@windseal.local'
            value={email}
            onChange={event => {
              setEmail(event.target.value)

              if (errors.email || errors.form) {
                setErrors(prev => ({ ...prev, email: undefined, form: undefined }))
              }
            }}
            aria-invalid={Boolean(errors.email) || undefined}
            disabled={isSubmitting}
            required
          />
          {errors.email && <FieldError>{errors.email}</FieldError>}
        </Field>

        <Field data-invalid={Boolean(errors.password) || undefined}>
          <div className='flex items-center'>
            <FieldLabel htmlFor='password'>Password</FieldLabel>
            <button
              type='button'
              onClick={() => setShowResetHelp(prev => !prev)}
              className='text-primary ml-auto text-sm font-medium underline-offset-4 hover:underline'
            >
              Forgot your password?
            </button>
          </div>
          <InputGroup>
            <InputGroupInput
              id='password'
              name='password'
              type={showPassword ? 'text' : 'password'}
              autoComplete='current-password'
              placeholder='Enter your password'
              value={password}
              onChange={event => {
                setPassword(event.target.value)

                if (errors.password || errors.form) {
                  setErrors(prev => ({ ...prev, password: undefined, form: undefined }))
                }
              }}
              aria-invalid={Boolean(errors.password) || undefined}
              disabled={isSubmitting}
              required
            />
            <InputGroupAddon align='inline-end'>
              <InputGroupButton
                size='icon-xs'
                onClick={() => setShowPassword(prev => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                disabled={isSubmitting}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {errors.password && <FieldError>{errors.password}</FieldError>}
        </Field>

        {showResetHelp && (
          <Alert>
            <InfoIcon />
            <AlertDescription>
              Password resets are managed by your branch administrator. Contact{' '}
              <span className='text-foreground font-medium'>admin@windseal.local</span> for assistance.
            </AlertDescription>
          </Alert>
        )}

        <Field>
          <Button type='submit' size='lg' disabled={isSubmitting}>
            {isSubmitting && <Loader2Icon className='animate-spin' data-icon='inline-start' />}
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </Field>

        <FieldSeparator>Or continue with</FieldSeparator>

        <Field className='gap-3'>
          <Button variant='outline' size='lg' type='button' onClick={handleDemoAccess} disabled={isSubmitting}>
            <LayoutDashboardIcon data-icon='inline-start' />
            Continue to demo workspace
          </Button>
          <div className='flex flex-wrap items-center justify-center gap-1.5'>
            {DEMO_USERS.map(user => (
              <Button
                key={user.email}
                type='button'
                variant='ghost'
                size='sm'
                className='text-muted-foreground h-7 px-2.5 text-xs'
                disabled={isSubmitting}
                onClick={() => applyDemoCredential(user.email)}
              >
                Fill {user.label}
              </Button>
            ))}
          </div>
          <FieldDescription className='text-center'>
            Demo credentials use password <span className='text-foreground font-mono'>windseal-demo</span> ·{' '}
            <button
              type='button'
              onClick={() => setShowResetHelp(true)}
              className='text-primary font-medium underline-offset-4 hover:underline'
            >
              branch admin
            </button>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
