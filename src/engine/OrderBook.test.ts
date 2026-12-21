import { describe, it, expect } from 'vitest'
import { OrderBook } from './OrderBook'

describe('OrderBook', () => {
  it('rests orders that do not cross and reports the spread', () => {
    const book = new OrderBook()
    book.addLimitOrder('buy', 99, 10)
    book.addLimitOrder('sell', 101, 10)
    expect(book.bestBid).toBe(99)
    expect(book.bestAsk).toBe(101)
    expect(book.spread).toBe(2)
  })

  it('sorts bids high to low and asks low to high', () => {
    const book = new OrderBook()
    ;[98, 100, 99].forEach((p) => book.addLimitOrder('buy', p, 1))
    ;[103, 101, 102].forEach((p) => book.addLimitOrder('sell', p, 1))
    expect(book.bids.map((o) => o.price)).toEqual([100, 99, 98])
    expect(book.asks.map((o) => o.price)).toEqual([101, 102, 103])
  })

  it('trades a crossing limit order at the resting price', () => {
    const book = new OrderBook()
    book.addLimitOrder('sell', 100, 5)
    const trades = book.addLimitOrder('buy', 102, 5)
    expect(trades).toHaveLength(1)
    expect(trades[0]!.price).toBe(100)
    expect(book.asks).toHaveLength(0)
  })

  it('keeps the unfilled part of a partly filled limit order', () => {
    const book = new OrderBook()
    book.addLimitOrder('sell', 100, 3)
    const trades = book.addLimitOrder('buy', 100, 5)
    expect(trades[0]!.qty).toBe(3)
    expect(book.bestBid).toBe(100)
    expect(book.bids[0]!.qty).toBe(2)
  })

  it('lets a market buy eat sellers level by level', () => {
    const book = new OrderBook()
    book.addLimitOrder('sell', 100, 2)
    book.addLimitOrder('sell', 101, 2)
    book.addLimitOrder('sell', 105, 5)
    const trades = book.addMarketOrder('buy', 5)
    expect(trades.map((t) => t.price)).toEqual([100, 101, 105])
    expect(trades.map((t) => t.qty)).toEqual([2, 2, 1])
    expect(book.asks[0]!.qty).toBe(4)
  })

  it('serves the earlier order first at the same price', () => {
    const book = new OrderBook()
    book.addLimitOrder('sell', 100, 1) // order id 1
    book.addLimitOrder('sell', 100, 1) // order id 2
    const trades = book.addMarketOrder('buy', 1)
    expect(trades[0]!.sellOrderId).toBe(1)
    expect(book.asks[0]!.id).toBe(2)
  })

  it('cancels a resting order', () => {
    const book = new OrderBook()
    book.addLimitOrder('buy', 99, 5)
    book.cancel(book.lastOrderId)
    expect(book.bids).toHaveLength(0)
  })
})