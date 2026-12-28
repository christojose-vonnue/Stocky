import { MARKET_OPEN, type Candle } from './types'

// Merge 1-minute candles into `size`-minute candles. Input must be sorted by time.
export function resample(candles: Candle[], size = 5): Candle[] {
  const out: Candle[] = []
  let current: Candle | undefined
  let currentKey = ''

  for (const c of candles) {
    const start = MARKET_OPEN + Math.floor((c.minutes - MARKET_OPEN) / size) * size
    const key = `${c.date}|${start}`

    if (current && key === currentKey) {
      current.high = Math.max(current.high, c.high)
      current.low = Math.min(current.low, c.low)
      current.close = c.close // the last candle in the bucket sets the close
      current.volume += c.volume
    } else {
      current = { ...c, minutes: start } // the first candle sets the open
      currentKey = key
      out.push(current)
    }
  }
  return out
}