import { OrderBook } from './OrderBook'
import { RandomTrader,MarketMaker,TrendFollower,randomInt, type Bot } from './bots'
import type { Side } from './types'

export const START_PRICE = 100

export interface PricePoint {
  time: number // simulated seconds (1 tick = 1 second)
  value: number
}

// "If the price falls to `price` or lower, sell `qty` at market"
export interface StopOrder {
  price: number
  qty: number
}


export class Market {
  book = new OrderBook()
  bots: Bot[] = []
  followers: Bot[] = []
  followersOn = true
  maker=new MarketMaker()
  makerOn=true
  stops: StopOrder[] = []
  stopsFired = 0
  history: PricePoint[] = []
  tickCount = 0
  newsBias = 0 // +1 good news (buy), -1 bad news (sell)
  newsTicks = 0 // ticks the news still lasts
  private startTime = Math.floor(Date.now() / 1000)

  constructor(botCount = 20,followerCount = 3) {
    for (let i = 0; i < botCount; i++) this.bots.push(new RandomTrader())
    for (let i = 0; i < followerCount; i++) this.followers.push(new TrendFollower())
    this.seedBook()
    this.addStops(5)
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

  // Traders who own shares leave stop-loss orders a little below the price
  private addStops(count: number) {
    for (let i = 0; i < count; i++) {
      this.stops.push({
        price: this.lastPrice - randomInt(1, 3),
        qty: randomInt(10, 30),
      })
    }
  }

  // Fire every stop the price has reached. Each sale can push the price down
  // to the next stop, so we repeat until no stop is hit: that is the cascade.
  private runStops() {
    for (;;) {
      const hit = this.stops.find((s) => this.lastPrice <= s.price)
      if (!hit) return
      this.stops = this.stops.filter((s) => s !== hit)
      this.stopsFired++
      this.book.addMarketOrder('sell', hit.qty)
    }
  }

  // A large market order from you
  bigOrder(side: Side, qty: number) {
    this.book.addMarketOrder(side, qty)
    this.runStops()
    this.record() // show the result on the chart straight away
  }

  // News: bots lean one way for a few ticks and the market maker steps away
  newsShock(direction: 'up' | 'down') {
    this.newsBias = direction === 'up' ? 1 : -1
    this.newsTicks = 8
  }

    // Move time forward one second and record the price
  private record() {
    this.tickCount++
    this.history.push({
      time: this.startTime + this.tickCount,
      value: this.lastPrice,
    })
  }
  // One step of time: every bot gets one chance to act
  tick() {
    const newsActive = this.newsTicks > 0

    if (this.makerOn && !newsActive) this.maker.act(this.book, this.lastPrice)
    else this.maker.pull(this.book)

    const bias = newsActive ? this.newsBias : 0
    for (const bot of this.bots) bot.act(this.book, this.lastPrice, bias)
    if (this.followersOn) {
      for (const f of this.followers) f.act(this.book, this.lastPrice)
    }
    this.runStops()
    if (this.tickCount % 10 === 0 && this.stops.length < 8) this.addStops(3)

    if (newsActive) this.newsTicks--
    this.tickCount++
    this.history.push({
      time: this.startTime + this.tickCount,
      value: this.lastPrice,
    })
  }
}