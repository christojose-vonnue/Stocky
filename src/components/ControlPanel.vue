<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  (e: 'bigOrder', side: 'buy' | 'sell', qty: number): void
  (e: 'news', direction: 'up' | 'down'): void
}>()

const size = ref(500)
</script>

<template>
  <div class="panel">
    <h3>Shocks</h3>
    <label>Size <input v-model.number="size" type="number" min="1" /></label>
    <button @click="emit('bigOrder', 'buy', size)">Big market BUY</button>
    <button @click="emit('bigOrder', 'sell', size)">Big market SELL</button>
    <button @click="emit('news', 'up')">Good news</button>
    <button @click="emit('news', 'down')">Bad news</button>
  </div>
</template>

<style scoped>
.panel { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.panel h3 { margin: 0; }
input { width: 70px; }
</style>