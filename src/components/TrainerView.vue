<script setup lang="ts">
import { computed, ref } from 'vue'
import CandleChart from './CandleChart.vue'
import DecisionForm from './DecisionForm.vue'
import { useTrainer } from '../composables/useTrainer'
import { loadSessions, loadSymbols, pickRound } from '../trainer/deck'
import { openingRange, vwap } from '../trainer/indicators'
import InfoButton from './InfoButton.vue'

const symbols = ref<string[]>([])

// how to get one round; useTrainer decides when to call it
async function loadRound() {
  if (symbols.value.length === 0) symbols.value = await loadSymbols()
  const symbol = symbols.value[Math.floor(Math.random() * symbols.value.length)]!
  return pickRound(symbol, await loadSessions(symbol))
}

const { state, round, decision, newRound, submit } = useTrainer(loadRound)

// computed from the visible candles only
const vwapValues = computed(() => (round.value ? vwap(round.value.visible) : []))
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
    <p v-if="state === 'loading'">Loading...</p>
    <p v-else-if="state === 'error'">Could not load data. Did you run scripts/prepare.ts?</p>
    <template v-else-if="round">
      <p>Stock and date are hidden. Orange line: VWAP. Dashed: previous day (PDH, PDL, PDC) and opening range (ORH, ORL).</p>
      <CandleChart :candles="round.visible" :vwap="vwapValues" :levels="levels" />

      <DecisionForm v-if="state === 'deciding'" @commit="submit" />
      <p v-else-if="decision">
        Locked: <strong>{{ decision.direction }}</strong>
        ({{ decision.confidence }}, {{ decision.pattern }}). "{{ decision.reason }}"
      </p>
    </template>
  </section>
</template>