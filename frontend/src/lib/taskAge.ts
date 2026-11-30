import { parseISODate, toISODate } from './dates'

/**
 * Two weekly reviews have passed it by: the age is worth a second look.
 * Bold, not alarming.
 */
export const TASK_AGE_NOTICE_DAYS = 14

/**
 * About a month, i.e. four reviews without being done, scheduled or dropped.
 * That's the point to drop the task or reword it into something doable, so the
 * badge turns red.
 */
export const TASK_AGE_STALE_DAYS = 30

export type TaskAgeLevel = 'fresh' | 'notice' | 'stale'

/**
 * Whole calendar days, in the user's timezone, from the day the task was
 * created to `now`. A task added late yesterday is 1 day old this morning.
 * Null when the creation time is unknown.
 */
export function taskAgeDays(createdAt: string | null, now: Date = new Date()): number | null {
  if (createdAt == null) return null
  const created = parseISODate(toISODate(new Date(createdAt)))
  const today = parseISODate(toISODate(now))
  // Round, not floor: a DST shift makes one "day" 23 or 25 hours long.
  return Math.max(0, Math.round((today.getTime() - created.getTime()) / 86_400_000))
}

export function taskAgeLevel(days: number): TaskAgeLevel {
  if (days >= TASK_AGE_STALE_DAYS) return 'stale'
  if (days >= TASK_AGE_NOTICE_DAYS) return 'notice'
  return 'fresh'
}

export type TaskAgeUnit = 'days' | 'months' | 'years'

/**
 * The badge's compact form: days for the first month, then whole months, then
 * whole years, so it never grows past "12mo". Months are 30-day blocks; at this
 * scale "about 3 months" is all the badge needs to say.
 */
export function compactTaskAge(days: number): { n: number; unit: TaskAgeUnit } {
  if (days < 30) return { n: days, unit: 'days' }
  if (days < 365) return { n: Math.floor(days / 30), unit: 'months' }
  return { n: Math.floor(days / 365), unit: 'years' }
}
