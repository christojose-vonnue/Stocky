import type { OrderBook } from './OrderBook'
import type { Side } from './types'

// Every bot has one job: look at the market and maybe place an order
export interface Bot {
  act(book: OrderBook, lastPrice: number,bias?:number): void
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// Places random orders: mostly limit orders near the last price, sometimes market orders
export class RandomTrader implements Bot {
  // bias +1 pushes every bot to buy, -1 pushes them to sell, 0 is normal
  act(book: OrderBook, lastPrice: number,bias = 0) {
    const side: Side = Math.random() < 0.5 + 0.4 * bias? 'buy' : 'sell'
    const qty = randomInt(1, 10)
    const marketChance = bias === 0 ? 0.3 : 0.6 // panic means more market orders

    if (Math.random() < marketChance) {
      const price = Math.max(1, lastPrice + randomInt(-3, 3))
      book.addLimitOrder(side, price, qty)
    } else {
      book.addMarketOrder(side, qty)
    }
  }
}

// Always offers to buy a little below the fair price and sell a little above it
export class MarketMaker implements Bot {
  private quoteIds: number[] = []
  private fair: number | null = null
  private halfSpread: number
  private qty: number

  constructor(halfSpread = 20 , qty = 15) {
    this.halfSpread = halfSpread
    this.qty = qty
  }

  act(book: OrderBook, lastPrice: number) {
    this.pull(book) // take down the old quotes first

    // "Fair price" follows the last trade slowly: it moves 20% of the way each tick
    this.fair = this.fair === null ? lastPrice : this.fair + 0.2 * (lastPrice - this.fair)
    const mid = Math.round(this.fair)

    book.addLimitOrder('buy', Math.max(1, mid - this.halfSpread), this.qty)
    this.quoteIds.push(book.lastOrderId)
    book.addLimitOrder('sell', mid + this.halfSpread, this.qty)
    this.quoteIds.push(book.lastOrderId)
  }

  // Cancel every quote this bot still has in the book
  pull(book: OrderBook) {
    for (const id of this.quoteIds) book.cancel(id)
    this.quoteIds = []
  }
}

// Buys because the price is rising and sells because it is falling
export class TrendFollower implements Bot {
  private prices: number[] = []
  private position = 0 // shares held (negative = sold short)
  private exiting = false
  private window: number
  private threshold: number
  private maxPosition: number
  private qtyMax: number

  constructor(window = 20, threshold = 10, maxPosition = 20, qtyMax = 30) {
    this.window = window
    this.threshold = threshold
    this.maxPosition = maxPosition
    this.qtyMax = qtyMax
  }

  act(book: OrderBook, lastPrice: number) {
    this.prices.push(lastPrice)
    if (this.prices.length > this.window) this.prices.shift() // keep a rolling window

    // Position full: take profit a little each tick until flat, then start over
    if (this.exiting) {
      const side: Side = this.position > 0 ? 'sell' : 'buy'
      this.trade(book, side, Math.min(Math.abs(this.position), this.qtyMax * 2))
      if (this.position === 0) {
        this.exiting = false
        this.prices = []
      }
      return
    }

    if (this.prices.length < this.window) return // not enough history yet
    if (Math.abs(this.position) >= this.maxPosition) {
      this.exiting = true
      return
    }

    // Follow the move: price up over the window -> buy, down -> sell
    const move = lastPrice - this.prices[0]!
    if (move >= this.threshold) this.trade(book, 'buy', randomInt(1, this.qtyMax))
    else if (move <= -this.threshold) this.trade(book, 'sell', randomInt(1, this.qtyMax))
  }

  // Market order; the bot's position changes by what was actually filled
  private trade(book: OrderBook, side: Side, qty: number) {
    const filled = book.addMarketOrder(side, qty).reduce((sum, t) => sum + t.qty, 0)
    this.position += side === 'buy' ? filled : -filled
    if (filled === 0 && this.exiting) this.position = 0 // nobody to trade with: give up
  }
}