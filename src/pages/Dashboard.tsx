import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import type { ReportStatus } from '../types'

function statusLabel(s: ReportStatus): string {
  return s.replace('_', ' ')
}

export default function Dashboard() {
  const { state, updateReportStatus, updatePermitStatus } = useApp()

  const stats = useMemo(() => {
    const reports = state.reports
    const total = reports.length
    const resolved = reports.filter((r) => r.status === 'resolved').length
    const pending = reports.filter((r) => r.status === 'pending').length
    const inProg = reports.filter((r) => r.status === 'in_progress').length
    const byCat: Record<string, number> = {}
    for (const r of reports) {
      byCat[r.category] = (byCat[r.category] ?? 0) + 1
    }
    const topCats = Object.entries(byCat)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
    const avgHours = 18.5
    return { total, resolved, pending, inProg, topCats, avgHours }
  }, [state.reports])

  const kpi = [
    { label: 'Total reports', value: stats.total, tone: 'primary' as const },
    { label: 'Resolved', value: stats.resolved, tone: 'accent' as const },
    { label: 'Pending', value: stats.pending, tone: 'blend' as const },
    { label: 'In progress', value: stats.inProg, tone: 'primary' as const },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-canvas-950 dark:text-white md:text-3xl">
          Official dashboard
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-canvas-600 dark:text-canvas-400">
          Workload snapshot and permit desk — connect to your database for live
          SLA and staffing metrics.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpi.map((c) => (
          <div
            key={c.label}
            className={`surface-card relative overflow-hidden !pt-6 ${
              c.tone === 'primary'
                ? 'ring-1 ring-primary-500/20'
                : c.tone === 'accent'
                  ? 'ring-1 ring-accent-500/25'
                  : 'ring-1 ring-blend-400/25'
            }`}
          >
            {c.tone === 'primary' && (
              <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-primary-400/15 blur-2xl" />
            )}
            {c.tone === 'accent' && (
              <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-accent-400/20 blur-2xl" />
            )}
            {c.tone === 'blend' && (
              <div className="pointer-events-none absolute -right-5 -top-5 h-20 w-20 rounded-full bg-blend-400/20 blur-2xl" />
            )}
            <p className="relative text-xs font-bold uppercase tracking-wider text-canvas-500">
              {c.label}
            </p>
            <p className="relative mt-2 text-3xl font-bold tabular-nums text-canvas-950 dark:text-white">
              {c.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card">
          <h2 className="text-lg font-semibold text-canvas-950 dark:text-white">
            Avg. response time (demo)
          </h2>
          <p className="mt-3 bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-4xl font-bold text-transparent dark:from-primary-400 dark:to-accent-400">
            {stats.avgHours}h
          </p>
          <p className="mt-3 text-sm text-canvas-500">
            Replace with SLA from first touch → resolved timestamps.
          </p>
        </div>
        <div className="surface-card">
          <h2 className="text-lg font-semibold text-canvas-950 dark:text-white">
            Most common issues
          </h2>
          <ul className="mt-4 space-y-3">
            {stats.topCats.map(([cat, n]) => {
              const max = stats.topCats[0]?.[1] ?? 1
              const w = Math.round((n / max) * 100)
              return (
                <li key={cat}>
                  <div className="flex justify-between text-sm">
                    <span className="capitalize text-canvas-800 dark:text-canvas-200">
                      {cat.replace('-', ' ')}
                    </span>
                    <span className="font-mono text-canvas-500">{n}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-canvas-200/90 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary-500 via-blend-400 to-accent-500"
                      style={{ width: `${w}%` }}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <div className="surface-card">
        <h2 className="text-lg font-semibold text-canvas-950 dark:text-white">
          Triage queue
        </h2>
        <p className="mt-1 text-xs text-canvas-500">
          Change status to simulate resident notifications.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl ring-1 ring-canvas-200/60 dark:ring-white/[0.06]">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-canvas-200/80 bg-canvas-50/90 text-xs font-bold uppercase tracking-wide text-canvas-500 dark:border-white/[0.07] dark:bg-white/[0.04]">
                <th className="py-3 pl-4 pr-4">Title</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Supports</th>
                <th className="py-3 pr-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {state.reports.map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-canvas-100 last:border-0 dark:border-white/[0.05]"
                >
                  <td className="py-3 pl-4 pr-4 font-medium text-canvas-900 dark:text-white">
                    {r.title}
                  </td>
                  <td className="py-3 pr-4 capitalize text-canvas-600 dark:text-canvas-400">
                    {r.category.replace('-', ' ')}
                  </td>
                  <td className="py-3 pr-4 tabular-nums text-canvas-800 dark:text-canvas-200">
                    {r.supportCount}
                  </td>
                  <td className="py-3 pr-4">
                    <select
                      value={r.status}
                      onChange={(e) =>
                        updateReportStatus(r.id, e.target.value as ReportStatus)
                      }
                      className="input-field max-w-[11rem] py-1.5 text-xs"
                    >
                      {(['pending', 'in_progress', 'resolved'] as const).map(
                        (s) => (
                          <option key={s} value={s}>
                            {statusLabel(s)}
                          </option>
                        ),
                      )}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="surface-card">
        <h2 className="text-lg font-semibold text-canvas-950 dark:text-white">
          Permit desk
        </h2>
        <ul className="mt-4 space-y-3">
          {state.permits.map((p) => (
            <li
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-canvas-200/70 bg-canvas-50/50 px-4 py-3 dark:border-white/[0.07] dark:bg-white/[0.03]"
            >
              <div>
                <p className="font-medium text-canvas-900 dark:text-white">
                  {p.applicantName}
                </p>
                <p className="text-xs capitalize text-canvas-500">
                  {p.type.replace('-', ' ')} ·{' '}
                  {new Date(p.submittedAt).toLocaleDateString()}
                </p>
              </div>
              <select
                value={p.status}
                onChange={(e) =>
                  updatePermitStatus(
                    p.id,
                    e.target.value as (typeof p)['status'],
                  )
                }
                className="input-field max-w-[10rem] py-1.5 text-xs"
              >
                <option value="submitted">Submitted</option>
                <option value="under_review">Under review</option>
                <option value="ready">Ready for pickup</option>
                <option value="rejected">Rejected</option>
              </select>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
