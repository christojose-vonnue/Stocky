# Phase 1: Market Simulator (Stocky)
 
A mini stock market in Vue 3 + TypeScript. It shows why prices spike, stall and oscillate.
Stack: Vue 3, Vite, TypeScript, Vitest, lightweight-charts. No database.
 
---
 
## 1. Learning objectives
 
**Market concepts**
- How an order book works: bids, asks, spread, depth
- Limit orders vs market orders, and how matching works (best price first, earliest time first)
- Why a market order moves price: it eats sellers level by level
- Why prices oscillate (market makers) and why they spike (thin books, big orders, stop-loss cascades)
- How trend followers create momentum runs and reversals
 
**Vue 3 skills**
- Project structure and the `<script setup>` component format
- Reactive state: `ref`, `reactive`, `computed`, `watch`
- Template directives: `v-for`, `v-if`, `v-model`, `@click`, `:class`
- Props and emits (parent and child communication)
- Lifecycle hooks and timers (`onMounted`, `onUnmounted`)
- Composables: moving logic out of components into reusable functions
 
**Engineering skills**
- Keeping logic (the engine) separate from the UI
- Unit testing a pure TypeScript module with Vitest
- Drawing a live chart that updates from reactive data
 
---
 
## 2. Before vs After
 
| Stage | Before | After |
| --- | --- | --- |
| Start | An empty Vue app from `npm create vue` | A repo with the folder structure and a running dev server |
| 1 | No concept of orders or matching | An order book on screen; you place orders and watch them match |
| 2 | A static book | Random bots trade; a live price chart and trade tape move on their own |
| 3 | Price drifts randomly with a wide spread | A market maker keeps the spread tight; price oscillates around a level |
| 4 | Smooth, calm price | You trigger a big order or news shock and see a spike and a stop-loss cascade |
| 5 | Price has no memory | Trend followers create momentum runs, then reversals |
| End | Nothing | A control panel (start, stop, speed, shock buttons) driving a full simulated market |
 
---
 
## 3. Approx files and code required
 
Line counts are estimates for the end of the phase (about 700 lines in total).
Each file is delivered at 100-150 lines or less.
 
| File | Purpose | Approx lines | Stage |
| --- | --- | --- | --- |
| `src/main.ts` | App entry point | 5 | 0 |
| `src/App.vue` | Page layout, assembles components | 40 | 1 |
| `src/engine/types.ts` | `Order`, `Trade`, `Side` types | 25 | 1 |
| `src/engine/OrderBook.ts` | Bids, asks, add limit order, match market order | 120 | 1 |
| `src/engine/OrderBook.test.ts` | Vitest tests for matching rules | 60 | 1 |
| `src/components/OrderBookView.vue` | Shows bids, asks and spread | 80 | 1 |
| `src/engine/bots.ts` | Random trader, market maker, trend follower | 100 | 2-5 |
| `src/engine/market.ts` | Simulation tick loop, news shock, stop-loss cascade | 80 | 2-4 |
| `src/composables/useMarket.ts` | Wraps the engine in Vue reactive state | 60 | 2 |
| `src/components/PriceChart.vue` | Live price chart (lightweight-charts) | 70 | 2 |
| `src/components/TradeTape.vue` | Scrolling list of recent trades | 40 | 2 |
| `src/components/ControlPanel.vue` | Start, stop, speed, shock buttons | 60 | 4 |
 
Folder layout:
 
```
Stocky/
  src/
    engine/        pure TypeScript, no Vue inside
    composables/   Vue state that wraps the engine
    components/    Vue screens
    App.vue
    main.ts
  phase1.md
```
 
---
 
## 4. Common codes
 
Patterns that appear in almost every Vue 3 project. You will see all of them in Phase 1.
 
**App entry (`main.ts`)**
```ts
import { createApp } from 'vue'
import App from './App.vue'
 
createApp(App).mount('#app')
```
 
**Component skeleton**
```vue
<script setup lang="ts">
// logic goes here
</script>
 
<template>
  <!-- HTML goes here -->
</template>
 
<style scoped>
/* CSS that applies only to this component */
</style>
```
 
**Reactive state**
```ts
import { ref, reactive, computed } from 'vue'
 
const count = ref(0)                          // one value: use count.value in script
const form = reactive({ price: 0, qty: 0 })   // an object
const total = computed(() => form.price * form.qty)  // derived value, updates itself
```
 
**Template directives**
```vue
<li v-for="order in orders" :key="order.id">{{ order.price }}</li>
<p v-if="orders.length === 0">No orders yet</p>
<input v-model="form.price" type="number" />
<button @click="placeOrder">Buy</button>
<span :class="{ up: change > 0, down: change < 0 }">{{ change }}</span>
```
 
**Props and emits (parent and child)**
```ts
// child
const props = defineProps<{ orders: Order[] }>()
const emit = defineEmits<{ (e: 'place', order: Order): void }>()
emit('place', newOrder)
```
```vue
<!-- parent -->
<OrderBookView :orders="orders" @place="addOrder" />
```
 
**Lifecycle and timers (always clean up)**
```ts
import { onMounted, onUnmounted } from 'vue'
 
let timer: number
onMounted(() => { timer = setInterval(tick, 500) })
onUnmounted(() => clearInterval(timer))
```
 
**Watching a value**
```ts
import { watch } from 'vue'
 
watch(price, (newPrice, oldPrice) => {
  // runs whenever price changes
})
```
 
**Composable pattern (reusable logic)**
```ts
// src/composables/useMarket.ts
export function useMarket() {
  const price = ref(100)
  function start() { /* ... */ }
  return { price, start }
}
// in a component: const { price, start } = useMarket()
```
 
**Unit test pattern (Vitest)**
```ts
import { describe, it, expect } from 'vitest'
 
describe('OrderBook', () => {
  it('matches a market buy against the best ask', () => {
    // arrange, act
    expect(result).toBe(expected)
  })
})
```
 
---
 
## 5. Stages in this phase
 
**Total: 5 stages** (plus a short setup before Stage 1).
 
**Setup:** Create the Vue 3 + Vite + TypeScript project in the Stocky repo and add Vitest and lightweight-charts. You get the folder layout above and a running dev server.
 
**Stage 1: Order book and matching engine**
We write the order book and matching rules in plain TypeScript, with tests. A Vue component shows bids, asks and spread so you can place orders and watch them match.
 
**Stage 2: Random trader bots and live chart**
Bots send random buy and sell orders on a timer, so the market moves on its own. We add a live price chart and a trade tape and wrap the engine in a composable.
 
**Stage 3: Market maker bot**
A bot quotes both a buy and a sell price around the current price, all the time. This tightens the spread and makes price oscillate instead of drifting.
 
**Stage 4: Shocks and stop-loss cascade**
We add a control panel with a big market order and a news shock. A price drop triggers stop-loss orders, which push price further, giving a spike within a minute.
 
**Stage 5: Trend followers**
Bots that buy when price rises and sell when it falls join the market. You see momentum runs build up, then reverse.
 
---
 
**Check-in after Stage 2:** decide whether to go deeper on the simulator or move on to Phase 2 (Chart Trainer).
 