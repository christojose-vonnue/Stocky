<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import {
  CandlestickSeries, ColorType, HistogramSeries, LineSeries, LineStyle, createChart,
  type IChartApi, type IPriceLine, type ISeriesApi, type Time, type UTCTimestamp,
} from 'lightweight-charts'
import type { Candle, Level } from '../trainer/types'

const props = defineProps<{
  candles: Candle[]
  vwap: number[]
  levels: Level[]
  theme: 'dark' | 'light'
}>()

const box = ref<HTMLDivElement | null>(null)
let chart: IChartApi
let candleSeries: ISeriesApi<'Candlestick'>
let volumeSeries: ISeriesApi<'Histogram'>
let vwapSeries: ISeriesApi<'Line'>
let lines: IPriceLine[] = []

// Every round is drawn on the same fake day, so the real date can't leak
const DAY0 = Date.UTC(2000, 0, 3) / 1000
const toTime = (c: Candle) => (DAY0 + c.minutes * 60) as UTCTimestamp
const pad = (n: number) => String(n).padStart(2, '0')
const clock = (t: Time) => {
  const m = ((t as number) - DAY0) / 60
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`
}

const chartOptions = (theme: 'dark' | 'light') => {
  const light = theme === 'light'
  return {
    layout: {
      background: { type: ColorType.Solid, color: light ? '#ffffff' : '#0d1118' },
      textColor: light ? '#4b5c70' : '#9ba9bd',
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    },
    grid: {
      vertLines: { color: light ? '#d7e0eb' : '#263244' },
      horzLines: { color: light ? '#d7e0eb' : '#263244' },
    },
    crosshair: {
      vertLine: {
        color: light ? '#2563eb' : '#4da3ff',
        labelBackgroundColor: light ? '#2563eb' : '#4da3ff',
      },
      horzLine: {
        color: light ? '#2563eb' : '#4da3ff',
        labelBackgroundColor: light ? '#2563eb' : '#4da3ff',
      },
    },
    rightPriceScale: {
      borderColor: light ? '#d7e0eb' : '#263244',
      textColor: light ? '#74839a' : '#718096',
    },
    timeScale: {
      borderColor: light ? '#d7e0eb' : '#263244',
      timeVisible: true,
      secondsVisible: false,
    },
    localization: { timeFormatter: clock },
  }
}

function applyTheme() {
  if (!chart || !candleSeries || !vwapSeries) return
  const light = props.theme === 'light'
  chart.applyOptions(chartOptions(props.theme))
  candleSeries.applyOptions({
    upColor: light ? '#087f5b' : '#2dd4a8',
    downColor: light ? '#dc2626' : '#ff5c69',
    wickUpColor: light ? '#087f5b' : '#2dd4a8',
    wickDownColor: light ? '#dc2626' : '#ff5c69',
  })
  vwapSeries.applyOptions({ color: light ? '#b7791f' : '#f5b942' })
  render()
}

function render() {
  const { candles } = props
  candleSeries.setData(candles.map((c) => ({ time: toTime(c), open: c.open, high: c.high, low: c.low, close: c.close })))
  volumeSeries.setData(candles.map((c) => ({
    time: toTime(c), value: c.volume,
    color: c.close >= c.open
      ? props.theme === 'light' ? 'rgba(8, 127, 91, 0.42)' : 'rgba(45, 212, 168, 0.42)'
      : props.theme === 'light' ? 'rgba(220, 38, 38, 0.42)' : 'rgba(255, 92, 105, 0.42)',
  })))
  vwapSeries.setData(candles.map((c, i) => ({ time: toTime(c), value: props.vwap[i] ?? c.close })))

  lines.forEach((l) => candleSeries.removePriceLine(l))
  lines = props.levels.map((l) => candleSeries.createPriceLine({
    price: l.price, title: l.title,
    color: l.title === 'PDH' || l.title === 'PDL' || l.title === 'PDC'
      ? props.theme === 'light' ? '#2563eb' : '#4da3ff'
      : props.theme === 'light' ? '#b7791f' : '#f5b942',
    lineStyle: LineStyle.Dashed, lineWidth: 1, axisLabelVisible: true,
  }))
  chart.timeScale().fitContent()
}

onMounted(() => {
  chart = createChart(box.value!, { autoSize: true, ...chartOptions(props.theme) })
  candleSeries = chart.addSeries(CandlestickSeries, {
    upColor: '#2dd4a8', downColor: '#ff5c69', borderVisible: false,
    wickUpColor: '#2dd4a8', wickDownColor: '#ff5c69',
  })
  // priceScaleId '' = its own invisible scale, squeezed into the bottom 20%
  volumeSeries = chart.addSeries(HistogramSeries, {
    priceFormat: { type: 'volume' }, priceScaleId: '', lastValueVisible: false, priceLineVisible: false,
  })
  volumeSeries.priceScale().applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } })
  vwapSeries = chart.addSeries(LineSeries, {
    color: '#f5b942', lineWidth: 2, priceLineVisible: false, lastValueVisible: false,
  })
  render()
})

watch(() => [props.candles, props.vwap, props.levels], render)
watch(() => props.theme, applyTheme)
onUnmounted(() => chart.remove())
</script>

<template>
  <div ref="box" class="chart" aria-label="Hidden-round candle chart"></div>
</template>

<style scoped>
.chart {
  width: 100%;
  height: clamp(360px, 50vw, 620px);
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-alt);
}
</style>