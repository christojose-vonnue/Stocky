<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Confidence, Decision, Direction, Pattern } from '../trainer/types'

const emit = defineEmits<{ commit: [decision: Decision] }>()

const directions: Direction[] = ['up', 'down', 'sideways']
const direction = ref<Direction | ''>('')
const confidence = ref<Confidence>('medium')
const pattern = ref<Pattern | ''>('')
const reason = ref('')

const ready = computed(
  () => direction.value !== '' && pattern.value !== '' && reason.value.trim() !== '',
)

function lockIn() {
  if (direction.value === '' || pattern.value === '' || !reason.value.trim()) return
  emit('commit', {
    direction: direction.value,
    confidence: confidence.value,
    pattern: pattern.value,
    reason: reason.value.trim(),
  })
}
</script>

<template>
  <form @submit.prevent="lockIn">
    <p>Next 60 minutes:</p>
    <label v-for="d in directions" :key="d">
      <input v-model="direction" type="radio" :value="d" /> {{ d }}
    </label>

    <p>
      <label>Confidence
        <select v-model="confidence">
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </label>
      <label>Pattern
        <select v-model="pattern">
          <option value="" disabled>Choose one</option>
          <option value="breakout">Opening-range breakout</option>
          <option value="vwap">VWAP reclaim or rejection</option>
          <option value="pullback">Trend pullback</option>
          <option value="range">Range bounce</option>
          <option value="reversal">Reversal</option>
        </select>
      </label>
    </p>

    <textarea v-model="reason" rows="3" placeholder="Why? What do you see?"></textarea>
    <p><button type="submit" :disabled="!ready">Lock in</button></p>
  </form>
</template>

<style scoped>
label { margin-right: 1rem; }
textarea { width: 100%; }
</style>