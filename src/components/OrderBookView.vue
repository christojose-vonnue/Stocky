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
  <div class="book-wrap">
    <table class="book">
      <thead>
        <tr>
          <th scope="col">Price</th>
          <th scope="col">Qty</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="level in askLevels" :key="'a' + level.price" class="ask">
          <td><span class="direction">Sell / Short</span>{{ level.price }}</td>
          <td>{{ level.qty }}</td>
        </tr>
        <tr v-if="askLevels.length === 0" class="empty-row">
          <td colspan="2">No sell orders</td>
        </tr>
        <tr class="spread">
          <td colspan="2" rowspan="1">
            <span>Spread</span>
            <strong>{{ spread ?? '-' }}</strong>
          </td>
        </tr>
        <tr v-for="level in bidLevels" :key="'b' + level.price" class="bid">
          <td><span class="direction">Buy / Long</span>{{ level.price }}</td>
          <td>{{ level.qty }}</td>
        </tr>
        <tr v-if="bidLevels.length === 0" class="empty-row">
          <td colspan="2">No buy orders</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.book-wrap {
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-alt);
}

.book {
  width: 100%;
  border-collapse: collapse;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-variant-numeric: tabular-nums;
}

th,
td {
  padding: var(--space-2) var(--space-3);
  text-align: right;
}

th {
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-faint);
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

td:first-child {
  text-align: left;
}

.ask td {
  color: var(--color-down);
}

.bid td {
  color: var(--color-up);
}

.ask td,
.bid td {
  border-bottom: 1px solid rgba(38, 50, 68, 0.55);
}

.direction {
  display: inline-block;
  min-width: 82px;
  margin-right: var(--space-2);
  color: var(--color-text-faint);
  font-family:
    Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.spread td {
  padding-block: var(--space-3);
  border-block: 1px solid var(--color-border-strong);
  background: var(--color-panel-hover);
  color: var(--color-text-soft);
  font-family:
    Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
  text-align: center;
}

.spread td span {
  float: left;
}

.spread strong {
  float: right;
  color: var(--color-text);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.empty-row td {
  padding: var(--space-3);
  color: var(--color-text-faint);
  text-align: center;
}
</style>