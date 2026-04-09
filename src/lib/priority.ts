import type { Priority } from '../types'

/** Category → base urgency (flood and emergency categories rank highest). */
const CATEGORY_WEIGHT: Record<string, number> = {
  flood: 100,
  fire: 100,
  medical: 100,
  landslide: 90,
  'road-damage': 55,
  'street-light': 42,
  trash: 38,
  drainage: 45,
  noise: 18,
  other: 25,
}

export function categoryBaseWeight(category: string): number {
  const key = category.toLowerCase().replace(/\s+/g, '-')
  return CATEGORY_WEIGHT[key] ?? CATEGORY_WEIGHT.other
}

/** Blend automatic category weight with community support. */
export function computeDisplayPriority(
  category: string,
  supportCount: number,
): Priority {
  const base = categoryBaseWeight(category)
  const boosted = base + Math.min(supportCount * 3, 25)
  if (boosted >= 75) return 'urgent'
  if (boosted >= 40) return 'medium'
  return 'low'
}

export function priorityLabel(p: Priority): string {
  if (p === 'urgent') return 'Urgent'
  if (p === 'medium') return 'Medium'
  return 'Low'
}
