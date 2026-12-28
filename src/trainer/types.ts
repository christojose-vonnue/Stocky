export const MARKET_OPEN = 9 * 60 + 15 // 555 = 9:15 as minutes since midnight
export const MARKET_CLOSE = 15 * 60 + 30 // 930 = 15:30 (exclusive)

export interface Candle {
  date: string // "2019-03-12"
  minutes: number // start of the candle, minutes since midnight
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface Session {
  date: string
  candles: Candle[]
}

export interface Level {
  price: number
  title: string
  color: string
}

export type Direction = 'up' | 'down' | 'sideways'
export type Confidence = 'low' | 'medium' | 'high'
export type Pattern = 'breakout' | 'vwap' | 'pullback' | 'range' | 'reversal'

export interface Decision {
  direction: Direction
  confidence: Confidence
  pattern: Pattern
  reason: string
}

export interface Attempt extends Decision {
  symbol: string
  date: string
  cutoff: number
  outcome: Direction
  movePct: number
  correct: boolean
}