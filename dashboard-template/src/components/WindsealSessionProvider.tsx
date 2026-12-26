'use client'

import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { usePathname, useRouter } from 'next/navigation'

import { ApiError, type WindsealBranch, type WindsealSession, windsealApi } from '@/lib/windseal-api'

interface WindsealSessionContextValue {
  session: WindsealSession | null
  branches: WindsealBranch[]
  loading: boolean
  error: string | null
  refreshSession: () => Promise<void>
  signOut: () => Promise<void>
  isEntityWritable: (entityType: string) => boolean
  getEntityOwner: (entityType: string) => 'Tally' | 'ERPNext'
  resolveBranch: (slugOrName: string) => WindsealBranch | undefined
}

const WindsealSessionContext = createContext<WindsealSessionContextValue | null>(null)

export function WindsealSessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [session, setSession] = useState<WindsealSession | null>(null)
  const [branches, setBranches] = useState<WindsealBranch[]>([])
  const [loading, setLoading] = useState(pathname !== '/login')
  const [error, setError] = useState<string | null>(null)

  const refreshSession = useCallback(async () => {
    try {
      const [me, branchRes] = await Promise.all([windsealApi.me(), windsealApi.listBranches()])

      setSession(me)
      setBranches(branchRes.branches ?? [])
      setError(null)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setSession(null)

        if (pathname !== '/login') {
          router.replace('/login')
        }
      } else {
        setError(err instanceof Error ? err.message : 'Failed to connect to Windseal backend')
      }
    } finally {
      setLoading(false)
    }
  }, [pathname, router])

  useEffect(() => {
    if (pathname === '/login') return

    const timer = window.setTimeout(() => {
      void refreshSession()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [pathname, refreshSession])

  const signOut = useCallback(async () => {
    await windsealApi.logout()
    setSession(null)
    router.replace('/login')
  }, [router])

  const getEntityOwner = useCallback(
    (entityType: string): 'Tally' | 'ERPNext' => {
      return session?.ownership_rules?.[entityType] ?? 'ERPNext'
    },
    [session]
  )

  const isEntityWritable = useCallback(
    (entityType: string): boolean => {
      return getEntityOwner(entityType) !== 'Tally'
    },
    [getEntityOwner]
  )

  const resolveBranch = useCallback(
    (slugOrName: string): WindsealBranch | undefined => {
      const decoded = decodeURIComponent(slugOrName)

      return branches.find(b => b.slug === decoded || b.name === decoded || b.warehouse_name === decoded)
    },
    [branches]
  )

  const value = useMemo<WindsealSessionContextValue>(
    () => ({
      session,
      branches,
      loading,
      error,
      refreshSession,
      signOut,
      isEntityWritable,
      getEntityOwner,
      resolveBranch
    }),
    [session, branches, loading, error, refreshSession, signOut, isEntityWritable, getEntityOwner, resolveBranch]
  )

  return <WindsealSessionContext.Provider value={value}>{children}</WindsealSessionContext.Provider>
}

export function useWindsealSession() {
  const ctx = useContext(WindsealSessionContext)

  if (!ctx) {
    throw new Error('useWindsealSession must be used inside WindsealSessionProvider')
  }

  return ctx
}
