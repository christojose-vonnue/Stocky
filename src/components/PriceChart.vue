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

const props = defineProps<{ points: Point[] }>()

const container = ref<HTMLDivElement | null>(null)
let chart: IChartApi
let series: ISeriesApi<'Line'>

function toPoint(p: Point) {
  return { time: p.time as UTCTimestamp, value: p.value }
}

// The chart library draws into a plain div, so we create it once the div exists
onMounted(() => {
  chart = createChart(container.value!, {
    autoSize: true,
    layout: {
      background: { type: ColorType.Solid, color: '#0d1118' },
      textColor: '#9ba9bd',
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    },
    grid: {
      vertLines: { color: '#263244' },
      horzLines: { color: '#263244' },
    },
    crosshair: {
      vertLine: { color: '#4da3ff', labelBackgroundColor: '#4da3ff' },
      horzLine: { color: '#4da3ff', labelBackgroundColor: '#4da3ff' },
    },
    rightPriceScale: {
      borderColor: '#263244',
      textColor: '#718096',
    },
    timeScale: {
      borderColor: '#263244',
      timeVisible: true,
      secondsVisible: true,
    },
  })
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