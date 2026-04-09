export type Priority = 'urgent' | 'medium' | 'low'

export type ReportStatus = 'pending' | 'in_progress' | 'resolved'

export interface GeoReport {
  id: string
  title: string
  category: string
  description: string
  lat: number
  lng: number
  priority: Priority
  status: ReportStatus
  supportCount: number
  createdAt: string
  imagePreview?: string
}

export type PermitType = 'clearance' | 'business' | 'residency'

export type PermitStatus = 'submitted' | 'under_review' | 'ready' | 'rejected'

export interface PermitApplication {
  id: string
  type: PermitType
  applicantName: string
  submittedAt: string
  status: PermitStatus
  notes?: string
}

export interface Announcement {
  id: string
  author: string
  title: string
  body: string
  postedAt: string
  reactions: number
}

export interface Poll {
  id: string
  question: string
  options: { id: string; label: string; votes: number }[]
  endsAt: string
}

export interface AppNotification {
  id: string
  message: string
  time: string
  read: boolean
}
