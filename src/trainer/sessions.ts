import type { Candle, Session } from './types'

export const MAX_GAP = 0.15 // open vs previous close
const MIN_CANDLES = 70 // a full 5-minute session has 75
const MAX_SWING = 0.2 // high vs low inside one session

export function gapBetween(prev: Session, s: Session): number {
  const prevClose = prev.candles[prev.candles.length - 1]!.close
  return Math.abs(s.candles[0]!.open / prevClose - 1)
}

export function groupSessions(candles: Candle[]): Session[] {
  const sessions: Session[] = []
  for (const c of candles) {
    const last = sessions[sessions.length - 1]
    if (last && last.date === c.date) last.candles.push(c)
    else sessions.push({ date: c.date, candles: [c] })
  }
  return sessions
}

// Drops short sessions and sessions that look like split/bonus artefacts.
// After a suspicious jump we also drop the next session, so the
// "previous day" levels never straddle the jump.
export function cleanSessions(sessions: Session[]): Session[] {
  const drop = new Set<number>()

  sessions.forEach((s, i) => {
    if (s.candles.length < MIN_CANDLES) drop.add(i)

    const prev = sessions[i - 1]
    const gap = prev ? gapBetween(prev, s) : 0
    const swing = Math.max(...s.candles.map((c) => c.high / c.low)) - 1

    if (gap > MAX_GAP || swing > MAX_SWING) {
      drop.add(i)
      drop.add(i + 1)
    }
  })

  return sessions.filter((_, i) => !drop.has(i))
}