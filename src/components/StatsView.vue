<script setup lang="ts">
import { computed } from 'vue'
import { groupBy, RANDOM_SYMBOL, summarise, timeOfDay } from '../trainer/stats'
import type { Attempt } from '../trainer/types'

const props = defineProps<{ attempts: Attempt[] }>()
const pct = (x: number) => `${Math.round(x * 100)}%`

const sections = computed(() =>
  [
    { title: 'Real data', list: props.attempts.filter((a) => a.symbol !== RANDOM_SYMBOL) },
    { title: 'Random data (control)', list: props.attempts.filter((a) => a.symbol === RANDOM_SYMBOL) },
  ].map(({ title, list }) => ({
    title,
    count: list.length,
    tables: [
      { label: 'Overall', rows: [summarise('all', list)] },
      { label: 'Pattern', rows: groupBy(list, (a) => a.pattern) },
      { label: 'Confidence', rows: groupBy(list, (a) => a.confidence) },
      { label: 'Time of day', rows: groupBy(list, (a) => timeOfDay(a.cutoff)) },
      { label: 'Over time', rows: groupBy(list, (_, i) => `from #${Math.floor(i / 50) * 50 + 1}`) },
    ],
  })),
)
</script>

<template>
  <div v-for="s in sections" :key="s.title">
    <h3>{{ s.title }}</h3>
    <p v-if="s.count === 0">No attempts yet.</p>
    <template v-else>
      <table v-for="t in s.tables" :key="t.label">
        <thead>
          <tr><th>{{ t.label }}</th><th>No.</th><th>Accuracy</th><th>Baseline</th><th>Verdict</th></tr>
        </thead>
        <tbody>
          <tr v-for="r in t.rows" :key="r.name">
            <td>{{ r.name }}</td>
            <td>{{ r.n }}</td>
            <td>
              {{ pct(r.accuracy) }} ± {{ pct(r.margin) }}
              <div class="bar" :style="{ width: pct(r.accuracy) }"></div>
            </td>
            <td>{{ pct(r.baseline) }}</td>
            <td>{{ r.verdict }}</td>
          </tr>
        </tbody>
      </table>
    </template>
  </div>
</template>

<style scoped>
table { border-collapse: collapse; margin-bottom: 12px; }
th, td { border: 1px solid #888; padding: 4px 8px; text-align: left; min-width: 90px; }
.bar { height: 4px; background: #3b82f6; }
</style>