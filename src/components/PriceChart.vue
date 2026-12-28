<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import {
  ColorType,
  createChart,
  LineSeries,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from 'lightweight-charts'

interface Point { time: number; value: number }

const props = defineProps<{ points: Point[]; theme: 'dark' | 'light' }>()

const container = ref<HTMLDivElement | null>(null)
let chart: IChartApi
let series: ISeriesApi<'Line'>

function toPoint(p: Point) {
  return { time: p.time as UTCTimestamp, value: p.value }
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
      secondsVisible: true,
    },
  }
}

function applyTheme() {
  if (!chart || !series) return
  chart.applyOptions(chartOptions(props.theme))
  series.applyOptions({ color: props.theme === 'light' ? '#2563eb' : '#4da3ff' })
}

// The chart library draws into a plain div, so we create it once the div exists
onMounted(() => {
  chart = createChart(container.value!, { autoSize: true, ...chartOptions(props.theme) })
  series = chart.addSeries(LineSeries, {
    color: '#4da3ff',
    lineWidth: 2,
    priceLineVisible: false,
    lastValueVisible: true,
  })
  series.setData(props.points.map(toPoint))
})

// When a new point arrives, push only that one point to the chart
watch(
  () => props.points.length,
  () => {
    const last = props.points[props.points.length - 1]
    if (last) series.update(toPoint(last))
  },
)

watch(() => props.theme, applyTheme)

onUnmounted(() => chart.remove())
</script>

<template>
  <div ref="container" class="chart" aria-label="Live price chart"></div>
</template>

<style scoped>
.chart {
  width: 100%;
  height: clamp(280px, 36vw, 420px);
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-alt);
}
</style>