<script setup lang="ts">
import { computed } from 'vue'
import type { Order } from '../engine/types'

const props = defineProps<{
  bids: Order[]
  asks: Order[]
  spread: number | null
}>()

// Merge orders that share a price into one row: { price, qty }
function toLevels(orders: Order[]) {
  const levels = new Map<number, number>()
  for (const o of orders) {
    levels.set(o.price, (levels.get(o.price) ?? 0) + o.qty)
  }
  return [...levels].map(([price, qty]) => ({ price, qty }))
}

const bidLevels = computed(() => toLevels(props.bids).slice(0,8))
// take the 8 best asks first, then reverse so the best ask sits right above the spread
const askLevels = computed(() => toLevels(props.asks).slice(0,8).reverse())
</script>

<template>
  <table class="book">
    <thead>
      <tr><th>Price</th><th>Qty</th></tr>
    </thead>
    <tbody>
      <tr v-for="level in askLevels" :key="'a' + level.price" class="ask">
        <td>{{ level.price }}</td>
        <td>{{ level.qty }}</td>
      </tr>
      <tr class="spread">
        <td colspan="2">Spread: {{ spread ?? '-' }}</td>
      </tr>
      <tr v-for="level in bidLevels" :key="'b' + level.price" class="bid">
        <td>{{ level.price }}</td>
        <td>{{ level.qty }}</td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.book {
  border-collapse: collapse;
  min-width: 200px;
}
th, td {
  padding: 2px 12px;
  text-align: right;
}
.ask td { color: #c0392b; }
.bid td { color: #1e8449; }
.spread td {
  text-align: center;
  background: #eee;
  color: #555;
}
</style>