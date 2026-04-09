import type { Announcement, GeoReport, PermitApplication, Poll } from '../types'
import { computeDisplayPriority } from '../lib/priority'

const now = new Date()
const iso = (d: Date) => d.toISOString()

function report(p: Omit<GeoReport, 'priority'>): GeoReport {
  return {
    ...p,
    priority: computeDisplayPriority(p.category, p.supportCount),
  }
}

export const INITIAL_REPORTS: GeoReport[] = [
  report({
    id: 'r1',
    title: 'Flooding along Santiago Street',
    category: 'flood',
    description: 'Knee-deep water after heavy rain; cars cannot pass.',
    lat: 14.6768,
    lng: 121.0434,
    status: 'in_progress',
    supportCount: 47,
    createdAt: iso(new Date(now.getTime() - 1000 * 60 * 60 * 5)),
  }),
  report({
    id: 'r2',
    title: 'Broken streetlight — corner of Rizal Ave',
    category: 'street-light',
    description: 'Dark spot; safety concern for students walking home.',
    lat: 14.6752,
    lng: 121.0451,
    status: 'pending',
    supportCount: 12,
    createdAt: iso(new Date(now.getTime() - 1000 * 60 * 60 * 26)),
  }),
  report({
    id: 'r3',
    title: 'Uncollected garbage — Day 4',
    category: 'trash',
    description: 'Waste pile attracting pests near daycare.',
    lat: 14.6744,
    lng: 121.0419,
    status: 'pending',
    supportCount: 31,
    createdAt: iso(new Date(now.getTime() - 1000 * 60 * 60 * 72)),
  }),
  report({
    id: 'r4',
    title: 'Loud construction before curfew',
    category: 'noise',
    description: 'Jackhammer past 9pm despite barangay ordinance.',
    lat: 14.6775,
    lng: 121.0462,
    status: 'resolved',
    supportCount: 8,
    createdAt: iso(new Date(now.getTime() - 1000 * 60 * 60 * 120)),
  }),
  report({
    id: 'r5',
    title: 'Sinkhole forming — roped off needed',
    category: 'road-damage',
    description: 'Asphalt cracking; immediate inspection requested.',
    lat: 14.6738,
    lng: 121.0445,
    status: 'pending',
    supportCount: 56,
    createdAt: iso(new Date(now.getTime() - 1000 * 60 * 60 * 8)),
  }),
]

export const INITIAL_PERMITS: PermitApplication[] = [
  {
    id: 'p1',
    type: 'clearance',
    applicantName: 'Maria L. Santos',
    submittedAt: iso(new Date(now.getTime() - 1000 * 60 * 60 * 24 * 2)),
    status: 'ready',
  },
  {
    id: 'p2',
    type: 'business',
    applicantName: 'Kubo Eatery (Tan)',
    submittedAt: iso(new Date(now.getTime() - 1000 * 60 * 60 * 5)),
    status: 'under_review',
  },
]

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'a1',
    author: 'Barangay Information Office',
    title: 'Garbage collection moved to Tuesday',
    body: 'Due to the holiday, pickup shifts to Tuesday 6am along all inner streets.',
    postedAt: iso(new Date(now.getTime() - 1000 * 60 * 60 * 6)),
    reactions: 24,
  },
  {
    id: 'a2',
    author: 'Captain Dela Cruz',
    title: 'Youth sports league registration',
    body: 'Bring birth certificate photocopy and barangay ID. Booth open Sat 8am–12nn.',
    postedAt: iso(new Date(now.getTime() - 1000 * 60 * 60 * 30)),
    reactions: 61,
  },
]

export const INITIAL_POLLS: Poll[] = [
  {
    id: 'poll1',
    question: 'Preferred curfew for minors on school nights?',
    options: [
      { id: 'o1', label: '9:00 PM', votes: 128 },
      { id: 'o2', label: '10:00 PM', votes: 204 },
      { id: 'o3', label: 'No change (8:00 PM)', votes: 45 },
    ],
    endsAt: iso(new Date(now.getTime() + 1000 * 60 * 60 * 24 * 5)),
  },
]

/** Rough heat radii for problem clusters (lat, lng, radius m, intensity 0–1). */
export const HEAT_ZONES: { lat: number; lng: number; radius: number; intensity: number }[] =
  [
    { lat: 14.6765, lng: 121.0435, radius: 220, intensity: 0.85 },
    { lat: 14.6745, lng: 121.042, radius: 180, intensity: 0.55 },
    { lat: 14.675, lng: 121.0455, radius: 150, intensity: 0.4 },
  ]
