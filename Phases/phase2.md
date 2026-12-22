# Stocky — Phase 2: Chart Trainer
 
A practice tool that shows you a real historical chart, hides the future, and asks you to make a call and give a reason. After you commit, it reveals what happened, scores you, and keeps statistics on which of your reads actually work.
Stack: Vue 3, Vite, TypeScript, Vitest, lightweight-charts (already installed), browser storage, CSV files. No database.
 
---
 
## 1. Learning objectives
 
**Market concepts**
- Reading candlesticks (open, high, low, close) and volume
- Trend, range, support and resistance
- Common setups to tag and test: breakout, pullback, reversal, range bounce
- Hindsight bias: why every old chart looks obvious, and why we hide the future
- Sample size: how many attempts before an accuracy number means anything (the margin of error is about 1.96 x sqrt(p x (1 - p) / n), so 60% over 50 attempts is roughly plus or minus 14 points, and over 200 attempts roughly plus or minus 7)
- Baseline: your accuracy only matters compared with what a blind guess would get (about 33% for three choices, or higher if one outcome is more common)
- Confidence calibration: when you say "high confidence", are you actually right more often?
 
**Vue 3 skills**
- Forms: `v-model` on select, radio and textarea; submitting with `@submit.prevent`
- Showing different screens by state with `v-if` / `v-else-if` / `v-else`
- Switching tabs without a router
- Persisting state: `watch` with `{ deep: true }` and `localStorage`
- Loading local files with Vite (`import.meta.glob` with `?raw`)
- Updating a third-party chart from reactive data (candles and volume)
- Computed grouping and filtering for statistics
 
**Engineering skills**
- Parsing and validating messy data (CSV to typed objects)
- A small state machine: deciding, then revealed
- Preventing look-ahead bugs: the future candles never reach the chart component
- Pure functions for scoring and statistics, each tested with Vitest
- Saving and reloading data safely (handling empty or corrupt storage)
 
---
 
## 2. Before vs After
 
| Stage | Before | After |
| --- | --- | --- |
| Start | Stocky has only the Phase 1 simulator | Two tabs (Simulator and Trainer), a data folder with CSV files, a `trainer/` folder |
| 1 | CSV files are just text | Files become typed candle lists, parsed and tested; a random round (stock + start point) can be picked |
| 2 | No chart of historical data | A candlestick and volume chart that shows only the candles up to the cutoff, with the stock name and real dates hidden |
| 3 | The chart is passive | You choose up, down or sideways, set confidence, pick a pattern tag and write your reason; submitting locks the call |
| 4 | A locked call goes nowhere | The next candles are revealed, the call is scored, and the attempt is saved so history survives a refresh |
| 5 | Attempts are just a list | Stats by pattern, confidence and over time, with sample-size warnings, a baseline comparison and a control deck of random data |
| End | Nothing | A trainer that measures your reading of charts and tells you where you have evidence of skill and where you do not |
 
---
 
## 3. Approx files and code required
 
Line counts are estimates for the end of the phase (about 1,000 lines in total). Each file is delivered at 100-150 lines or less.
 
| File | Purpose | Approx lines | Stage |
| --- | --- | --- | --- |
| `src/App.vue` | Add tabs (Simulator, Trainer) | 40 | Setup |
| `src/trainer/types.ts` | `Candle`, `Round`, `Decision`, `Attempt`, `Outcome` | 40 | 1 |
| `src/trainer/parseCsv.ts` | CSV text to `Candle[]`, skipping bad rows | 50 | 1 |
| `src/trainer/parseCsv.test.ts` | Tests for parsing | 50 | 1 |
| `src/trainer/deck.ts` | Loads the CSV files, picks a random stock and start point | 60 | 1 |
| `src/components/CandleChart.vue` | Candlestick and volume chart for the visible candles | 100 | 2 |
| `src/components/TrainerView.vue` | Layout of the Trainer tab, shows the right panel by state | 70 | 3 |
| `src/components/DecisionForm.vue` | Direction, confidence, pattern tag, reason | 90 | 3 |
| `src/composables/useTrainer.ts` | Round state machine (deciding, revealed), next round | 100 | 3-4 |
| `src/trainer/scoring.ts` | Classify what happened (up, down, sideways) and score a call | 40 | 4 |
| `src/trainer/scoring.test.ts` | Tests for scoring | 50 | 4 |
| `src/components/RevealPanel.vue` | Shows the result, the real stock, the real dates | 60 | 4 |
| `src/composables/useAttempts.ts` | Saves and loads attempts in `localStorage` | 40 | 4 |
| `src/trainer/stats.ts` | Group, accuracy, baseline, margin of error | 90 | 5 |
| `src/trainer/stats.test.ts` | Tests for stats | 50 | 5 |
| `src/components/StatsView.vue` | Tables and simple bars for the statistics | 110 | 5 |
| `src/data/*.csv` | 10-20 stock files (daily candles) that you download | not code | Setup |
 
**Data you need (before Stage 1)**
- 10 to 20 CSV files of daily candles, at least 300 rows each, from a mix of large and mid-sized stocks
- Columns: `Date, Open, High, Low, Close, Volume` (extra columns are ignored)
- Download them from public sources, check each site's terms, and keep the files out of git if the terms do not allow sharing them
- Free intraday history is limited, so we start with daily candles. Intraday can be added later if you find a source you can use
 
Folder layout:
 
```
Stocky/
  src/
    data/          CSV files (you add these)
    trainer/       pure TypeScript, no Vue inside
    composables/   Vue state (useMarket from Phase 1, plus useTrainer, useAttempts)
    components/    Vue screens (Phase 1 screens, plus the trainer screens)
    App.vue
    main.ts
  phase1.md
  phase2.md
```
 
---
 
## 4. Common codes
 
Patterns you will meet again in almost every Vue 3 project. Some repeat from Phase 1, and the forms and storage ones are new.
 
**App entry (`main.ts`)** (unchanged from Phase 1)
```ts
import { createApp } from 'vue'
import App from './App.vue'
 
createApp(App).mount('#app')
```
 
**Component skeleton**
```vue
<script setup lang="ts">
// logic goes here
</script>
 
<template>
  <!-- HTML goes here -->
</template>
 
<style scoped>
/* CSS that applies only to this component */
</style>
```
 
**Reactive state (and a computed that groups)**
```ts
import { ref, computed } from 'vue'
 
const attempts = ref<Attempt[]>([])
const correct = computed(() => attempts.value.filter((a) => a.correct).length)
 
// group items by a key, a pattern you will use often
const byPattern = computed(() =>
  attempts.value.reduce<Record<string, Attempt[]>>((groups, a) => {
    (groups[a.pattern] ??= []).push(a)
    return groups
  }, {}),
)
```
 
**Template directives (forms and states)**
```vue
<form @submit.prevent="commit">
  <select v-model="confidence">
    <option value="low">Low</option>
    <option value="high">High</option>
  </select>
  <label><input type="radio" value="up" v-model="direction" /> Up</label>
  <textarea v-model="reason" rows="3"></textarea>
  <button type="submit" :disabled="!reason.trim()">Lock in</button>
</form>
 
<DecisionForm v-if="state === 'deciding'" @commit="onCommit" />
<RevealPanel v-else-if="state === 'revealed'" :result="result" />
<p v-else>Loading...</p>
```
 
**Props and emits**
```ts
const props = defineProps<{ candles: Candle[] }>()
const emit = defineEmits<{ (e: 'commit', decision: Decision): void }>()
emit('commit', { direction: 'up', confidence: 'high', pattern: 'breakout', reason })
```
 
**Lifecycle hooks and cleanup (third-party chart)**
```ts
const container = ref<HTMLDivElement | null>(null)
let chart: IChartApi
 
onMounted(() => { chart = createChart(container.value!, { autoSize: true }) })
onUnmounted(() => chart.remove())
```
 
**Watching a value (update the chart, or save to storage)**
```ts
watch(() => props.candles, (candles) => {
  series.setData(candles.map(toChartPoint))
})
 
watch(attempts, (value) => {
  localStorage.setItem('stocky-attempts', JSON.stringify(value))
}, { deep: true })
```
 
**Composable pattern (state that survives a refresh)**
```ts
// src/composables/useAttempts.ts
export function useAttempts() {
  const attempts = ref<Attempt[]>(load())
  watch(attempts, save, { deep: true })
  return { attempts }
}
// load() reads localStorage inside try/catch and falls back to an empty list
```
 
**Loading local files with Vite**
```ts
const files = import.meta.glob('../data/*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>
// keys are file paths, values are the CSV text
```
 
**Unit test pattern (Vitest)**
```ts
import { describe, it, expect } from 'vitest'
 
describe('parseCsv', () => {
  it('turns a row into a candle', () => {
    const [candle] = parseCsv('Date,Open,High,Low,Close,Volume\n2024-01-02,100,105,99,104,12000')
    expect(candle!.close).toBe(104)
  })
})
```
 
---
 
## 5. Stages in this phase
 
**Total: 5 stages** (plus a short setup before Stage 1).
 
**Setup:** Create the branch `phase2/chart-trainer`, add your CSV files to `src/data/`, create the `trainer/` folder, and add two tabs (Simulator and Trainer) to `App.vue`. The Simulator keeps working exactly as before.
 
**Stage 1: Candle data and parsing**
We turn the CSV text into typed candles, skipping broken rows, and test the parser. A deck helper loads all files and picks a random stock and a random starting point.
 
**Stage 2: Candlestick and volume chart**
A chart component draws only the candles up to the cutoff, so the future never reaches it. Dates are shifted to a fake start and the stock name is hidden, so you cannot recognise the period.
 
**Stage 3: Decision form and round flow**
You pick up, down or sideways, set confidence, choose a pattern tag and write your reason. A small state machine (deciding, then revealed) locks your call the moment you submit.
 
**Stage 4: Reveal, scoring and saving**
The next candles appear and your call is scored against what happened over a fixed horizon, with a small move counted as sideways. Each attempt is saved in browser storage so your history survives a refresh.
 
**Stage 5: Stats, baseline and control deck**
We group attempts by pattern, confidence and time, and show accuracy next to the baseline and the margin of error, with a warning when a group has fewer than 200 attempts. A control deck of random-walk data shows what your accuracy looks like when there is nothing to find.
 
---
 
**Check-in after Stage 3:** you can already practise. Decide whether to finish scoring and stats first, or collect more CSV files.
 
**Check-in after Stage 5:** keep practising until the patterns you care about have 200 or more attempts. Phase 3 (Backtester and paper trading) starts with the patterns that beat their baseline, and the others stay in practice.
 