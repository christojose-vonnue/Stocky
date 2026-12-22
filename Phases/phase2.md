# Stocky — Phase 2: Chart Trainer (Intraday)

A practice tool built around the way you trade. It shows a real intraday chart (5-minute candles) from the 9:15 open up to a random cutoff, hides the rest of the session, and asks you to predict the next 30 to 60 minutes and write your reason. After you commit, it reveals what happened, scores you, and keeps statistics on which of your reads actually work.
Stack: Vue 3, Vite, TypeScript, Vitest, lightweight-charts (already installed), browser storage, CSV files, `tsx` for a small data-preparation script. No database.

---

## 1. Learning objectives

**Market concepts**
- The shape of an Indian trading session (9:15 to 15:30): the opening burst, the midday lull, the closing move
- Reading 5-minute candles (open, high, low, close) and volume
- VWAP, the opening range, the previous day's high, low and close, and the gap at the open
- Intraday setups to tag and test: opening-range breakout, VWAP reclaim or rejection, trend pullback, range bounce, reversal
- Hindsight bias: why every old chart looks obvious, and why we hide the future
- Look-ahead bias: why indicators must only use candles you could actually see at the cutoff
- Sample size: how many attempts before an accuracy number means anything (margin of error is about 1.96 x sqrt(p x (1 - p) / n), so 60% over 50 attempts is roughly plus or minus 14 points, and over 200 attempts roughly plus or minus 7)
- Baseline: your accuracy only matters compared with a blind guess (about 33% for three choices, higher if one outcome is more common)
- Confidence calibration: when you say "high confidence", are you actually right more often?
- Time of day: whether your reads are better in the first hour than later

**Vue 3 skills**
- Forms: `v-model` on select, radio and textarea; submitting with `@submit.prevent`
- Showing different screens by state with `v-if` / `v-else-if` / `v-else`
- Switching tabs without a router
- Loading files on demand with `fetch` and `async/await`, with loading and error states
- Persisting state: `watch` with `{ deep: true }` and `localStorage`
- Updating a third-party chart from reactive data (candles, volume and a VWAP line)
- Computed grouping and filtering for statistics

**Engineering skills**
- Parsing messy CSV data and validating it (skipping bad rows and suspicious sessions)
- Resampling: merging 1-minute candles into 5-minute candles
- A Node preparation script that reuses the same TypeScript functions as the app
- Pure functions for indicators and scoring, each tested with Vitest
- A small state machine: deciding, then revealed
- Preventing look-ahead bugs: the future candles never reach the chart component
- Saving and reloading data safely (empty or corrupt storage)

---

## 2. Before vs After

| Stage | Before | After |
| --- | --- | --- |
| Start | Stocky has only the Phase 1 simulator | Two tabs (Simulator and Trainer), a `raw-data/` folder with 1-minute files, a `trainer/` folder |
| 1 | Large 1-minute CSV files that a browser cannot load comfortably | A script turns them into small 5-minute files, grouped by session, with a list of available stocks; parsing and resampling are tested |
| 2 | No chart of intraday history | A session loads, a random cutoff is chosen, and the chart shows candles, volume and VWAP up to that point, with the stock name and real dates hidden |
| 3 | The chart is passive | You choose up, down or sideways, set confidence, pick a pattern tag and write your reason; submitting locks the call |
| 4 | A locked call goes nowhere | The next candles are revealed, the call is scored against a 30 to 60 minute horizon, and the attempt is saved so history survives a refresh |
| 5 | Attempts are just a list | Stats by pattern, confidence, time of day and over time, with sample-size warnings, a baseline comparison and a control deck of random data |
| End | Nothing | A trainer that measures your intraday reads and shows where you have evidence of skill and where you do not |

---

## 3. Approx files and code required

Line counts are estimates for the end of the phase (about 1,300 lines in total). Each file is delivered at 100-150 lines or less.

| File | Purpose | Approx lines | Stage |
| --- | --- | --- | --- |
| `src/App.vue` | Add tabs (Simulator, Trainer) | 40 | Setup |
| `src/trainer/types.ts` | `Candle`, `Session`, `Round`, `Decision`, `Attempt`, `Outcome` | 50 | 1 |
| `src/trainer/parseCsv.ts` | CSV text to 1-minute `Candle[]`, skipping bad rows | 60 | 1 |
| `src/trainer/resample.ts` | Merge 1-minute candles into 5-minute candles | 40 | 1 |
| `src/trainer/sessions.ts` | Split candles into trading sessions, drop odd sessions | 50 | 1 |
| `src/trainer/parseCsv.test.ts` | Tests for parsing | 40 | 1 |
| `src/trainer/resample.test.ts` | Tests for resampling and sessions | 60 | 1 |
| `scripts/prepare.ts` | Reads `raw-data/`, writes 5-minute files to `public/data/` | 70 | 1 |
| `src/trainer/indicators.ts` | VWAP, opening range, previous day levels (visible candles only) | 70 | 2 |
| `src/trainer/indicators.test.ts` | Tests for indicators and the no-look-ahead rule | 60 | 2 |
| `src/trainer/deck.ts` | Fetches a stock file, picks a random session and cutoff | 60 | 2 |
| `src/components/CandleChart.vue` | Candles, volume and VWAP for the visible candles | 110 | 2 |
| `src/components/TrainerView.vue` | Layout of the Trainer tab, shows the right panel by state | 70 | 3 |
| `src/components/DecisionForm.vue` | Direction, confidence, pattern tag, reason | 90 | 3 |
| `src/composables/useTrainer.ts` | Round state machine (loading, deciding, revealed), next round | 110 | 3-4 |
| `src/trainer/scoring.ts` | Classify what happened (up, down, sideways) and score a call | 40 | 4 |
| `src/trainer/scoring.test.ts` | Tests for scoring | 50 | 4 |
| `src/components/RevealPanel.vue` | Shows the result, the real stock and the real date | 60 | 4 |
| `src/composables/useAttempts.ts` | Saves and loads attempts in `localStorage` | 40 | 4 |
| `src/trainer/stats.ts` | Group, accuracy, baseline, margin of error, time buckets | 100 | 5 |
| `src/trainer/stats.test.ts` | Tests for stats | 50 | 5 |
| `src/components/StatsView.vue` | Tables and simple bars for the statistics | 110 | 5 |

**Data you need (before Stage 1)**
- 1-minute candle files for about 15 stocks from the ready-made collection described in `phase2-data.md` (Nifty 50 and Next 100 stocks, 2017 to 2020). Pick a mix of sectors and some jumpy and some calm stocks
- We keep one or two years per stock, which gives roughly 19,000 five-minute candles per stock per year and keeps the app fast
- The collection is community-shared, so check its licence, use it for personal learning only, and keep the raw files out of git (`raw-data/` goes in `.gitignore`)
- Data from 2017 to 2020 may not be adjusted for splits and bonus issues, so Stage 1 skips sessions with suspicious jumps
- Recent data from a free broker API can be added later by writing one more small script

Folder layout:

```
Stocky/
  raw-data/        1-minute files you download (not in git)
  scripts/         prepare.ts (Node script)
  public/data/     5-minute files the app loads (generated)
  src/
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

Patterns you will meet again in almost every Vue 3 project. Some repeat from Phase 1, and loading, forms and storage are new.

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

<p v-if="state === 'loading'">Loading...</p>
<DecisionForm v-else-if="state === 'deciding'" @commit="onCommit" />
<RevealPanel v-else :result="result" />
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

**Loading a file with async/await (with loading and error states)**
```ts
const state = ref<'loading' | 'ready' | 'error'>('loading')

async function loadStock(symbol: string) {
  try {
    const res = await fetch(`/data/${symbol}.csv`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    candles.value = parseCsv(await res.text())
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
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

**Unit test pattern (Vitest)**
```ts
import { describe, it, expect } from 'vitest'

describe('resample', () => {
  it('merges five 1-minute candles into one 5-minute candle', () => {
    const out = resample(fiveMinuteSample, 5)
    expect(out).toHaveLength(1)
    expect(out[0]).toMatchObject({ open: 100, high: 105, low: 99, close: 104 })
  })
})
```

---

## 5. Stages in this phase

**Total: 5 stages** (plus a short setup before Stage 1).

**Setup:** Create the branch `phase2/chart-trainer`, put the downloaded 1-minute files in `raw-data/` (and add it to `.gitignore`), install `tsx`, create the `trainer/` and `scripts/` folders, and add two tabs (Simulator and Trainer) to `App.vue`. The Simulator keeps working exactly as before.

**Stage 1: Data preparation and parsing**
We parse the 1-minute CSV files, resample them to 5-minute candles, split them into trading sessions and drop suspicious ones. A Node script writes small 5-minute files the app can load, and the parsing and resampling are tested.

**Stage 2: Session loader, indicators and chart**
The app loads a stock file, picks a random session and a random cutoff, and computes VWAP, the opening range and previous day levels from the visible candles only. The chart draws candles, volume and VWAP, with the stock name and real dates hidden.

**Stage 3: Decision form and round flow**
You pick up, down or sideways, set confidence, choose a pattern tag and write your reason. A small state machine (loading, deciding, revealed) locks your call the moment you submit.

**Stage 4: Reveal, scoring and saving**
The next 30 to 60 minutes of candles appear and your call is scored against what happened, with a small move counted as sideways. Each attempt is saved in browser storage so your history survives a refresh.

**Stage 5: Stats, baseline and control deck**
We group attempts by pattern, confidence, time of day and over time, and show accuracy next to the baseline and the margin of error, with a warning when a group has fewer than 200 attempts. A control deck of random-walk sessions shows what your accuracy looks like when there is nothing to find.

---

**Check-in after Stage 3:** you can already practise. Decide whether to finish scoring and stats first, or prepare more stocks.

**Check-in after Stage 5:** keep practising until the patterns you care about have 200 or more attempts. Phase 3 (Backtester and paper trading) starts with the patterns that beat their baseline, and the others stay in practice.