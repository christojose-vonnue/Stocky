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
  <div class="stats">
    <section v-for="s in sections" :key="s.title" class="stats-section">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Performance</p>
          <h2>{{ s.title }}</h2>
        </div>
        <span class="attempt-count">{{ s.count }} attempts</span>
      </div>

      <p v-if="s.count === 0" class="empty">No attempts yet.</p>

      <div v-else class="table-grid">
        <article v-for="t in s.tables" :key="t.label" class="table-card">
          <h3>{{ t.label }}</h3>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Group</th>
                  <th scope="col">No.</th>
                  <th scope="col">Accuracy</th>
                  <th scope="col">Baseline</th>
                  <th scope="col">Verdict</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="r in t.rows" :key="r.name">
                  <td>{{ r.name }}</td>
                  <td>{{ r.n }}</td>
                  <td>
                    <span>{{ pct(r.accuracy) }} ± {{ pct(r.margin) }}</span>
                    <div class="bar-track">
                      <div class="bar" :style="{ width: pct(r.accuracy) }"></div>
                    </div>
                  </td>
                  <td>{{ pct(r.baseline) }}</td>
                  <td>
                    <span
                      class="verdict"
                      :class="{ edge: r.verdict === 'above baseline' }"
                    >
                      {{ r.verdict }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.stats {
  display: grid;
  gap: var(--space-5);
}

.stats-section {
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: linear-gradient(145deg, rgba(17, 23, 32, 0.96), rgba(13, 17, 24, 0.96));
  box-shadow: var(--shadow-panel);
}

.section-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.eyebrow,
.stats-section h2,
.stats-section h3,
.empty {
  margin-top: 0;
}

.eyebrow {
  margin-bottom: var(--space-1);
  color: var(--color-text-faint);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.stats-section h2 {
  margin-bottom: 0;
  font-size: 1.1rem;
}

.attempt-count {
  color: var(--color-text-faint);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78rem;
}

.table-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.table-card {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-alt);
}

.table-card h3 {
  margin-bottom: 0;
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-soft);
  font-size: 0.78rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.table-scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
}

th,
td {
  padding: var(--space-2) var(--space-3);
  border-bottom: 1px solid rgba(38, 50, 68, 0.55);
  text-align: left;
  white-space: nowrap;
}

th {
  color: var(--color-text-faint);
  font-size: 0.68rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

td {
  color: var(--color-text-soft);
}

tbody tr:last-child td {
  border-bottom: 0;
}

.bar-track {
  width: 100%;
  min-width: 72px;
  height: 4px;
  margin-top: var(--space-1);
  overflow: hidden;
  border-radius: 999px;
  background: var(--color-border);
}

.bar {
  height: 100%;
  border-radius: inherit;
  background: var(--color-accent);
}

.verdict {
  display: inline-flex;
  padding: var(--space-1) var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: 999px;
  color: var(--color-text-faint);
  font-size: 0.68rem;
  font-weight: 700;
}

.verdict.edge {
  border-color: rgba(45, 212, 168, 0.36);
  background: var(--color-up-soft);
  color: var(--color-up);
}

.empty {
  margin-bottom: 0;
  padding: var(--space-5);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text-faint);
  text-align: center;
}

@media (max-width: 980px) {
  .table-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .stats-section {
    padding: var(--space-4);
  }

  .section-heading {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>