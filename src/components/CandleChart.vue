<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import {
  CandlestickSeries, ColorType, HistogramSeries, LineSeries, LineStyle, createChart,
  type IChartApi, type IPriceLine, type ISeriesApi, type Time, type UTCTimestamp,
} from 'lightweight-charts'
import type { Candle, Level } from '../trainer/types'

const props = defineProps<{ candles: Candle[]; vwap: number[]; levels: Level[] }>()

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

function render() {
  const { candles } = props
  candleSeries.setData(candles.map((c) => ({ time: toTime(c), open: c.open, high: c.high, low: c.low, close: c.close })))
  volumeSeries.setData(candles.map((c) => ({
    time: toTime(c), value: c.volume, color: c.close >= c.open ? '#26a69a88' : '#ef535088',
  })))
  vwapSeries.setData(candles.map((c, i) => ({ time: toTime(c), value: props.vwap[i] ?? c.close })))

  lines.forEach((l) => candleSeries.removePriceLine(l))
  lines = props.levels.map((l) => candleSeries.createPriceLine({
    price: l.price, title: l.title, color: l.color,
    lineStyle: LineStyle.Dashed, lineWidth: 1, axisLabelVisible: true,
  }))
  chart.timeScale().fitContent()
}

onMounted(() => {
  chart = createChart(box.value!, {
    autoSize: true,
    layout: { background: { type: ColorType.Solid, color: '#111' }, textColor: '#ccc' },
    grid: { vertLines: { color: '#222' }, horzLines: { color: '#222' } },
    timeScale: { timeVisible: true, secondsVisible: false },
    localization: { timeFormatter: clock },
  })
  candleSeries = chart.addSeries(CandlestickSeries, {
    upColor: '#26a69a', downColor: '#ef5350', borderVisible: false,
    wickUpColor: '#26a69a', wickDownColor: '#ef5350',
  })
  // priceScaleId '' = its own invisible scale, squeezed into the bottom 20%
  volumeSeries = chart.addSeries(HistogramSeries, {
    priceFormat: { type: 'volume' }, priceScaleId: '', lastValueVisible: false, priceLineVisible: false,
  })
  volumeSeries.priceScale().applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } })
  vwapSeries = chart.addSeries(LineSeries, {
    color: '#f5a623', lineWidth: 2, priceLineVisible: false, lastValueVisible: false,
  })
  render()
})

watch(() => [props.candles, props.vwap, props.levels], render)
onUnmounted(() => chart.remove())
</script>

<template>
  <div ref="box" style="height: 420px; width: 100%"></div>
</template>