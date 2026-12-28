import type { Candle, Direction } from './types'

export const HORIZON = 12 // 12 x 5 minutes = 60 minutes
export const SIDEWAYS_FRACTION = 0.25

export function score(visible: Candle[], future: Candle[]) {
  const start = visible[visible.length - 1]!.close
  const end = future.slice(0, HORIZON).pop()!.close
  const range = Math.max(...visible.map((c) => c.high)) - Math.min(...visible.map((c) => c.low))
  const move = end - start

  let outcome: Direction = move > 0 ? 'up' : 'down'
  if (Math.abs(move) <= range * SIDEWAYS_FRACTION) outcome = 'sideways'

  return { outcome, movePct: (move / start) * 100 }
}