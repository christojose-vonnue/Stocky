import { describe, expect, it } from 'vitest'
import { resample } from './resample'
import { cleanSessions, groupSessions } from './sessions'
import type { Candle } from './types'

const candle = (date: string, minutes: number, price: number, spread = 0): Candle => ({
  date, minutes, open: price, high: price + spread, low: price - spread, close: price, volume: 10,
})

// 75 flat five-minute candles = one full session at a fixed price
const day = (date: string, price: number): Candle[] =>
  Array.from({ length: 75 }, (_, i) => candle(date, 555 + i * 5, price))

describe('resample', () => {
  it('merges five 1-minute candles into one 5-minute candle', () => {
    const ones: Candle[] = [
      { date: 'd', minutes: 555, open: 100, high: 103, low: 99, close: 101, volume: 1 },
      { date: 'd', minutes: 556, open: 101, high: 105, low: 100, close: 102, volume: 2 },
      { date: 'd', minutes: 557, open: 102, high: 104, low: 98, close: 103, volume: 3 },
      { date: 'd', minutes: 558, open: 103, high: 104, low: 101, close: 102, volume: 4 },
      { date: 'd', minutes: 559, open: 102, high: 103, low: 100, close: 104, volume: 5 },
      { date: 'd', minutes: 560, open: 104, high: 106, low: 104, close: 105, volume: 6 },
    ]
    const out = resample(ones, 5)
    expect(out).toHaveLength(2)
    expect(out[0]).toMatchObject({ minutes: 555, open: 100, high: 105, low: 98, close: 104, volume: 15 })
    expect(out[1]).toMatchObject({ minutes: 560, open: 104 })
  })

  it('never merges candles from different days', () => {
    expect(resample([candle('a', 555, 1), candle('b', 555, 1)], 5)).toHaveLength(2)
  })
})

describe('sessions', () => {
  it('groups candles by date', () => {
    expect(groupSessions([...day('a', 100), ...day('b', 100)]).map((s) => s.date)).toEqual(['a', 'b'])
  })

  it('drops a split-sized gap and the session after it', () => {
    const all = groupSessions([
      ...day('d1', 100), ...day('d2', 100), ...day('d3', 50), ...day('d4', 50), ...day('d5', 50),
    ])
    expect(cleanSessions(all).map((s) => s.date)).toEqual(['d1', 'd2', 'd5'])
  })

  it('drops short sessions', () => {
    const short = day('a', 100).slice(0, 20)
    expect(cleanSessions(groupSessions(short))).toHaveLength(0)
  })
})