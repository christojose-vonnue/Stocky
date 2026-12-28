import { dayLevels, type Levels } from './indicators'
import { parseCsv } from './parseCsv'
import { MAX_GAP, gapBetween, groupSessions } from './sessions'
import type { Candle, Session } from './types'

export interface Round {
  symbol: string // hidden until the reveal
  date: string // hidden until the reveal
  prevDay: Levels
  visible: Candle[] // what the chart may show
  future: Candle[] // the next 60 minutes: never passed to the chart before the reveal
}

const MIN_VISIBLE = 12 // at least 1 hour of 5-minute candles on screen
const HORIZON = 12 // we later score the next 12 candles = 60 minutes

const cache = new Map<string, Session[]>()

export async function loadSymbols(): Promise<string[]> {
  const res = await fetch('/data/index.json')
  if (!res.ok) throw new Error(`index.json: HTTP ${res.status}`)
  return res.json()
}

export async function loadSessions(symbol: string): Promise<Session[]> {
  const hit = cache.get(symbol)
  if (hit) return hit
  const res = await fetch(`/data/${symbol}.csv`)
  if (!res.ok) throw new Error(`${symbol}: HTTP ${res.status}`)
  const sessions = groupSessions(parseCsv(await res.text()))
  cache.set(symbol, sessions)
  return sessions
}

export function pickRound(symbol: string, sessions: Session[], random = Math.random): Round {
  if (sessions.length < 2) throw new Error(`${symbol}: not enough sessions`)

  // pick a random session whose previous session is really the day before
  let i = 1
  for (let tries = 0; tries < 50; tries++) {
    i = 1 + Math.floor(random() * (sessions.length - 1))
    if (gapBetween(sessions[i - 1]!, sessions[i]!) <= MAX_GAP) break
  }

  const session = sessions[i]!
  const maxCut = session.candles.length - HORIZON
  const cut = MIN_VISIBLE + Math.floor(random() * (maxCut - MIN_VISIBLE + 1))

  return {
    symbol,
    date: session.date,
    prevDay: dayLevels(sessions[i - 1]!),
    visible: session.candles.slice(0, cut),
    future: session.candles.slice(cut, cut + HORIZON),
  }
}