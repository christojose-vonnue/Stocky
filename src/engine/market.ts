import { OrderBook } from './OrderBook'
import { RandomTrader, type Bot } from './bots'

export const START_PRICE = 100

export interface PricePoint {
  time: number // simulated seconds (1 tick = 1 second)
  value: number
}

export class Market {
  book = new OrderBook()
  bots: Bot[] = []
  history: PricePoint[] = []
  tickCount = 0
  private startTime = Math.floor(Date.now() / 1000)

  constructor(botCount = 20) {
    for (let i = 0; i < botCount; i++) this.bots.push(new RandomTrader())
    this.seedBook()
    this.history.push({ time: this.startTime, value: START_PRICE })
  }

  get lastPrice(): number {
    return this.book.trades[this.book.trades.length - 1]?.price ?? START_PRICE
  }

  // Resting orders so the first bot orders have something to trade against
  private seedBook() {
    for (let i = 1; i <= 5; i++) {
      this.book.addLimitOrder('buy', START_PRICE - i, 20)
      this.book.addLimitOrder('sell', START_PRICE + i, 20)
    }
  }

  // One step of time: every bot gets one chance to act
  tick() {
    for (const bot of this.bots) bot.act(this.book, this.lastPrice)
    this.tickCount++
    this.history.push({
      time: this.startTime + this.tickCount,
      value: this.lastPrice,
    })
  }
}