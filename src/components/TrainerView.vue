<script setup lang="ts">
import { computed, ref } from 'vue'
import CandleChart from './CandleChart.vue'
import DecisionForm from './DecisionForm.vue'
import { useTrainer } from '../composables/useTrainer'
import { loadSessions, loadSymbols, pickRound } from '../trainer/deck'
import { openingRange, vwap } from '../trainer/indicators'
import InfoButton from './InfoButton.vue'
import RevealPanel from './RevealPanel.vue'
import { useAttempts } from '../composables/useAttempts'
import { HORIZON, score } from '../trainer/scoring'
import type { Decision } from '../trainer/types'
import StatsView from './StatsView.vue'
import { randomSessions } from '../trainer/randomWalk'
import { RANDOM_SYMBOL } from '../trainer/stats'

const symbols = ref<string[]>([])
defineProps<{ theme: 'dark' | 'light' }>()

// how to get one round; useTrainer decides when to call it
const useRandom = ref(false)
const showStats = ref(false)
async function loadRound() {
  if (useRandom.value) return pickRound(RANDOM_SYMBOL, randomSessions())
  if (symbols.value.length === 0) symbols.value = await loadSymbols()
  const symbol = symbols.value[Math.floor(Math.random() * symbols.value.length)]!
  return pickRound(symbol, await loadSessions(symbol))
}

const { state, round, decision, newRound, submit } = useTrainer(loadRound)

const { attempts } = useAttempts()
const last = computed(() => attempts.value[attempts.value.length - 1])

// future candles join the chart only after the call is locked
const shown = computed(() => {
  const r = round.value
  if (!r) return []
  return state.value === 'revealed' ? [...r.visible, ...r.future.slice(0, HORIZON)] : r.visible
})

function onCommit(call: Decision) {
  const r = round.value
  if (!r || state.value !== 'deciding') return
  submit(call)
  const result = score(r.visible, r.future)
  attempts.value.push({
    ...call,
    ...result,
    symbol: r.symbol,
    date: r.date,
    cutoff: r.visible[r.visible.length - 1]!.minutes,
    correct: call.direction === result.outcome,
  })
}

// computed from the visible candles only
const vwapValues = computed(() => vwap(shown.value))
const levels = computed(() => {
  const r = round.value
  if (!r) return []
  const range = openingRange(r.visible)
  return [
    { price: r.prevDay.high, title: 'PDH', color: '#8884d8' },
    { price: r.prevDay.low, title: 'PDL', color: '#8884d8' },
    { price: r.prevDay.close, title: 'PDC', color: '#888888' },
    { price: range.high, title: 'ORH', color: '#e0a030' },
    { price: range.low, title: 'ORL', color: '#e0a030' },
  ]
})
</script>

<template>
  <section class="trainer">
    <header class="screen-heading">
      <div>
        <p class="eyebrow">Decision practice</p>
        <h1>Trainer</h1>
        <p class="subtitle">Read the chart, make a call, then reveal the result.</p>
      </div>
      <div class="toolbar">
        <button
          type="button"
          class="secondary-button"
          :disabled="state === 'loading'"
          @click="newRound"
        >
          New round
        </button>
        <label class="random-toggle">
          <input
            v-model="useRandom"
            type="checkbox"
            :disabled="state === 'loading'"
            @change="newRound"
          />
          Random data
        </label>
        <button
          type="button"
          class="secondary-button"
          :aria-expanded="showStats"
          @click="showStats = !showStats"
        >
          {{ showStats ? 'Hide stats' : 'Stats' }}
        </button>
        <InfoButton />
      </div>
    </header>

    <StatsView v-if="showStats" :attempts="attempts" />

    <div v-if="state === 'loading'" class="status-card loading" role="status" aria-live="polite">
      <span class="spinner" aria-hidden="true"></span>
      <div>
        <strong>Loading round</strong>
        <p>Preparing the hidden chart…</p>
      </div>
    </div>

    <div v-else-if="state === 'error'" class="status-card error" role="alert">
      <strong>Could not load data</strong>
      <p>Run <code>scripts/prepare.ts</code>, then start a new round.</p>
    </div>

    <template v-else-if="round">
      <div class="privacy-note">
        <span aria-hidden="true">●</span>
        Stock and date stay hidden until the reveal.
      </div>

      <div class="trainer-grid">
        <section class="panel chart-panel" aria-labelledby="trainer-chart">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">Hidden round</p>
              <h2 id="trainer-chart">Price action</h2>
            </div>
            <span class="chart-legend">
              <span><i class="vwap-key"></i>VWAP</span>
              <span><i class="level-key"></i>Reference levels</span>
            </span>
          </div>
          <CandleChart
            :key="state"
            :candles="shown"
            :vwap="vwapValues"
            :levels="levels"
            :theme="theme"
          />
        </section>

        <aside class="panel decision-panel" aria-label="Decision panel">
          <DecisionForm v-if="state === 'deciding'" @commit="onCommit" />
          <RevealPanel v-else-if="last" :attempt="last" :total="attempts.length" />
        </aside>
      </div>
    </template>
  </section>
</template>

<style scoped>
.trainer {
  display: grid;
  gap: var(--space-5);
  padding: var(--space-5);
}

.screen-heading,
.panel-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.screen-heading {
  align-items: center;
}

h1,
h2,
p {
  margin-top: 0;
}

h1 {
  margin-bottom: var(--space-2);
  font-size: clamp(1.75rem, 4vw, 2.5rem);
  letter-spacing: -0.04em;
}

h2 {
  margin-bottom: 0;
  font-size: 1.05rem;
}

.eyebrow {
  margin-bottom: var(--space-1);
  color: var(--color-text-faint);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.subtitle {
  margin-bottom: 0;
  color: var(--color-text-soft);
}

.toolbar {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.secondary-button,
.random-toggle {
  min-height: 40px;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-panel);
  color: var(--color-text-soft);
  font-weight: 700;
}

.random-toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;
}

.random-toggle input {
  width: 16px;
  height: 16px;
  accent-color: var(--color-accent);
}

.status-card {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-panel);
}

.status-card strong,
.status-card p {
  display: block;
  margin: 0;
}

.status-card p {
  margin-top: var(--space-1);
  color: var(--color-text-soft);
}

.status-card.error {
  border-color: rgba(255, 92, 105, 0.38);
  background: var(--color-down-soft);
  color: var(--color-down);
}

.status-card.error p {
  color: var(--color-text-soft);
}

.spinner {
  width: 22px;
  height: 22px;
  border: 2px solid var(--color-border-strong);
  border-top-color: var(--color-accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.privacy-note {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-soft);
  font-size: 0.82rem;
}

.privacy-note span {
  color: var(--color-warning);
}

.trainer-grid {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(300px, 1fr);
  gap: var(--space-5);
  align-items: start;
}

.panel {
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-panel-gradient);
  box-shadow: var(--shadow-panel);
}

.panel-heading {
  margin-bottom: var(--space-4);
}

.chart-legend {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  color: var(--color-text-faint);
  font-size: 0.72rem;
}

.chart-legend span {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
}

.chart-legend i {
  width: 18px;
  height: 2px;
}

.vwap-key {
  background: var(--color-warning);
}

.level-key {
  border-top: 1px dashed var(--color-text-faint);
}

.decision-panel {
  position: sticky;
  top: 88px;
}

@media (max-width: 980px) {
  .trainer-grid {
    grid-template-columns: 1fr;
  }

  .decision-panel {
    position: static;
  }
}

@media (max-width: 640px) {
  .trainer {
    gap: var(--space-4);
    padding: var(--space-4);
  }

  .screen-heading,
  .panel-heading {
    align-items: stretch;
    flex-direction: column;
  }

  .toolbar {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .toolbar > * {
    width: 100%;
  }

  .panel {
    padding: var(--space-4);
  }

  .chart-legend {
    justify-content: flex-start;
    flex-wrap: wrap;
  }
}
</style>