<script setup lang="ts">
import { ref } from 'vue'
import { useMarket } from './composables/useMarket'
import OrderBookView from './components/OrderBookView.vue'
import PriceChart from './components/PriceChart.vue'
import TradeTape from './components/TradeTape.vue'
import ControlPanel from './components/ControlPanel.vue'

const { market, running, start, stop } = useMarket()

const side = ref<'buy' | 'sell'>('buy')
const kind = ref<'limit' | 'market'>('limit')
const price = ref(100)
const qty = ref(10)

function submit() {
  if (kind.value === 'limit') {
    market.book.addLimitOrder(side.value, price.value, qty.value)
  } else {
    market.book.addMarketOrder(side.value, qty.value)
  }
}
</script>

<template>
  <main>
    <h1>Stocky</h1>

    <div class="controls">
      <button @click="running ? stop() : start()">
        {{ running ? 'Stop' : 'Start' }}
      </button>
      <label>
        <input type="checkbox" v-model="market.makerOn" /> Market maker
      </label>
      <label>
        <input type="checkbox" v-model="market.followersOn" /> Trend followers
      </label>
      <span>Last price: {{ market.lastPrice }}</span>
      <span>Spread: {{ market.book.spread ?? '-' }}</span>
      <span>Stops waiting: {{ market.stops.length }}</span>
      <span>Stops fired: {{ market.stopsFired }}</span>
      <span>Tick: {{ market.tickCount }}</span>
    </div>

    <ControlPanel
      @big-order="(side, qty) => market.bigOrder(side, qty)"
      @news="(direction) => market.newsShock(direction)"
    />

    <PriceChart :points="market.history" />

    <div class="row">
      <OrderBookView
        :bids="market.book.bids"
        :asks="market.book.asks"
        :spread="market.book.spread"
      />
      <TradeTape :trades="market.book.trades" />
    </div>

    <form @submit.prevent="submit">
      <select v-model="side">
        <option value="buy">Buy</option>
        <option value="sell">Sell</option>
      </select>
      <select v-model="kind">
        <option value="limit">Limit</option>
        <option value="market">Market</option>
      </select>
      <input v-model.number="price" type="number" :disabled="kind === 'market'" />
      <input v-model.number="qty" type="number" min="1" />
      <button type="submit">Place order</button>
    </form>
  </main>
</template>

<style scoped>
main { padding: 1rem; font-family: sans-serif; }
.controls { display: flex; gap: 16px; align-items: center; margin-bottom: 1rem; }
.row { display: flex; gap: 48px; margin: 1rem 0; }
form { display: flex; gap: 8px; }
input { width: 80px; }
</style>