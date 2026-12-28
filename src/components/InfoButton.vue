<script setup lang="ts">
import { ref } from 'vue'
import PatternSketch from './PatternSketch.vue'
import { candleGuides, chartGuides } from '../trainer/patternGuide'

const open = ref(false)
const sections = [
  { title: 'Candlesticks', guides: candleGuides },
  { title: 'Chart patterns', guides: chartGuides },
]
</script>

<template>
  <button type="button" title="Pattern guide" :aria-expanded="open" @click="open = !open">ⓘ Patterns</button>
  <div v-if="open" class="panel">
    <template v-for="s in sections" :key="s.title">
      <h3>{{ s.title }}</h3>
      <div v-for="g in s.guides" :key="g.name" class="row">
        <PatternSketch :guide="g" />
        <p><strong>{{ g.name }}</strong><br />{{ g.note }}</p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.panel { max-height: 320px; overflow-y: auto; border: 1px solid #888; padding: 8px; margin: 8px 0; }
.row { display: flex; gap: 12px; align-items: center; }
</style>