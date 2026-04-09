import { useMemo, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { isSupabaseConfigured } from '../lib/supabase'

type NavItem = { to: string; label: string }

const baseNav: NavItem[] = [
  { to: '/', label: 'Home' },
  { to: '/map', label: 'Live map' },
  { to: '/reports', label: 'Reports' },
  { to: '/permits', label: 'Permits' },
  { to: '/assistant', label: 'Assistant' },
]

export default function Layout() {
  const { state, markNotificationRead, persistence } = useApp()
  const { user, profile, signOut, isOfficial, authLoading } = useAuth()
  const [notifOpen, setNotifOpen] = useState(false)
  const unread = state.notifications.filter((n) => !n.read).length

  const nav = useMemo(() => {
    if (!isSupabaseConfigured() || !isOfficial) return baseNav
    const head = baseNav.slice(0, 4)
    const tail = baseNav.slice(4)
    return [...head, { to: '/dashboard', label: 'Dashboard' }, ...tail]
  }, [isOfficial])

  return (
    <div className="relative min-h-svh font-sans text-canvas-900 antialiased dark:text-canvas-100">
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_120%_80%_at_100%_-20%,var(--color-accent-100),transparent_55%),radial-gradient(ellipse_100%_60%_at_-10%_40%,var(--color-primary-100),transparent_50%),linear-gradient(to_bottom,var(--color-canvas-50),var(--color-canvas-100))] dark:bg-[radial-gradient(ellipse_90%_50%_at_90%_0%,color-mix(in_oklab,var(--color-accent-600)_22%,transparent),transparent_55%),radial-gradient(ellipse_80%_55%_at_0%_30%,color-mix(in_oklab,var(--color-primary-600)_18%,transparent),transparent_50%),linear-gradient(to_bottom,var(--color-canvas-950),var(--color-canvas-900))]"
        aria-hidden
      />

      <header className="sticky top-0 z-50 border-b border-canvas-200/60 bg-white/75 backdrop-blur-xl dark:border-white/[0.07] dark:bg-canvas-950/75">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <NavLink
            to="/"
            className="group flex items-center gap-3 font-semibold tracking-tight"
          >
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary-500 via-primary-600 to-accent-500 text-sm font-bold text-white shadow-lg shadow-primary-600/25 ring-2 ring-white/50 transition group-hover:shadow-primary-500/35 dark:shadow-primary-900/40 dark:ring-white/10">
              BC
            </span>
            <span className="text-lg text-canvas-900 dark:text-white">
              BarangayConnect
            </span>
          </NavLink>

          <nav className="order-3 flex w-full flex-wrap justify-center gap-1 sm:order-none sm:w-auto sm:justify-start">
            {nav.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-primary-600 text-white shadow-md shadow-primary-600/20 dark:shadow-primary-900/50'
                      : 'text-canvas-600 hover:bg-white/90 hover:text-canvas-900 dark:text-canvas-300 dark:hover:bg-white/[0.06] dark:hover:text-white'
                  }`
                }
                end={to === '/'}
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {isSupabaseConfigured() && (
              <>
                {authLoading ? (
                  <span className="text-xs text-canvas-500">…</span>
                ) : user ? (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="hidden max-w-[8rem] truncate text-canvas-600 dark:text-canvas-300 sm:inline">
                      {profile?.display_name ?? user.email}
                    </span>
                    <span className="rounded-full bg-canvas-200/80 px-2 py-0.5 font-semibold capitalize text-canvas-700 dark:bg-white/10 dark:text-canvas-200">
                      {profile?.role ?? '…'}
                    </span>
                    <button
                      type="button"
                      onClick={() => void signOut()}
                      className="rounded-lg border border-canvas-200/90 px-2.5 py-1 font-medium text-canvas-600 hover:bg-canvas-50 dark:border-white/15 dark:text-canvas-300 dark:hover:bg-white/[0.06]"
                    >
                      Sign out
                    </button>
                  </div>
                ) : (
                  <Link
                    to="/login"
                    className="rounded-xl bg-primary-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-500"
                  >
                    Sign in
                  </Link>
                )}
              </>
            )}

            <div className="relative text-sm">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-medium transition ${
                  unread > 0
                    ? 'border-accent-300/70 bg-accent-50/90 text-canvas-800 shadow-sm shadow-accent-500/10 dark:border-accent-500/30 dark:bg-accent-950/40 dark:text-accent-100'
                    : 'border-canvas-200/90 bg-white/80 text-canvas-600 hover:border-canvas-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-canvas-300 dark:hover:bg-white/[0.08]'
                }`}
              >
                Alerts
                {unread > 0 && (
                  <span className="min-w-[1.25rem] rounded-full bg-accent-600 px-1.5 py-0.5 text-center text-[11px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 z-50 mt-2 w-80 max-h-72 overflow-y-auto rounded-2xl border border-canvas-200/80 bg-white/95 p-2 shadow-2xl shadow-canvas-900/10 ring-1 ring-black/[0.02] backdrop-blur-sm dark:border-white/10 dark:bg-canvas-900/95 dark:ring-white/[0.05]">
                  {state.notifications.length === 0 && (
                    <p className="px-2 py-6 text-center text-xs text-canvas-500">
                      No notifications yet.
                    </p>
                  )}
                  {state.notifications.slice(0, 12).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        if (!n.read) markNotificationRead(n.id)
                      }}
                      className={`mb-1 w-full rounded-xl px-3 py-2.5 text-left text-xs transition ${
                        n.read
                          ? 'text-canvas-500'
                          : 'bg-gradient-to-r from-primary-50 to-accent-50/80 font-medium text-canvas-900 dark:from-primary-950/50 dark:to-accent-950/30 dark:text-canvas-100'
                      }`}
                    >
                      {n.message}
                      <span className="mt-1 block text-[10px] text-canvas-500 opacity-80 dark:text-canvas-400">
                        {new Date(n.time).toLocaleString()}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-canvas-200/70 py-8 text-center text-xs text-canvas-500 dark:border-white/[0.06] dark:text-canvas-400">
        BarangayConnect — community prototype. Map data is illustrative.
        {persistence === 'supabase' ? (
          <span className="mt-1 block text-canvas-400 dark:text-canvas-500">
            Data: Supabase (shared across browsers).
            {isSupabaseConfigured() && (
              <span className="block">
                Sensitive actions require sign-in; hall dashboard is officials
                only.
              </span>
            )}
          </span>
        ) : (
          <span className="mt-1 block text-canvas-400 dark:text-canvas-500">
            Data: in-browser demo (resets on refresh unless you add Supabase).
          </span>
        )}
      </footer>
    </div>
  )
}
