<script setup lang="ts">
import { ref } from 'vue'

const title = ref('Stocky')
</script>


<template>
  <main>
    <h2>{{ title }}</h2>
    <p>Market simulator, Phase 1</p>
  </main>
</template>

<style scoped>
main {
  padding: 1rem;
  font-family: sans-serif;
}
</style>