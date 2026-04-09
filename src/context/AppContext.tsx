import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from 'react'
import type {
  AppNotification,
  GeoReport,
  PermitApplication,
  PermitStatus,
  ReportStatus,
} from '../types'
import { computeDisplayPriority } from '../lib/priority'
import {
  HEAT_ZONES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_PERMITS,
  INITIAL_POLLS,
  INITIAL_REPORTS,
} from '../data/seed'
import type { Announcement, Poll } from '../types'
import { isSupabaseConfigured } from '../lib/supabase'
import { useAuth } from './AuthContext'
import {
  fetchAllRemote,
  remoteIncrementAnnouncementReaction,
  remoteIncrementReportSupport,
  remoteInsertNotification,
  remoteInsertPermit,
  remoteInsertReport,
  remoteMarkNotificationRead,
  remoteUpdatePermitStatus,
  remoteUpdateReportStatus,
  remoteVotePoll,
} from '../services/barangayData'

type State = {
  reports: GeoReport[]
  permits: PermitApplication[]
  announcements: Announcement[]
  polls: Poll[]
  notifications: AppNotification[]
  heatZones: typeof HEAT_ZONES
}

const LOCAL_INITIAL: State = {
  reports: INITIAL_REPORTS,
  permits: INITIAL_PERMITS,
  announcements: INITIAL_ANNOUNCEMENTS,
  polls: INITIAL_POLLS,
  notifications: [
    {
      id: 'n0',
      message: 'Welcome to BarangayConnect — local demo data is loaded.',
      time: new Date().toISOString(),
      read: true,
    },
  ],
  heatZones: HEAT_ZONES,
}

/** UI while fetching from Supabase (map still has fallback heat zones). */
const EMPTY_REMOTE: State = {
  reports: [],
  permits: [],
  announcements: [],
  polls: [],
  notifications: [],
  heatZones: HEAT_ZONES,
}

type Action =
  | { type: 'HYDRATE'; state: State }
  | { type: 'UPVOTE'; id: string }
  | {
      type: 'ADD_REPORT'
      report: Omit<GeoReport, 'id' | 'priority' | 'supportCount' | 'createdAt'>
    }
  | { type: 'UPDATE_REPORT_STATUS'; id: string; status: ReportStatus }
  | {
      type: 'ADD_PERMIT'
      permit: Omit<PermitApplication, 'id' | 'submittedAt' | 'status'>
    }
  | { type: 'UPDATE_PERMIT_STATUS'; id: string; status: PermitStatus }
  | { type: 'VOTE_POLL'; pollId: string; optionId: string }
  | { type: 'REACT_ANNOUNCEMENT'; id: string }
  | { type: 'PUSH_NOTIFICATION'; message: string }
  | { type: 'MARK_NOTIFICATION_READ'; id: string }

function recomputePriorities(reports: GeoReport[]): GeoReport[] {
  return reports.map((r) => ({
    ...r,
    priority: computeDisplayPriority(r.category, r.supportCount),
  }))
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'HYDRATE':
      return action.state
    case 'UPVOTE': {
      const reports = state.reports.map((r) =>
        r.id === action.id ? { ...r, supportCount: r.supportCount + 1 } : r,
      )
      return { ...state, reports: recomputePriorities(reports) }
    }
    case 'ADD_REPORT': {
      const id = `r-${Date.now()}`
      const r: GeoReport = {
        ...action.report,
        id,
        supportCount: 1,
        createdAt: new Date().toISOString(),
        priority: computeDisplayPriority(action.report.category, 1),
      }
      return {
        ...state,
        reports: recomputePriorities([r, ...state.reports]),
        notifications: [
          {
            id: `n-${Date.now()}`,
            message: `New report submitted: ${r.title}`,
            time: new Date().toISOString(),
            read: false,
          },
          ...state.notifications,
        ],
      }
    }
    case 'UPDATE_REPORT_STATUS': {
      const reports = state.reports.map((r) =>
        r.id === action.id ? { ...r, status: action.status } : r,
      )
      const title = reports.find((x) => x.id === action.id)?.title ?? 'Report'
      return {
        ...state,
        reports,
        notifications: [
          {
            id: `n-${Date.now()}`,
            message: `${title} → ${action.status.replace('_', ' ')}`,
            time: new Date().toISOString(),
            read: false,
          },
          ...state.notifications,
        ],
      }
    }
    case 'ADD_PERMIT': {
      const p: PermitApplication = {
        ...action.permit,
        id: `p-${Date.now()}`,
        submittedAt: new Date().toISOString(),
        status: 'submitted',
      }
      return {
        ...state,
        permits: [p, ...state.permits],
        notifications: [
          {
            id: `n-${Date.now()}`,
            message: `Permit application received: ${p.type}`,
            time: new Date().toISOString(),
            read: false,
          },
          ...state.notifications,
        ],
      }
    }
    case 'UPDATE_PERMIT_STATUS': {
      return {
        ...state,
        permits: state.permits.map((p) =>
          p.id === action.id ? { ...p, status: action.status } : p,
        ),
      }
    }
    case 'VOTE_POLL': {
      return {
        ...state,
        polls: state.polls.map((poll) =>
          poll.id !== action.pollId
            ? poll
            : {
                ...poll,
                options: poll.options.map((o) =>
                  o.id === action.optionId
                    ? { ...o, votes: o.votes + 1 }
                    : o,
                ),
              },
        ),
      }
    }
    case 'REACT_ANNOUNCEMENT': {
      return {
        ...state,
        announcements: state.announcements.map((a) =>
          a.id === action.id ? { ...a, reactions: a.reactions + 1 } : a,
        ),
      }
    }
    case 'PUSH_NOTIFICATION': {
      return {
        ...state,
        notifications: [
          {
            id: `n-${Date.now()}`,
            message: action.message,
            time: new Date().toISOString(),
            read: false,
          },
          ...state.notifications,
        ],
      }
    }
    case 'MARK_NOTIFICATION_READ': {
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.id ? { ...n, read: true } : n,
        ),
      }
    }
    default:
      return state
  }
}

async function pullRemote(): Promise<State> {
  const data = await fetchAllRemote()
  return {
    reports: data.reports,
    permits: data.permits,
    announcements: data.announcements,
    polls: data.polls,
    notifications: data.notifications,
    heatZones: data.heatZones,
  }
}

type AppContextValue = {
  state: State
  persistence: 'local' | 'supabase'
  persistenceReady: boolean
  upvote: (id: string) => void
  addReport: (
    r: Omit<GeoReport, 'id' | 'priority' | 'supportCount' | 'createdAt'>,
  ) => void
  updateReportStatus: (id: string, status: ReportStatus) => void
  addPermit: (
    p: Omit<PermitApplication, 'id' | 'submittedAt' | 'status'>,
  ) => void
  updatePermitStatus: (id: string, status: PermitStatus) => void
  votePoll: (pollId: string, optionId: string) => void
  reactAnnouncement: (id: string) => void
  pushNotification: (message: string) => void
  markNotificationRead: (id: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const useRemote = isSupabaseConfigured()
  const { user } = useAuth()
  const [persistenceReady, setPersistenceReady] = useState(!useRemote)
  const [state, dispatch] = useReducer(
    reducer,
    useRemote ? EMPTY_REMOTE : LOCAL_INITIAL,
  )

  useEffect(() => {
    if (!useRemote) return
    let cancelled = false
    ;(async () => {
      try {
        const next = await pullRemote()
        if (!cancelled) dispatch({ type: 'HYDRATE', state: next })
      } catch (e) {
        console.error('[BarangayConnect] Supabase load failed, using local seed.', e)
        if (!cancelled) dispatch({ type: 'HYDRATE', state: LOCAL_INITIAL })
      } finally {
        if (!cancelled) setPersistenceReady(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [useRemote, user?.id])

  const upvote = useCallback(
    async (id: string) => {
      if (useRemote) {
        if (!user?.id) {
          console.warn('[BarangayConnect] Sign in to support a report.')
          return
        }
        try {
          await remoteIncrementReportSupport(id)
          dispatch({ type: 'HYDRATE', state: await pullRemote() })
        } catch (e) {
          console.error(e)
        }
      } else {
        dispatch({ type: 'UPVOTE', id })
      }
    },
    [useRemote, user?.id],
  )

  const addReport = useCallback(
    async (
      r: Omit<GeoReport, 'id' | 'priority' | 'supportCount' | 'createdAt'>,
    ) => {
      if (useRemote) {
        if (!user?.id) {
          console.warn('[BarangayConnect] Sign in to file a report.')
          return
        }
        try {
          const { imagePreview: _ip, ...rest } = r
          void _ip
          await remoteInsertReport({
            ...rest,
            image_url: null,
          })
          dispatch({ type: 'HYDRATE', state: await pullRemote() })
        } catch (e) {
          console.error(e)
        }
      } else {
        dispatch({ type: 'ADD_REPORT', report: r })
      }
    },
    [useRemote, user?.id],
  )

  const updateReportStatus = useCallback(
    async (id: string, status: ReportStatus) => {
      if (useRemote) {
        try {
          await remoteUpdateReportStatus(id, status)
          dispatch({ type: 'HYDRATE', state: await pullRemote() })
        } catch (e) {
          console.error(e)
        }
      } else {
        dispatch({ type: 'UPDATE_REPORT_STATUS', id, status })
      }
    },
    [useRemote],
  )

  const addPermit = useCallback(
    async (p: Omit<PermitApplication, 'id' | 'submittedAt' | 'status'>) => {
      if (useRemote) {
        const uid = user?.id
        if (!uid) {
          console.warn('[BarangayConnect] Sign in to submit a permit.')
          return
        }
        try {
          await remoteInsertPermit(p.type, p.applicantName, uid)
          dispatch({ type: 'HYDRATE', state: await pullRemote() })
        } catch (e) {
          console.error(e)
        }
      } else {
        dispatch({ type: 'ADD_PERMIT', permit: p })
      }
    },
    [useRemote, user?.id],
  )

  const updatePermitStatus = useCallback(
    async (id: string, status: PermitStatus) => {
      if (useRemote) {
        try {
          await remoteUpdatePermitStatus(id, status)
          dispatch({ type: 'HYDRATE', state: await pullRemote() })
        } catch (e) {
          console.error(e)
        }
      } else {
        dispatch({ type: 'UPDATE_PERMIT_STATUS', id, status })
      }
    },
    [useRemote],
  )

  const votePoll = useCallback(
    async (pollId: string, optionId: string) => {
      if (useRemote) {
        if (!user?.id) {
          console.warn('[BarangayConnect] Sign in to vote.')
          return
        }
        try {
          await remoteVotePoll(pollId, optionId)
          dispatch({ type: 'HYDRATE', state: await pullRemote() })
        } catch (e) {
          console.error(e)
        }
      } else {
        dispatch({ type: 'VOTE_POLL', pollId, optionId })
      }
    },
    [useRemote, user?.id],
  )

  const reactAnnouncement = useCallback(
    async (id: string) => {
      if (useRemote) {
        if (!user?.id) {
          console.warn('[BarangayConnect] Sign in to react.')
          return
        }
        try {
          await remoteIncrementAnnouncementReaction(id)
          dispatch({ type: 'HYDRATE', state: await pullRemote() })
        } catch (e) {
          console.error(e)
        }
      } else {
        dispatch({ type: 'REACT_ANNOUNCEMENT', id })
      }
    },
    [useRemote, user?.id],
  )

  const pushNotification = useCallback(
    async (message: string) => {
      if (useRemote) {
        if (!user?.id) {
          console.warn('[BarangayConnect] Sign in to post alerts to the feed.')
          return
        }
        try {
          await remoteInsertNotification(message)
          dispatch({ type: 'HYDRATE', state: await pullRemote() })
        } catch (e) {
          console.error(e)
        }
      } else {
        dispatch({ type: 'PUSH_NOTIFICATION', message })
      }
    },
    [useRemote, user?.id],
  )

  const markNotificationRead = useCallback(
    async (id: string) => {
      if (useRemote) {
        if (!user?.id) return
        try {
          await remoteMarkNotificationRead(id)
          dispatch({ type: 'HYDRATE', state: await pullRemote() })
        } catch (e) {
          console.error(e)
        }
      } else {
        dispatch({ type: 'MARK_NOTIFICATION_READ', id })
      }
    },
    [useRemote, user?.id],
  )

  const value = useMemo(
    () => ({
      state,
      persistence: useRemote ? ('supabase' as const) : ('local' as const),
      persistenceReady,
      upvote,
      addReport,
      updateReportStatus,
      addPermit,
      updatePermitStatus,
      votePoll,
      reactAnnouncement,
      pushNotification,
      markNotificationRead,
    }),
    [
      state,
      useRemote,
      persistenceReady,
      upvote,
      addReport,
      updateReportStatus,
      addPermit,
      updatePermitStatus,
      votePoll,
      reactAnnouncement,
      pushNotification,
      markNotificationRead,
    ],
  )

  if (useRemote && !persistenceReady) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-3 bg-canvas-50 px-6 font-sans text-canvas-600 dark:bg-canvas-950 dark:text-canvas-300">
        <p className="text-sm font-medium text-canvas-800 dark:text-canvas-200">
          Loading community data…
        </p>
        <p className="max-w-sm text-center text-xs text-canvas-500">
          Fetching from Supabase. If this hangs, check your project URL, anon
          key, and that the SQL schema was applied.
        </p>
      </div>
    )
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components -- useApp is the public consumer API
export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
