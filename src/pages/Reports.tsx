import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { PriorityBadge } from '../components/PriorityBadge'
import type { GeoReport } from '../types'

const CATEGORIES = [
  'flood',
  'fire',
  'medical',
  'landslide',
  'road-damage',
  'street-light',
  'trash',
  'drainage',
  'noise',
  'other',
] as const

export default function Reports() {
  const { state, upvote, addReport } = useApp()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<string>('trash')
  const [description, setDescription] = useState('')
  const [lat, setLat] = useState('14.676')
  const [lng, setLng] = useState('121.0437')
  const [preview, setPreview] = useState<string | undefined>()

  const sorted = useMemo(
    () =>
      [...state.reports].sort((a, b) => {
        const pr =
          { urgent: 0, medium: 1, low: 2 }[a.priority] -
          { urgent: 0, medium: 1, low: 2 }[b.priority]
        if (pr !== 0) return pr
        return b.supportCount - a.supportCount
      }),
    [state.reports],
  )

  function onImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) {
      setPreview(undefined)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const la = parseFloat(lat)
    const ln = parseFloat(lng)
    if (Number.isNaN(la) || Number.isNaN(ln)) return
    const r: Omit<GeoReport, 'id' | 'priority' | 'supportCount' | 'createdAt'> =
      {
        title: title.trim() || 'Untitled report',
        category,
        description: description.trim(),
        lat: la,
        lng: ln,
        status: 'pending',
        imagePreview: preview,
      }
    addReport(r)
    setTitle('')
    setDescription('')
  }

  const labelClass =
    'block text-xs font-medium text-canvas-600 dark:text-canvas-400'

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-canvas-950 dark:text-white md:text-3xl">
          Reports & tickets
        </h1>
        <p className="mt-2 text-sm text-canvas-600 dark:text-canvas-400">
          Priorities blend issue type with resident support.{' '}
          <Link
            to="/map"
            className="font-semibold text-primary-600 underline decoration-primary-500/30 underline-offset-2 transition hover:text-accent-600 dark:text-accent-300 dark:hover:text-accent-200"
          >
            View on map
          </Link>
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <ul className="space-y-4">
          {sorted.map((r) => (
            <li key={r.id} className="surface-card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-canvas-950 dark:text-white">
                    {r.title}
                  </h2>
                  <p className="mt-1 text-xs capitalize text-canvas-500">
                    {r.category.replace('-', ' ')} ·{' '}
                    {new Date(r.createdAt).toLocaleString()}
                  </p>
                </div>
                <PriorityBadge priority={r.priority} />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-canvas-600 dark:text-canvas-400">
                {r.description}
              </p>
              {r.imagePreview && (
                <img
                  src={r.imagePreview}
                  alt=""
                  className="mt-3 max-h-40 rounded-xl border border-canvas-200/80 object-cover dark:border-white/10"
                />
              )}
              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                <button
                  type="button"
                  onClick={() => upvote(r.id)}
                  className="rounded-xl bg-primary-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-primary-600/20 transition hover:bg-primary-500"
                >
                  Support · {r.supportCount}
                </button>
                <span className="rounded-lg bg-canvas-100 px-2.5 py-1 text-xs font-medium capitalize text-canvas-700 dark:bg-white/10 dark:text-canvas-200">
                  {r.status.replace('_', ' ')}
                </span>
                <span className="text-xs text-canvas-500">
                  {r.lat.toFixed(4)}, {r.lng.toFixed(4)}
                </span>
              </div>
            </li>
          ))}
        </ul>

        <aside className="surface-card h-fit ring-1 ring-primary-500/10 dark:ring-accent-500/15">
          <h2 className="text-lg font-semibold text-canvas-950 dark:text-white">
            New report
          </h2>
          <p className="mt-1 text-xs text-canvas-500">
            Image preview is local-only (demo). Wire uploads to storage later.
          </p>
          <form onSubmit={submit} className="mt-5 space-y-3">
            <div>
              <label className={labelClass}>Title</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-field mt-1"
              />
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-field mt-1"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c.replace('-', ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Details</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="input-field mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelClass}>Latitude</label>
                <input
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label className={labelClass}>Longitude</label>
                <input
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  className="input-field mt-1"
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Photo (optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={onImage}
                className="mt-2 w-full text-xs text-canvas-600 file:mr-3 file:rounded-lg file:border-0 file:bg-primary-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-primary-800 hover:file:bg-primary-100 dark:text-canvas-400 dark:file:bg-primary-950/50 dark:file:text-primary-200"
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              Submit report
            </button>
          </form>
        </aside>
      </div>
    </div>
  )
}
