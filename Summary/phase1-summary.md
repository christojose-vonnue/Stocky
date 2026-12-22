# Phase 1 Summary: Stocky Market Simulator

This is learning material, not financial advice. The trading advice lines are for understanding how markets work.

---

# Trading

## Concept 1: Order book (bids, asks, depth)

The order book is the list of orders waiting to trade. Bids are buy orders (highest price first) and asks are sell orders (lowest price first). Depth is how many shares wait at each price. The last traded price is only where the most recent trade happened, not a promise of where you can trade now.

**--------REAL LIFE APPLICATION AND TRADING ADVICE--------**

The market depth screen on Groww shows the best levels on each side. Check the quantity near the price before entering: thin depth means orders move the price more. A large pile of bids shows intent, not execution, because resting orders can be cancelled. Price moves only when someone trades aggressively against the book.

## Concept 2: Limit vs market orders

A limit order sets your price ("buy at 100 or cheaper") but may never fill. A market order fills immediately at the best available prices, so you control the fill but not the price. Limit orders add to the book (they supply liquidity) and market orders remove from it (they take liquidity).

**--------REAL LIFE APPLICATION AND TRADING ADVICE--------**

In thin or fast stocks a market order can fill far from the price you saw, so prefer a limit order there. A limit buy resting at the best bid tends to fill when sellers are pushing the price down through your level, so being filled is not always good news. If you want in quickly but want a worst-case price, place a limit slightly above the ask.

## Concept 3: Matching rules

The exchange matches by best price first, then earliest time. A trade happens at the price of the order that was already resting. A buy limit above the ask still fills at the ask, because the limit is the most you will pay, not what you pay.

**--------REAL LIFE APPLICATION AND TRADING ADVICE--------**

This is how NSE and BSE matching works in principle. Queue position matters: at the same price, earlier orders fill first. Your limit price is a worst-case price, so setting it correctly protects you without costing extra.

## Concept 4: Spread

The spread is the best ask minus the best bid. If you market-buy and immediately market-sell, you lose about the spread per share. It is not paid to the exchange. It goes to whoever is on the other side, usually a market maker.

**--------REAL LIFE APPLICATION AND TRADING ADVICE--------**

Spread, brokerage and taxes together are the hurdle every intraday trade must clear just to break even. Prefer liquid stocks with tight spreads. In wide-spread stocks you start every trade well behind.

## Concept 5: Market makers

A market maker quotes a buy and a sell price at the same time and earns the spread when both sides fill. It has no view on direction. Its risks are inventory (holding shares when the price moves against it) and adverse selection (fills from better-informed traders). It widens its spread or pulls its quotes when the market gets risky.

**--------REAL LIFE APPLICATION AND TRADING ADVICE--------**

In India there are no official market makers in most liquid stocks. High-frequency and proprietary trading firms do it voluntarily, and it is compulsory only on the SME platforms. Because it is voluntary, liquidity can disappear in volatile moments. Expect wider spreads and worse fills around news and sharp moves, and avoid market orders then. You are the taker, and you cannot beat the speed of these firms.

## Concept 6: Market impact and slippage

A large market order walks through several price levels, so its average fill is worse than the best price. For example, 100 shares across asks of 40 at 100.00, 30 at 100.20 and 30 at 100.50 average 100.21. The size of the effect depends on the order's size compared with the depth of the book.

**--------REAL LIFE APPLICATION AND TRADING ADVICE--------**

Your orders are small, so the impact you feel comes from others. A spike caused by a thin book or forced buying may partly revert, but a spike caused by news may not, and the tape alone does not tell you which. Chasing a spike near its peak means paying for other people's impact. That fits your rule of not chasing.

## Concept 7: Spikes, oscillation and bid-ask bounce

Spikes come from thin books, large market orders and stop-loss chains. Oscillation comes from market makers quoting both sides. With a steady bid of 99 and ask of 101, the last price can flip 99, 101, 99 with no news at all, because market sells fill at the bid and market buys fill at the ask.

**--------REAL LIFE APPLICATION AND TRADING ADVICE--------**

A one or two rupee wiggle in a calm stock may be only bounce, not a signal. Judge direction from the bid and ask moving, not from the last price flipping. Real news moves both quotes together.

## Concept 8: Stop-loss and cascades

A stop is a trigger, not an order in the book. A stop-market becomes a market order when touched (guaranteed exit, unknown price). A stop-limit becomes a limit order (guaranteed price, but it may never fill if the price falls past it). A cascade happens when a fall triggers stops, their selling pushes the price down, and that triggers more stops.

**--------REAL LIFE APPLICATION AND TRADING ADVICE--------**

Set the stop before you enter, and know which type your app uses, since a stop-limit can fail to exit in a fast fall. Expect slippage on stops and include it in your risk. Stops tend to cluster near obvious levels such as recent lows, so a quick dip can be a cascade rather than a real change of mind by the market.

## Concept 9: Trend following, momentum and reversals

Trend followers buy because the price is rising and sell because it is falling. Their buying pushes the price up, which gives more followers a reason to buy, so a move can feed itself. It stops when they run out of capacity and start taking positions off, and that selling is the reversal.

**--------REAL LIFE APPLICATION AND TRADING ADVICE--------**

Breakout and momentum trading rely on this. Late entries near the end of a run pay for earlier traders' profits, and there is no guarantee the move continues. Decide your exit before entering. Followers moving together is why moves can end sharply.

## Concept 10: Randomness looks like patterns

Random bots with no strategy still produce runs, ranges and swings that look meaningful on a chart. A pattern you can see is not evidence that it predicts anything.

**--------REAL LIFE APPLICATION AND TRADING ADVICE--------**

Judge a pattern by many samples (200 or more) and compare its hit rate with a coin flip. That is the purpose of Chart Trainer. Keep a written reason for each trade so you can check later whether your reasons held up.

## Concept 11: Edge, expectancy and break-even

Expectancy is (win rate x average win) minus (loss rate x average loss) minus costs. For example 40% wins of 300, 60% losses of 150 and 20 in costs gives +10 per trade. With a 2 to 1 reward-to-risk, break-even needs about 33% wins, and costs raise that. A high win rate means nothing without the payoff ratio.

**--------REAL LIFE APPLICATION AND TRADING ADVICE--------**

Work out the expectancy of any setup with your real costs before trading it, and keep a journal so the numbers come from your own trades. Most retail intraday traders lose money, so finding no edge is a valid and useful result.

## Concept 12: Position sizing and leverage

Size by risk, not by margin: shares = money you can lose / loss per share. With 1,00,000 capital, 1% risk, entry 500 and stop 490, that is 1,000 / 10 = 100 shares. Leverage multiplies losses: at 5x, a 4% fall costs 20% of your own capital. A 20% loss needs a 25% gain to recover.

**--------REAL LIFE APPLICATION AND TRADING ADVICE--------**

If you use leverage, decide the rupee amount you can lose first and let the stop distance set the quantity. Do not size from the margin your app offers. Small, consistent risk per trade is what lets you survive a losing streak.

## Concept 13: Backtesting and overfitting

A rule with many tuned parameters can fit past data by chance and look excellent. It only counts if it holds on data it was not tuned on, after brokerage, taxes and slippage, and then in paper trading.

**--------REAL LIFE APPLICATION AND TRADING ADVICE--------**

This is the plan for Phase 3: write exact rules, test out-of-sample with costs, require 100 or more trades, then paper trade before risking real money.

---

# Coding

## 1. Component anatomy

**Usage:** every Vue file. `<script setup>` holds logic, `<template>` holds HTML, and `<style scoped>` holds CSS that only affects this component. Anything declared in the script can be used directly in the template.

```vue
<script setup lang="ts">
import { ref } from 'vue'
const title = ref('Stocky')
</script>

<template><h1>{{ title }}</h1></template>

<style scoped>
h1 { color: teal; }
</style>
```

## 2. `ref` vs `reactive`

**Usage:** make data trigger screen updates. Use `ref` by default for any value (read and write `.value` in script). Use `reactive` for an object you pass around whole, like our `OrderBook`. Destructuring a reactive object loses reactivity.

```ts
const price = ref(100)             // price.value = 101
const form = reactive({ qty: 10 }) // form.qty = 11
```

## 3. `computed`

**Usage:** a value derived from other reactive data. It caches the result and recalculates only when something it read changes, unlike a plain function in the template. We used it to turn orders into price levels.

```ts
const total = computed(() => form.price * form.qty)
```

## 4. `watch`

**Usage:** run code when a value changes, such as sending a new point to a chart. Pass a getter function so Vue can track what it reads. Passing a plain number gives Vue nothing to watch.

```ts
watch(() => props.points.length, () => {
  // a new point arrived
})
```

## 5. Template directives and the `:` shorthand

**Usage:** `v-for` loops (always with a unique `:key`), `v-if` shows or hides, `v-model` binds an input two ways (`.number` converts the text to a number), `@click` listens for events. `:prop="x"` is short for `v-bind` and passes the evaluated expression, while `prop="x"` passes the literal text.

```vue
<li v-for="t in trades" :key="t.id">{{ t.price }}</li>
<input v-model.number="qty" type="number" />
<button @click="submit">Place order</button>
<OrderBookView :bids="book.bids" />
```

## 6. Props down, events up

**Usage:** a parent passes data to a child through props, and the child announces actions with emits. The child never changes the parent's data directly. `ControlPanel` emits clicks and `App` decides what to do.

```ts
const props = defineProps<{ trades: Trade[] }>()
const emit = defineEmits<{ (e: 'news', direction: 'up' | 'down'): void }>()
emit('news', 'up')
```

## 7. Lifecycle hooks, template refs and cleanup

**Usage:** `onMounted` runs once the HTML exists (needed for third-party libraries like the chart). `onUnmounted` runs when the component is removed, and is where you clean up timers and libraries. A template ref (`ref="container"`) is `null` until mounting.

```ts
const container = ref<HTMLDivElement | null>(null)
onMounted(() => { chart = createChart(container.value!) })
onUnmounted(() => chart.remove())
```

## 8. Composables

**Usage:** move reusable stateful logic out of components into a function that returns reactive values and actions. `useMarket` owns the market, the timer, and start and stop.

```ts
export function useMarket() {
  const running = ref(false)
  function start() { running.value = true }
  return { running, start }
}
```

## 9. TypeScript essentials

**Usage:** `interface` describes a shape, and `implements` makes the compiler check a class matches it, so different bots can be handled the same way (it does not inherit code, `extends` does). `private` is a compile-time rule only. Default and optional parameters make arguments flexible. With `noUncheckedIndexedAccess`, `array[0]` may be `undefined`, so guard it with `if`, `?.` or `!` (a promise to the compiler with no runtime check).

```ts
interface Bot { act(book: OrderBook, price: number, bias?: number): void }

class RandomTrader implements Bot {
  act(book: OrderBook, price: number, bias = 0) { /* ... */ }
}

const best = book[0]
if (!best) return
```

## 10. Keep logic out of the UI

**Usage:** the engine (`OrderBook`, bots, `Market`) is plain TypeScript with no Vue. It can be tested alone and reused, while composables and components only connect it to the screen.

```
src/engine/       market logic, no Vue
src/composables/  Vue state wrapping the engine
src/components/   screens that display data
```

## 11. Array tools used in the engine

**Usage:** `splice` and `findIndex` insert in sorted order, `shift` removes the first item (rolling windows and filled orders), `filter` removes by condition (cancelling), `slice` takes part of a list, and `reduce` totals values. Always pass an initial value to `reduce`, so an empty array returns that value instead of throwing.

```ts
const filled = trades.reduce((sum, t) => sum + t.qty, 0)
const open = orders.filter((o) => o.id !== cancelledId)
```

## 12. Unit tests with Vitest

**Usage:** test pure logic such as the matching engine. `describe` groups, `it` states one behaviour, and `expect` checks the result. Run with `npm run test:unit`.

```ts
describe('OrderBook', () => {
  it('trades a crossing limit order at the resting price', () => {
    const book = new OrderBook()
    book.addLimitOrder('sell', 100, 5)
    const trades = book.addLimitOrder('buy', 102, 5)
    expect(trades[0]!.price).toBe(100)
  })
})
```