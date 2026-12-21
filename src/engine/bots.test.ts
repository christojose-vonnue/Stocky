import { describe, it, expect } from 'vitest'
import { OrderBook } from './OrderBook'
import { MarketMaker } from './bots'

describe('MarketMaker', () => {
  it('quotes a bid and an ask around the price', () => {
    const book = new OrderBook()
    new MarketMaker(2, 10).act(book, 100)
    expect(book.bestBid).toBe(98)
    expect(book.bestAsk).toBe(102)
  })

  it('replaces its old quotes instead of stacking them', () => {
    const book = new OrderBook()
    const maker = new MarketMaker(1, 10)
    maker.act(book, 100)
    maker.act(book, 100)
    expect(book.bids).toHaveLength(1)
    expect(book.asks).toHaveLength(1)
  })
})