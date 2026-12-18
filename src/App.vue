<script setup lang="ts">
import { reactive, ref } from 'vue'
import { OrderBook } from './engine/OrderBook'
import OrderBookView from './components/OrderBookView.vue'

const book = reactive(new OrderBook())

const side = ref<'buy' | 'sell'>('buy')
const kind = ref<'limit' | 'market'>('limit')
const price = ref(100)
const qty = ref(10)

function submit() {
  if (kind.value === 'limit') {
    book.addLimitOrder(side.value, price.value, qty.value)
  } else {
    book.addMarketOrder(side.value, qty.value)
  }
}
</script>

<template>
  <main>
    <h1>Stocky</h1>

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

    <OrderBookView :bids="book.bids" :asks="book.asks" :spread="book.spread" />

    <h2>Last 5 trades</h2>
    <ul>
      <li v-for="t in book.trades.slice(-5).reverse()" :key="t.id">
        {{ t.qty }} @ {{ t.price }}
      </li>
    </ul>
  </main>
</template>

<style scoped>
main {
  padding: 1rem;
  font-family: sans-serif;
}
form {
  display: flex;
  gap: 8px;
  margin-bottom: 1rem;
}
input { width: 80px; }
</style>