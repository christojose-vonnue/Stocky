import { describe, expect, it } from 'vitest'
import { score } from './scoring'

const candle = (close: number, high = close, low = close) =>
  ({ date: '2020-01-01', minutes: 555, open: close, high, low, close, volume: 1 })
const visible = [candle(100, 110, 90)] // range 20, so sideways is within 5
const flat = (close: number) => Array.from({ length: 12 }, () => candle(close))

describe('score', () => {
  it('calls up, down and sideways', () => {
    expect(score(visible, flat(106)).outcome).toBe('up')
    expect(score(visible, flat(94)).outcome).toBe('down')
    expect(score(visible, flat(103)).outcome).toBe('sideways')
  })

  it('ignores candles after the horizon', () => {
    expect(score(visible, [...flat(103), candle(200)]).outcome).toBe('sideways')
  })
})