import { MARKET_CLOSE, MARKET_OPEN, type Candle } from './types'

export function parseCsv(text: string): Candle[] {
  const out: Candle[] = []
  for (const line of text.split('\n')) {
    const [ts, o, h, l, c, v] = line.trim().split(',')
    if (!ts || ts.length < 16) continue // header or blank line

    // "2017-01-02 09:15:00+05:30": slice the text, no Date object,
    // so the user's own timezone can never shift the time
    const date = ts.slice(0, 10)
    const minutes = Number(ts.slice(11, 13)) * 60 + Number(ts.slice(14, 16))
    const open = Number(o)
    const high = Number(h)
    const low = Number(l)
    const close = Number(c)
    const volume = Number(v)

    if ([minutes, open, high, low, close, volume].some(Number.isNaN)) continue
    if (minutes < MARKET_OPEN || minutes >= MARKET_CLOSE) continue // e.g. Muhurat evening session
    if (open <= 0 || high <= 0 || low <= 0 || close <= 0 || high < low) continue

    out.push({ date, minutes, open, high, low, close, volume })
  }
  return out
}