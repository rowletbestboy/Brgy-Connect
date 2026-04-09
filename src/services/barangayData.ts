import { computeDisplayPriority } from '../lib/priority'
import { getSupabase } from '../lib/supabase'
import type {
  Announcement,
  AppNotification,
  GeoReport,
  PermitApplication,
  PermitType,
  Poll,
  PermitStatus,
  ReportStatus,
} from '../types'
import { HEAT_ZONES as FALLBACK_HEAT } from '../data/seed'

type PollOption = { id: string; label: string; votes: number }

function asPollOptions(raw: unknown): PollOption[] {
  if (!Array.isArray(raw)) return []
  return raw.map((o) => {
    const x = o as Record<string, unknown>
    return {
      id: String(x.id ?? ''),
      label: String(x.label ?? ''),
      votes: Number(x.votes ?? 0),
    }
  })
}

export function rowToReport(r: {
  id: string
  title: string
  category: string
  description: string
  lat: number
  lng: number
  status: string
  support_count: number
  created_at: string
  image_url: string | null
}): GeoReport {
  const supportCount = r.support_count
  return {
    id: r.id,
    title: r.title,
    category: r.category,
    description: r.description,
    lat: r.lat,
    lng: r.lng,
    status: r.status as ReportStatus,
    supportCount,
    createdAt: r.created_at,
    imagePreview: r.image_url ?? undefined,
    priority: computeDisplayPriority(r.category, supportCount),
  }
}

export async function fetchAllRemote(): Promise<{
  reports: GeoReport[]
  permits: PermitApplication[]
  announcements: Announcement[]
  polls: Poll[]
  notifications: AppNotification[]
  heatZones: { lat: number; lng: number; radius: number; intensity: number }[]
}> {
  const sb = getSupabase()

  const [
    reportsRes,
    permitsRes,
    announcementsRes,
    pollsRes,
    notificationsRes,
    heatRes,
  ] = await Promise.all([
    sb.from('reports').select('*').order('created_at', { ascending: false }),
    sb.from('permits').select('*').order('submitted_at', { ascending: false }),
    sb.from('announcements').select('*').order('posted_at', { ascending: false }),
    sb.from('polls').select('*').order('ends_at', { ascending: true }),
    sb.from('notifications').select('*').order('created_at', { ascending: false }),
    sb.from('heat_zones').select('lat, lng, radius, intensity'),
  ])

  const errors = [
    reportsRes.error,
    permitsRes.error,
    announcementsRes.error,
    pollsRes.error,
    notificationsRes.error,
    heatRes.error,
  ].filter(Boolean)
  if (errors.length > 0) {
    throw new Error(errors.map((e) => e?.message).join('; '))
  }

  const reports = (reportsRes.data ?? []).map((row) =>
    rowToReport(
      row as unknown as Parameters<typeof rowToReport>[0],
    ),
  )

  const permits: PermitApplication[] = (permitsRes.data ?? []).map((p) => ({
    id: p.id as string,
    type: p.type as PermitType,
    applicantName: p.applicant_name as string,
    submittedAt: p.submitted_at as string,
    status: p.status as PermitStatus,
    notes: (p.notes as string | null) ?? undefined,
  }))

  const announcements: Announcement[] = (announcementsRes.data ?? []).map(
    (a) => ({
      id: a.id as string,
      author: a.author as string,
      title: a.title as string,
      body: a.body as string,
      postedAt: a.posted_at as string,
      reactions: a.reactions as number,
    }),
  )

  const polls: Poll[] = (pollsRes.data ?? []).map((p) => ({
    id: p.id as string,
    question: p.question as string,
    options: asPollOptions(p.options),
    endsAt: p.ends_at as string,
  }))

  const notifications: AppNotification[] = (
    notificationsRes.data ?? []
  ).map((n) => ({
    id: n.id as string,
    message: n.message as string,
    time: n.created_at as string,
    read: n.read as boolean,
  }))

  const hz = heatRes.data ?? []
  const heatZones =
    hz.length > 0
      ? hz.map((z) => ({
          lat: z.lat as number,
          lng: z.lng as number,
          radius: z.radius as number,
          intensity: z.intensity as number,
        }))
      : FALLBACK_HEAT

  return {
    reports,
    permits,
    announcements,
    polls,
    notifications,
    heatZones,
  }
}

export async function remoteIncrementReportSupport(id: string): Promise<void> {
  const sb = getSupabase()
  const { error } = await sb.rpc('increment_report_support', { rid: id })
  if (error) throw error
}

export async function remoteInsertReport(
  payload: Omit<
    GeoReport,
    'id' | 'priority' | 'supportCount' | 'createdAt' | 'imagePreview'
  > & { image_url?: string | null },
): Promise<GeoReport> {
  const sb = getSupabase()
  const { data, error } = await sb
    .from('reports')
    .insert({
      title: payload.title,
      category: payload.category,
      description: payload.description,
      lat: payload.lat,
      lng: payload.lng,
      status: payload.status,
      support_count: 1,
      image_url: payload.image_url ?? null,
    })
    .select('*')
    .single()
  if (error) throw error
  return rowToReport(data as unknown as Parameters<typeof rowToReport>[0])
}

export async function remoteUpdateReportStatus(
  id: string,
  status: ReportStatus,
): Promise<void> {
  const sb = getSupabase()
  const { error } = await sb.from('reports').update({ status }).eq('id', id)
  if (error) throw error
}

export async function remoteInsertPermit(
  type: PermitType,
  applicantName: string,
  userId: string,
): Promise<void> {
  const sb = getSupabase()
  const { error } = await sb.from('permits').insert({
    type,
    applicant_name: applicantName,
    status: 'submitted',
    user_id: userId,
  })
  if (error) throw error
}

export async function remoteUpdatePermitStatus(
  id: string,
  status: PermitStatus,
): Promise<void> {
  const sb = getSupabase()
  const { error } = await sb.from('permits').update({ status }).eq('id', id)
  if (error) throw error
}

export async function remoteVotePoll(
  pollId: string,
  optionId: string,
): Promise<void> {
  const sb = getSupabase()
  const { error } = await sb.rpc('vote_poll_option', {
    poll_id: pollId,
    option_key: optionId,
  })
  if (error) throw error
}

export async function remoteIncrementAnnouncementReaction(
  id: string,
): Promise<void> {
  const sb = getSupabase()
  const { error } = await sb.rpc('increment_announcement_reaction', {
    aid: id,
  })
  if (error) throw error
}

export async function remoteInsertNotification(
  message: string,
): Promise<void> {
  const sb = getSupabase()
  const { error } = await sb
    .from('notifications')
    .insert({ message, read: false })
  if (error) throw error
}

export async function remoteMarkNotificationRead(id: string): Promise<void> {
  const sb = getSupabase()
  const { error } = await sb
    .from('notifications')
    .update({ read: true })
    .eq('id', id)
  if (error) throw error
}
