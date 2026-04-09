import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import type { GeoReport } from '../types'

export default function Home() {
  const {
    state,
    addReport,
    pushNotification,
    votePoll,
    reactAnnouncement,
    upvote,
  } = useApp()

  function triggerEmergency() {
    if (!navigator.geolocation) {
      pushNotification('Emergency: geolocation not available — call 911 / local rescue.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        const r: Omit<
          GeoReport,
          'id' | 'priority' | 'supportCount' | 'createdAt'
        > = {
          title: 'Emergency alert (resident)',
          category: 'medical',
          description: 'One-tap emergency from BarangayConnect prototype.',
          lat: latitude,
          lng: longitude,
          status: 'pending',
        }
        addReport(r)
        pushNotification(
          'Emergency ping received — officials notified (demo). Location captured.',
        )
      },
      () => {
        addReport({
          title: 'Emergency alert (resident)',
          category: 'medical',
          description: 'One-tap emergency — location permission denied; follow up manually.',
          lat: 14.676,
          lng: 121.0437,
          status: 'pending',
        })
        pushNotification('Emergency logged with hall default coordinates (permission denied).')
      },
    )
  }

  const top = [...state.reports]
    .sort((a, b) => b.supportCount - a.supportCount)
    .slice(0, 3)

  return (
    <div className="space-y-14">
      <section className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-accent-300">
            Hyper-local · digital hall
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-[1.08] tracking-tight text-canvas-950 dark:text-white md:text-5xl md:leading-[1.06]">
            Your barangay,{' '}
            <span className="bg-gradient-to-r from-primary-600 via-primary-500 to-accent-500 bg-clip-text text-transparent dark:from-primary-400 dark:via-accent-400 dark:to-accent-300">
              connected
            </span>{' '}
            and responsive.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-canvas-600 dark:text-canvas-300">
            Maps, smart priorities, support votes, permits, and official
            analytics — in one calm, modern workspace.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/reports" className="btn-primary">
              File a report
            </Link>
            <Link to="/map" className="btn-ghost">
              Live map
            </Link>
            <button
              type="button"
              onClick={triggerEmergency}
              className="inline-flex items-center justify-center rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-red-600/25 transition hover:bg-red-500 active:scale-[0.98]"
            >
              Emergency
            </button>
          </div>
        </div>
        <div className="surface-card p-6 lg:p-8">
          <h2 className="text-base font-semibold text-canvas-900 dark:text-white">
            Safety & alerts (demo)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-canvas-600 dark:text-canvas-400">
            Hook this panel to SMS, blast calls, or push — same UI pattern.
          </p>
          <ul className="mt-5 space-y-2.5 text-sm">
            <li className="flex items-start gap-3 rounded-xl bg-primary-50/90 px-4 py-3 text-canvas-800 ring-1 ring-primary-500/10 dark:bg-primary-950/35 dark:text-primary-100 dark:ring-primary-500/20">
              <span className="text-base" aria-hidden>
                🌧️
              </span>
              <span>Flood watch — river above normal (sample alert)</span>
            </li>
            <li className="flex items-start gap-3 rounded-xl bg-accent-50/90 px-4 py-3 text-canvas-800 ring-1 ring-accent-500/15 dark:bg-accent-950/40 dark:text-accent-100 dark:ring-accent-500/20">
              <span className="text-base" aria-hidden>
                📣
              </span>
              <span>Evacuation center: covered court — bring IDs</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-lg font-bold text-canvas-950 dark:text-white">
            Announcements
          </h2>
          <div className="mt-5 space-y-4">
            {state.announcements.map((a) => (
              <article key={a.id} className="surface-card">
                <p className="text-xs font-semibold text-primary-700 dark:text-accent-300">
                  {a.author}
                </p>
                <h3 className="mt-1.5 text-lg font-semibold text-canvas-950 dark:text-white">
                  {a.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-canvas-600 dark:text-canvas-400">
                  {a.body}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => reactAnnouncement(a.id)}
                    className="rounded-full bg-gradient-to-r from-primary-500/15 to-accent-500/15 px-4 py-1.5 text-sm font-medium text-canvas-800 ring-1 ring-primary-500/20 transition hover:from-primary-500/25 hover:to-accent-500/25 dark:text-canvas-100 dark:ring-white/15"
                  >
                    Support · {a.reactions}
                  </button>
                  <span className="text-xs text-canvas-500">
                    {new Date(a.postedAt).toLocaleDateString()}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-lg font-bold text-canvas-950 dark:text-white">
            Community poll
          </h2>
          {state.polls.map((poll) => {
            const total = poll.options.reduce((s, o) => s + o.votes, 0)
            return (
              <div key={poll.id} className="surface-card mt-5">
                <p className="font-semibold text-canvas-900 dark:text-white">
                  {poll.question}
                </p>
                <p className="mt-1 text-xs text-canvas-500">
                  Closes {new Date(poll.endsAt).toLocaleString()}
                </p>
                <ul className="mt-5 space-y-3">
                  {poll.options.map((o) => {
                    const pct = total ? Math.round((o.votes / total) * 100) : 0
                    return (
                      <li key={o.id}>
                        <button
                          type="button"
                          onClick={() => votePoll(poll.id, o.id)}
                          className="w-full rounded-xl border border-canvas-200/80 bg-canvas-50/50 px-3.5 py-2.5 text-left text-sm text-canvas-800 transition hover:border-primary-300/80 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-canvas-200 dark:hover:border-accent-500/35 dark:hover:bg-white/[0.06]"
                        >
                          <div className="flex justify-between gap-2">
                            <span>{o.label}</span>
                            <span className="font-mono text-xs text-canvas-500">
                              {pct}%
                            </span>
                          </div>
                          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-canvas-200/80 dark:bg-white/10">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-primary-500 via-blend-400 to-accent-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}

          <div className="surface-card mt-8">
            <h3 className="font-semibold text-canvas-900 dark:text-white">
              Top supported reports
            </h3>
            <ol className="mt-4 space-y-2 text-sm">
              {top.map((r, i) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-canvas-100/80 px-3.5 py-2.5 dark:bg-white/[0.04]"
                >
                  <span className="text-canvas-700 dark:text-canvas-200">
                    {i + 1}. {r.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => upvote(r.id)}
                    className="shrink-0 text-xs font-semibold text-primary-600 hover:text-accent-600 dark:text-accent-300 dark:hover:text-accent-200"
                  >
                    +1 · {r.supportCount}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  )
}
