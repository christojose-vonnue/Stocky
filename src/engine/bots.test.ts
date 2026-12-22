import { describe, it, expect } from 'vitest'
import { OrderBook } from './OrderBook'
import { MarketMaker,TrendFollower } from './bots'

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

describe('TrendFollower', () => {
  it('buys after the price has risen over its window', () => {
    const book = new OrderBook()
    book.addLimitOrder('sell', 120, 50)
    const bot = new TrendFollower(3, 2, 20, 3)
    ;[100, 101, 103].forEach((p) => bot.act(book, p))
    expect(book.trades.length).toBeGreaterThan(0)
    expect(book.asks[0]!.qty).toBeLessThan(50)
  })

  it('does nothing when the price is flat', () => {
    const book = new OrderBook()
    book.addLimitOrder('sell', 120, 50)
    book.addLimitOrder('buy', 80, 50)
    const bot = new TrendFollower(3, 2, 20, 3)
    ;[100, 100, 100, 100].forEach((p) => bot.act(book, p))
    expect(book.trades).toHaveLength(0)
  })

  it('takes profit once its position is full', () => {
    const book = new OrderBook()
    book.addLimitOrder('sell', 120, 100)
    book.addLimitOrder('buy', 80, 100)
    const bot = new TrendFollower(2, 1, 3, 3)
    for (let p = 100; p < 130; p += 2) bot.act(book, p) // price keeps rising
    expect(book.bids[0]!.qty).toBeLessThan(100) // it sold some back
  })
})