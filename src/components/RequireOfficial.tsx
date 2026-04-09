import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isSupabaseConfigured } from '../lib/supabase'

export default function RequireOfficial({
  children,
}: {
  children: ReactNode
}) {
  const { user, profile, authLoading, isOfficial } = useAuth()
  const location = useLocation()

  if (!isSupabaseConfigured()) {
    return (
      <div className="surface-card mx-auto mt-8 max-w-lg text-center">
        <h1 className="text-lg font-semibold text-canvas-900 dark:text-white">
          Dashboard needs Supabase
        </h1>
        <p className="mt-2 text-sm text-canvas-600 dark:text-canvas-400">
          Add <code className="rounded bg-canvas-100 px-1">.env.local</code> and
          run the SQL migrations to use the official dashboard.
        </p>
      </div>
    )
  }

  if (authLoading) {
    return (
      <div className="py-16 text-center text-sm text-canvas-500">
        Checking your session…
      </div>
    )
  }

  if (!user) {
    return (
      <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
    )
  }

  if (!profile) {
    return (
      <div className="surface-card mx-auto mt-8 max-w-lg text-center">
        <p className="text-sm text-canvas-600 dark:text-canvas-400">
          Loading your profile… If this persists, ensure the{' '}
          <code className="rounded bg-canvas-100 px-1">profiles</code> table and
          auth trigger from <code className="rounded bg-canvas-100 px-1">002_auth_rls.sql</code>{' '}
          exist.
        </p>
      </div>
    )
  }

  if (!isOfficial) {
    return (
      <div className="surface-card mx-auto mt-8 max-w-lg text-center">
        <h1 className="text-lg font-semibold text-canvas-900 dark:text-white">
          Officials only
        </h1>
        <p className="mt-2 text-sm text-canvas-600 dark:text-canvas-400">
          Your account is a resident profile. Ask a project admin to run in
          Supabase SQL:
        </p>
        <pre className="mt-4 overflow-x-auto rounded-xl bg-canvas-100 p-3 text-left text-[11px] dark:bg-canvas-950">
          {`update public.profiles\nset role = 'official'\nwhere id = (\n  select id from auth.users\n  where email = 'your@email.com'\n  limit 1\n);`}
        </pre>
      </div>
    )
  }

  return <>{children}</>
}
