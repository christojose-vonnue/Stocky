import type { Candle, Session } from './types'

export interface Levels {
  high: number
  low: number
  close: number
}

// Running VWAP: at each candle, the volume-weighted average price of the day so far
export function vwap(candles: Candle[]): number[] {
  let priceVolume = 0
  let volume = 0
  return candles.map((c) => {
    const typical = (c.high + c.low + c.close) / 3
    priceVolume += typical * c.volume
    volume += c.volume
    return volume > 0 ? priceVolume / volume : typical
  })
}

// High and low of the first `count` candles (3 x 5 min = first 15 minutes)
export function openingRange(candles: Candle[], count = 3): { high: number; low: number } {
  const first = candles.slice(0, count)
  return {
    high: Math.max(...first.map((c) => c.high)),
    low: Math.min(...first.map((c) => c.low)),
  }
}

export function dayLevels(session: Session): Levels {
  const cs = session.candles
  return {
    high: Math.max(...cs.map((c) => c.high)),
    low: Math.min(...cs.map((c) => c.low)),
    close: cs[cs.length - 1]!.close,
  }
}