<script setup lang="ts">
import type { Attempt } from '../trainer/types'

defineProps<{ attempt: Attempt; total: number }>()
</script>

<template>
  <div>
    <h3>{{ attempt.correct ? 'Correct' : 'Wrong' }}</h3>
    <p>
      You said <strong>{{ attempt.direction }}</strong>, it went
      <strong>{{ attempt.outcome }}</strong> ({{ attempt.movePct.toFixed(2) }}%).
    </p>
    <p>{{ attempt.symbol }}, {{ attempt.date }}</p>
    <p>Your reason: "{{ attempt.reason }}"</p>
    <p>Saved attempts: {{ total }}</p>
  </div>
</template>