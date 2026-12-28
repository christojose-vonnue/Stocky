import { describe, expect, it } from 'vitest'
import { dayLevels, openingRange, vwap } from './indicators'
import type { Candle } from './types'

const mk = (minutes: number, high: number, low: number, close: number, volume: number): Candle => ({
  date: 'd', minutes, open: close, high, low, close, volume,
})

describe('indicators', () => {
  it('vwap weights price by volume', () => {
    expect(vwap([mk(555, 10, 10, 10, 1), mk(560, 20, 20, 20, 3)])).toEqual([10, 17.5])
  })

  it('vwap at a candle never depends on later candles (no look-ahead)', () => {
    const cs = [mk(555, 11, 9, 10, 5), mk(560, 21, 19, 20, 3), mk(565, 31, 29, 30, 2)]
    expect(vwap(cs.slice(0, 2))).toEqual(vwap(cs).slice(0, 2))
  })

  it('opening range uses only the first candles', () => {
    const cs = [mk(555, 5, 1, 3, 1), mk(560, 9, 2, 4, 1), mk(565, 7, 3, 5, 1), mk(570, 100, 0.5, 6, 1)]
    expect(openingRange(cs, 3)).toEqual({ high: 9, low: 1 })
  })

  it('dayLevels returns the high, low and last close of a session', () => {
    const s = { date: 'd', candles: [mk(555, 5, 1, 3, 1), mk(560, 9, 2, 4, 1)] }
    expect(dayLevels(s)).toEqual({ high: 9, low: 1, close: 4 })
  })
})