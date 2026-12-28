// prices run from 0 (bottom) to 100 (top); sketches are illustrations, not real data
export type MiniCandle = [open: number, high: number, low: number, close: number]

export interface Guide {
  name: string
  note: string
  candles?: MiniCandle[]
  line?: number[]
  levels?: number[]
}

export const candleGuides: Guide[] = [
  { name: 'Hammer', note: 'Long lower wick after a fall: buyers pushed back.',
    candles: [[80, 82, 65, 68], [68, 70, 52, 55], [55, 64, 20, 62]] },
  { name: 'Bullish engulfing', note: 'A green body covers the red one before it.',
    candles: [[60, 65, 45, 50], [45, 80, 40, 75]] },
  { name: 'Doji', note: 'Open and close almost equal: indecision.',
    candles: [[50, 80, 20, 51]] },
]

export const chartGuides: Guide[] = [
  { name: 'Opening-range breakout', note: 'Leaves the first range; may fall back in.', line: [40, 55, 42, 55, 42, 55, 75, 88], levels: [55] },
  { name: 'VWAP rejection', note: 'Fails to cross VWAP and turns down.', line: [20, 35, 30, 54, 40, 25, 10], levels: [55] },
  { name: 'Trend pullback', note: 'Small dip inside a trend.', line: [10, 40, 28, 60, 48, 85] },
  { name: 'Range bounce', note: 'Turns back at the edges.', line: [26, 74, 27, 73, 26, 74, 28], levels: [25, 75] },
  { name: 'Reversal', note: 'The direction changes.', line: [15, 35, 55, 80, 90, 70, 45, 25] },
  { name: 'Previous day breakout', note: 'Crosses PDH (or PDL).', line: [30, 42, 36, 55, 50, 70, 85], levels: [55] },
  { name: 'Gap fill', note: 'Opens away from PDC, drifts back.', line: [80, 76, 79, 60, 50, 38, 31], levels: [30] },
  { name: 'Gap and go', note: 'Gaps and keeps going.', line: [55, 68, 62, 78, 73, 90], levels: [20] },
  { name: 'Double top', note: 'Fails twice at the same high.', line: [20, 75, 45, 75, 40, 15], levels: [75] },
  { name: 'Flag', note: 'Sharp move, tight pause, move resumes.', line: [10, 70, 61, 66, 57, 62, 92] },
  { name: 'Triangle', note: 'Swings shrink, then a breakout (either way).', line: [10, 85, 25, 72, 38, 62, 48, 90] },
  { name: 'Head and shoulders', note: 'Middle peak highest; turns down.', line: [10, 55, 35, 85, 35, 55, 30, 10], levels: [35] },
]