import { describe, it, expect } from 'vitest'
import { Market, START_PRICE } from './market'

describe('Market', () => {
  it('records a price point on every tick', () => {
    const market = new Market(0)
    market.tick()
    expect(market.history).toHaveLength(2)
    expect(market.lastPrice).toBe(START_PRICE)
  })

  it('a big sell sets off stop-losses one after another', () => {
    const market = new Market(0)
    market.stops = [
      { price: 99, qty: 20 },
      { price: 97, qty: 20 },
    ]
    market.bigOrder('sell', 25) // price falls to 98, which triggers the first stop
    expect(market.stopsFired).toBe(2)
    expect(market.lastPrice).toBe(96)
  })

  it('followers can be switched off', () => {
    const market = new Market(0, 3)
    market.followersOn = false
    for (let i = 0; i < 20; i++) market.tick()
    expect(market.book.trades).toHaveLength(0)
  })
  
})