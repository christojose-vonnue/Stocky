<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import {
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
    timeScale: { timeVisible: true, secondsVisible: true },
  })
  series = chart.addSeries(LineSeries, { color: '#2962ff', lineWidth: 2 })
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
  <div ref="container" class="chart"></div>
</template>

<style scoped>
.chart {
  width: 100%;
  max-width: 700px;
  height: 300px;
}
</style>