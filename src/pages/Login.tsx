import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { signIn, signUp, user, authLoading } = useAuth()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const next = searchParams.get('next') || '/'

  useEffect(() => {
    if (!authLoading && user) navigate(next, { replace: true })
  }, [authLoading, user, next, navigate])

  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setMessage(null)
    setPending(true)
    try {
      if (mode === 'signin') {
        const { error } = await signIn(email, password)
        if (error) setMessage(error.message)
        else navigate(next, { replace: true })
      } else {
        const { error } = await signUp(email, password, displayName)
        if (error) setMessage(error.message)
        else {
          setMessage(
            'Check your email to confirm the account (if confirmation is enabled), then sign in.',
          )
          setMode('signin')
        }
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col justify-center bg-gradient-to-b from-canvas-50 to-canvas-100 px-4 py-12 dark:from-canvas-950 dark:to-canvas-900">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-canvas-200/80 bg-white/95 p-8 shadow-xl dark:border-white/[0.08] dark:bg-canvas-900/80">
        <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-accent-300">
          BarangayConnect
        </p>
        <h1 className="mt-2 text-center text-2xl font-bold text-canvas-950 dark:text-white">
          {mode === 'signin' ? 'Sign in' : 'Create account'}
        </h1>
        <p className="mt-2 text-center text-sm text-canvas-600 dark:text-canvas-400">
          Residents sign in to file reports, vote, and track permits. Officials
          need an account promoted to hall staff in Supabase.
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-canvas-600 dark:text-canvas-400">
                Display name
              </label>
              <input
                className="input-field mt-1"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                autoComplete="name"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-canvas-600 dark:text-canvas-400">
              Email
            </label>
            <input
              type="email"
              required
              className="input-field mt-1"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-canvas-600 dark:text-canvas-400">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              className="input-field mt-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={
                mode === 'signin' ? 'current-password' : 'new-password'
              }
            />
          </div>
          {message && (
            <p className="rounded-xl bg-accent-50 px-3 py-2 text-sm text-accent-900 dark:bg-accent-950/50 dark:text-accent-100">
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="btn-primary w-full disabled:opacity-60"
          >
            {pending ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Sign up'}
          </button>
        </form>

        <button
          type="button"
          className="mt-4 w-full text-center text-sm font-medium text-primary-600 hover:text-accent-600 dark:text-accent-300"
          onClick={() => {
            setMode(mode === 'signin' ? 'signup' : 'signin')
            setMessage(null)
          }}
        >
          {mode === 'signin'
            ? 'Need an account? Sign up'
            : 'Already have an account? Sign in'}
        </button>

        <Link
          to="/"
          className="mt-6 block text-center text-xs text-canvas-500 hover:text-canvas-700 dark:hover:text-canvas-300"
        >
          ← Back to home
        </Link>
      </div>
    </div>
  )
}
