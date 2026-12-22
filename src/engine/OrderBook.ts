import type { Order, Side, Trade } from './types'

export class OrderBook {
  bids: Order[] = [] // buy orders, best (highest price) first
  asks: Order[] = [] // sell orders, best (lowest price) first
  trades: Trade[] = []
  private nextOrderId = 1
  private nextTradeId = 1

  get bestBid(): number | null {
    return this.bids[0]?.price ?? null
  }

  get bestAsk(): number | null {
    return this.asks[0]?.price ?? null
  }

  get spread(): number | null {
    if (this.bestBid === null || this.bestAsk === null) return null
    return this.bestAsk - this.bestBid
  }

  // Id of the most recently created order
  get lastOrderId(): number {
    return this.nextOrderId - 1
  }

  // Remove a resting order (does nothing if it was already filled)
  cancel(id: number): void {
    this.bids = this.bids.filter((o) => o.id !== id)
    this.asks = this.asks.filter((o) => o.id !== id)
  }

  // Limit order: trade if the price crosses the other side, rest the leftover in the book
  addLimitOrder(side: Side, price: number, qty: number): Trade[] {
    const order = this.newOrder(side, price, qty)
    const made = this.match(order, price)
    if (order.qty > 0) this.rest(order)
    return made
  }

  // Market order: trade at any price; whatever cannot be filled is dropped
  addMarketOrder(side: Side, qty: number): Trade[] {
    const order = this.newOrder(side, 0, qty)
    const limit = side === 'buy' ? Infinity : 0
    return this.match(order, limit)
  }

  private newOrder(side: Side, price: number, qty: number): Order {
    return { id: this.nextOrderId++, side, price, qty }
  }

  // Walk the opposite side from the best price while prices still cross
  private match(order: Order, limit: number): Trade[] {
    const book = order.side === 'buy' ? this.asks : this.bids
    const made: Trade[] = []

    while (order.qty > 0 && book.length > 0) {
      const best = book[0]
      if(!best) return made
      const crosses = order.side === 'buy' ? best.price <= limit : best.price >= limit
      if (!crosses) break

      const qty = Math.min(order.qty, best.qty)
      const trade: Trade = {
        id: this.nextTradeId++,
        price: best.price, // the trade happens at the resting order's price
        qty,
        buyOrderId: order.side === 'buy' ? order.id : best.id,
        sellOrderId: order.side === 'buy' ? best.id : order.id,
      }
      order.qty -= qty
      best.qty -= qty
      if (best.qty === 0) book.shift() // fully filled, remove it
      made.push(trade)
      this.trades.push(trade)
    }
    return made
  }

  // Insert keeping best price first; equal prices keep arrival order (earlier first)
  private rest(order: Order) {
    const book = order.side === 'buy' ? this.bids : this.asks
    const index = book.findIndex((o) =>
      order.side === 'buy' ? o.price < order.price : o.price > order.price,
    )
    if (index === -1) book.push(order)
    else book.splice(index, 0, order)
  }
}