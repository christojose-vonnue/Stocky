import type { Candle, Session } from './types'

// sessions with nothing to find: every step is a coin flip
export function randomSessions(days = 2): Session[] {
  let price = 500 + Math.random() * 1500

  return Array.from({ length: days }, (_, d) => {
    const date = `2000-01-0${d + 1}`
    const candles: Candle[] = Array.from({ length: 75 }, (_, i) => {
      const open = price
      const path = [open]
      for (let step = 0; step < 5; step++) {
        price *= 1 + (Math.random() < 0.5 ? -0.0006 : 0.0006)
        path.push(price)
      }
      return {
        date, minutes: 555 + i * 5, open, close: price,
        high: Math.max(...path), low: Math.min(...path),
        volume: Math.round(1000 + Math.random() * 9000),
      }
    })
    return { date, candles }
  })
}