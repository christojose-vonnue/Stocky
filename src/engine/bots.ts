import type { OrderBook } from './OrderBook'
import type { Side } from './types'

// Every bot has one job: look at the market and maybe place an order
export interface Bot {
  act(book: OrderBook, lastPrice: number): void
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// Places random orders: mostly limit orders near the last price, sometimes market orders
export class RandomTrader implements Bot {
  act(book: OrderBook, lastPrice: number) {
    const side: Side = Math.random() < 0.5 ? 'buy' : 'sell'
    const qty = randomInt(1, 10)

    if (Math.random() < 0.7) {
      const price = Math.max(1, lastPrice + randomInt(-3, 3))
      book.addLimitOrder(side, price, qty)
    } else {
      book.addMarketOrder(side, qty)
    }
  }
}