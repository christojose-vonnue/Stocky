import { describe, expect, it } from 'vitest'
import { summarise } from './stats'
import type { Attempt } from './types'

const make = (n: number, right: number): Attempt[] =>
  Array.from({ length: n }, (_, i) => ({
    direction: 'up', confidence: 'low', pattern: 'range', reason: 'test',
    symbol: 'X', date: '2020-01-01', cutoff: 700, movePct: 0,
    outcome: (['up', 'down', 'sideways'] as const)[i % 3]!,
    correct: i < right,
  }))

describe('summarise', () => {
  it('refuses a verdict on small samples', () => {
    expect(summarise('a', make(30, 30)).verdict).toBe('too few attempts')
  })

  it('compares accuracy minus margin with the baseline', () => {
    expect(summarise('a', make(300, 150)).verdict).toBe('above baseline')
    expect(summarise('a', make(300, 105)).verdict).toBe('no clear edge')
  })
})