<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import CandleChart from './CandleChart.vue'
import { loadSessions, loadSymbols, pickRound, type Round } from '../trainer/deck'
import { openingRange, vwap } from '../trainer/indicators'

const state = ref<'loading' | 'ready' | 'error'>('loading')
const round = ref<Round | null>(null)
const symbols = ref<string[]>([])

async function newRound() {
  state.value = 'loading'
  try {
    if (symbols.value.length === 0) symbols.value = await loadSymbols()
    const symbol = symbols.value[Math.floor(Math.random() * symbols.value.length)]!
    round.value = pickRound(symbol, await loadSessions(symbol))
    state.value = 'ready'
  } catch (e) {
    console.error(e)
    state.value = 'error'
  }
}
onMounted(newRound)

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
    <p v-if="state === 'loading'">Loading...</p>
    <p v-else-if="state === 'error'">Could not load data. Did you run scripts/prepare.ts?</p>
    <template v-else-if="round">
      <p>Stock and date are hidden. Orange line: VWAP. Dashed: previous day (PDH, PDL, PDC) and opening range (ORH, ORL).</p>
      <CandleChart :candles="round.visible" :vwap="vwapValues" :levels="levels" />
    </template>
  </section>
</template>