<script setup lang="ts">
import { computed } from 'vue'
import type { Guide } from '../trainer/patternGuide'

const props = defineProps<{ guide: Guide }>()

// SVG y grows downwards, so a price p is drawn at 100 - p
const points = computed(() => {
  const line = props.guide.line ?? []
  return line.map((p, i) => `${5 + (i * 90) / (line.length - 1)},${100 - p}`).join(' ')
})
const x = (i: number) => ((i + 0.5) * 100) / (props.guide.candles?.length ?? 1)
</script>

<template>
  <svg viewBox="0 0 100 100" width="90" height="70">
    <line v-for="l in guide.levels" :key="l" x1="0" x2="100" :y1="100 - l" :y2="100 - l"
      stroke="#888" stroke-dasharray="4" />
    <polyline v-if="guide.line" :points="points" fill="none" stroke="#3b82f6" stroke-width="3" />
    <g v-for="([o, h, l, c], i) in guide.candles" :key="i"
      :stroke="c >= o ? '#26a69a' : '#ef5350'" :fill="c >= o ? '#26a69a' : '#ef5350'">
      <line :x1="x(i)" :x2="x(i)" :y1="100 - h" :y2="100 - l" stroke-width="2" />
      <rect :x="x(i) - 7" :y="100 - Math.max(o, c)" width="14" :height="Math.max(Math.abs(c - o), 2)" />
    </g>
  </svg>
</template>