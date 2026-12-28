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
  <section style="padding: 8px">
    <button :disabled="state === 'loading'" @click="newRound">New round</button>
    <InfoButton />
    <label>
    <input v-model="useRandom" type="checkbox" :disabled="state === 'loading'" @change="newRound" />
      Random data
    </label>
    <button type="button" @click="showStats = !showStats">Stats</button>
    <StatsView v-if="showStats" :attempts="attempts" />
    <p v-if="state === 'loading'">Loading...</p>
    <p v-else-if="state === 'error'">Could not load data. Did you run scripts/prepare.ts?</p>
    <template v-else-if="round">
      <p>Stock and date are hidden. Orange line: VWAP. Dashed: previous day (PDH, PDL, PDC) and opening range (ORH, ORL).</p>
      <CandleChart :key="state" :candles="shown" :vwap="vwapValues" :levels="levels" />
      <DecisionForm v-if="state === 'deciding'" @commit="onCommit" />
      <RevealPanel v-else-if="last" :attempt="last" :total="attempts.length" />
    </template>
  </section>
</template>