import { useState } from 'react'
import { useApp } from '../context/AppContext'
import type { PermitType } from '../types'

const TYPES: { id: PermitType; label: string }[] = [
  { id: 'clearance', label: 'Barangay clearance' },
  { id: 'business', label: 'Business permit' },
  { id: 'residency', label: 'Residency certificate' },
]

export default function Permits() {
  const { state, addPermit } = useApp()
  const [name, setName] = useState('')
  const [type, setType] = useState<PermitType>('clearance')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const n = name.trim()
    if (!n) return
    addPermit({ type, applicantName: n })
    setName('')
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-canvas-950 dark:text-white md:text-3xl">
          Online permit requests
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-canvas-600 dark:text-canvas-400">
          LGU-style tracking for clearances and certificates — uploads can go to
          Supabase Storage or S3.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          {state.permits.map((p) => (
            <div key={p.id} className="surface-card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-canvas-950 dark:text-white">
                    {p.applicantName}
                  </h2>
                  <p className="text-xs capitalize text-canvas-500">
                    {p.type.replace('-', ' ')}
                  </p>
                </div>
                <span className="rounded-full bg-gradient-to-r from-primary-500/15 to-accent-500/15 px-3 py-1 text-xs font-semibold capitalize text-canvas-800 ring-1 ring-primary-500/20 dark:text-canvas-100 dark:ring-white/15">
                  {p.status.replace('_', ' ')}
                </span>
              </div>
              <p className="mt-2 text-xs text-canvas-500">
                Submitted {new Date(p.submittedAt).toLocaleString()}
              </p>
              <label className="mt-4 block text-xs font-medium text-canvas-600 dark:text-canvas-400">
                Attach valid ID (demo)
              </label>
              <input
                type="file"
                className="mt-2 w-full text-xs text-canvas-600 file:mr-3 file:rounded-lg file:border-0 file:bg-accent-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-accent-900 hover:file:bg-accent-100/80 dark:text-canvas-400 dark:file:bg-accent-950/40 dark:file:text-accent-200"
                disabled
              />
              <p className="mt-1 text-[10px] text-canvas-400">
                Enable after storage + scan pipeline.
              </p>
            </div>
          ))}
        </div>

        <aside className="surface-card h-fit ring-1 ring-accent-500/15">
          <h2 className="text-lg font-semibold text-canvas-950 dark:text-white">
            New application
          </h2>
          <form onSubmit={submit} className="mt-5 space-y-3">
            <div>
              <label className="block text-xs font-medium text-canvas-600 dark:text-canvas-400">
                Full name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field mt-1"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-canvas-600 dark:text-canvas-400">
                Request type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as PermitType)}
                className="input-field mt-1"
              >
                {TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-primary w-full">
              Submit application
            </button>
          </form>

          <div className="surface-muted mt-6 p-4 text-xs text-canvas-600 dark:text-canvas-400">
            <p className="font-semibold text-canvas-800 dark:text-canvas-200">
              Appointments (next)
            </p>
            <p className="mt-2 leading-relaxed">
              Add a route with a date picker and slot caps — reuse this form
              pattern.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
