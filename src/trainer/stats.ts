import type { Attempt } from './types'

export const MIN_ATTEMPTS = 200
export const RANDOM_SYMBOL = 'RANDOM'

export function summarise(name: string, list: Attempt[]) {
  const n = list.length
  const accuracy = n ? list.filter((a) => a.correct).length / n : 0
  // baseline: always guess the most common outcome in this group
  const counts = ['up', 'down', 'sideways'].map((d) => list.filter((a) => a.outcome === d).length)
  const baseline = n ? Math.max(...counts) / n : 0
  const margin = n ? 1.96 * Math.sqrt((accuracy * (1 - accuracy)) / n) : 0

  let verdict = 'too few attempts'
  if (n >= MIN_ATTEMPTS) {
    verdict = accuracy - margin > baseline ? 'above baseline' : 'no clear edge'
  }
  return { name, n, accuracy, baseline, margin, verdict }
}

export function groupBy(list: Attempt[], key: (a: Attempt, i: number) => string) {
  const groups = new Map<string, Attempt[]>()
  list.forEach((a, i) => {
    const k = key(a, i)
    groups.set(k, [...(groups.get(k) ?? []), a])
  })
  return [...groups].map(([name, group]) => summarise(name, group))
}

export function timeOfDay(cutoff: number) {
  if (cutoff < 690) return 'before 11:30'
  return cutoff < 810 ? '11:30 to 13:30' : 'after 13:30'
}