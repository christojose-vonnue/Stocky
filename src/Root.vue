<script setup lang="ts">
import { ref } from 'vue'
import Simulator from './App.vue'
import TrainerView from './components/TrainerView.vue'

const tab = ref<'sim' | 'trainer'>('sim')
</script>

<template>
  <nav style="display: flex; gap: 8px; padding: 8px">
    <button :disabled="tab === 'sim'" @click="tab = 'sim'">Simulator</button>
    <button :disabled="tab === 'trainer'" @click="tab = 'trainer'">Trainer</button>
  </nav>
  <Simulator v-if="tab === 'sim'" />
  <TrainerView v-else />
</template>