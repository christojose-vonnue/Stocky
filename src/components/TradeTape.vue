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
  <div class="tape-wrap">
    <p v-if="rows.length === 0" class="empty">No trades yet.</p>
    <ul v-else class="tape" aria-label="Recent trades">
      <li v-for="row in rows" :key="row.id" :class="row.dir">
        <span class="direction">
          <span aria-hidden="true">{{ row.dir === 'up' ? '↑' : row.dir === 'down' ? '↓' : '→' }}</span>
          {{ row.dir === 'up' ? 'Up' : row.dir === 'down' ? 'Down' : 'Flat' }}
        </span>
        <span class="trade">
          <strong>{{ row.qty }}</strong>
          <span>at</span>
          <strong>{{ row.price }}</strong>
        </span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.tape-wrap {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-alt);
}

.tape {
  max-height: 330px;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-variant-numeric: tabular-nums;
}

.tape li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3);
  border-bottom: 1px solid rgba(38, 50, 68, 0.55);
}

.tape li:last-child {
  border-bottom: 0;
}

.direction,
.trade {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.direction {
  font-family:
    Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.trade {
  color: var(--color-text-soft);
  font-size: 0.82rem;
}

.trade strong {
  color: var(--color-text);
}

.up .direction {
  color: var(--color-up);
}

.down .direction {
  color: var(--color-down);
}

.flat .direction {
  color: var(--color-text-faint);
}

.empty {
  margin: 0;
  padding: var(--space-5);
  color: var(--color-text-faint);
  text-align: center;
}
</style>