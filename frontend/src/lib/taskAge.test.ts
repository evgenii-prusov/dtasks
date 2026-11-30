import { describe, expect, it } from 'vitest'
import { taskAgeDays, taskAgeLevel } from './taskAge'

describe('taskAgeDays', () => {
  it('is unknown without a creation time', () => {
    expect(taskAgeDays(null)).toBeNull()
  })

  it('counts calendar days, not 24-hour spans', () => {
    // Created at 23:30 local time, looked at 00:30 local time the next day.
    const created = new Date(2026, 10, 29, 23, 30).toISOString()
    expect(taskAgeDays(created, new Date(2026, 10, 30, 0, 30))).toBe(1)
  })

  it('is zero on the day the task was added', () => {
    const created = new Date(2026, 10, 30, 8, 0).toISOString()
    expect(taskAgeDays(created, new Date(2026, 10, 30, 22, 0))).toBe(0)
  })

  it('stays whole across a DST change', () => {
    const created = new Date(2026, 2, 1, 12, 0).toISOString()
    expect(taskAgeDays(created, new Date(2026, 3, 1, 12, 0))).toBe(31)
  })

  it('never goes negative when the client clock is behind', () => {
    const created = new Date(2026, 10, 30, 12, 0).toISOString()
    expect(taskAgeDays(created, new Date(2026, 10, 29, 12, 0))).toBe(0)
  })
})

describe('taskAgeLevel', () => {
  it.each([
    [0, 'fresh'],
    [13, 'fresh'],
    [14, 'notice'],
    [29, 'notice'],
    [30, 'stale'],
    [400, 'stale'],
  ] as const)('%i days is %s', (days, level) => {
    expect(taskAgeLevel(days)).toBe(level)
  })
})
