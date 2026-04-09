import type { Priority } from '../types'
import { priorityLabel } from '../lib/priority'

const styles: Record<Priority, string> = {
  urgent:
    'bg-red-500/12 text-red-700 ring-1 ring-red-500/25 dark:bg-red-500/15 dark:text-red-300 dark:ring-red-400/30',
  medium:
    'bg-blend-200/80 text-blend-800 ring-1 ring-blend-400/35 dark:bg-blend-500/20 dark:text-blend-200 dark:ring-blend-400/25',
  low: 'bg-primary-500/12 text-primary-800 ring-1 ring-primary-500/25 dark:bg-primary-500/15 dark:text-primary-300 dark:ring-primary-400/25',
}

const dot: Record<Priority, string> = {
  urgent: 'text-red-500',
  medium: 'text-blend-500 dark:text-blend-300',
  low: 'text-primary-500 dark:text-primary-400',
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide ${styles[priority]}`}
    >
      <span className={`mr-1 ${dot[priority]}`} aria-hidden>
        ●
      </span>
      {priorityLabel(priority)}
    </span>
  )
}
