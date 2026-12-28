import { describe, expect, it } from 'vitest'
import { parseCsv } from './parseCsv'

const csv = `timestamp,open,high,low,close,volume
2017-01-02 09:15:00+05:30,536.55,537.85,535.6,535.9,30989.0
2017-01-02 09:16:00+05:30,536.35,536.65,536.05,536.4,15076.0
2017-01-02 18:15:00+05:30,100,101,99,100,10
2017-01-02 09:17:00+05:30,abc,1,1,1,1
`

describe('parseCsv', () => {
  it('keeps valid in-hours rows and skips the header, bad numbers and off-hours rows', () => {
    const out = parseCsv(csv)
    expect(out).toHaveLength(2)
    expect(out[0]).toEqual({
      date: '2017-01-02', minutes: 555,
      open: 536.55, high: 537.85, low: 535.6, close: 535.9, volume: 30989,
    })
  })
})