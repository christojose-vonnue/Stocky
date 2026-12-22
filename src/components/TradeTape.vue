<script setup lang="ts">
import { computed } from 'vue'
import type { Trade } from '../engine/types'

const props = defineProps<{ trades: Trade[] }>()

// Last 15 trades, newest first, each marked up, down or flat against the trade before it
const rows = computed(() => {
  const recent = props.trades.slice(-16)
  return recent
    .slice(1)
    .map((t, i) => {
      const prev = recent[i]!.price
      const dir = t.price > prev ? 'up' : t.price < prev ? 'down' : 'flat'
      return { id: t.id, price: t.price, qty: t.qty, dir }
    })
    .reverse()
})
</script>

<template>
  <div>
    <h3>Trade tape</h3>
    <ul class="tape">
      <li v-for="row in rows" :key="row.id" :class="row.dir">
        {{ row.qty }} @ {{ row.price }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.tape { list-style: none; padding: 0; margin: 0; font-family: monospace; }
.up { color: #1e8449; }
.down { color: #c0392b; }
.flat { color: #777; }
</style>