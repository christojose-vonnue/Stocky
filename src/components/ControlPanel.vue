<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  (e: 'bigOrder', side: 'buy' | 'sell', qty: number): void
  (e: 'news', direction: 'up' | 'down'): void
}>()

const size = ref(500)
</script>

<template>
  <div class="shock-controls">
    <div class="heading">
      <div>
        <p class="eyebrow">Stress test</p>
        <h2>Market shocks</h2>
      </div>
      <label class="size-field">
        <span>Order size</span>
        <input v-model.number="size" type="number" min="1" />
      </label>
    </div>

    <div class="action-grid">
      <div class="action-group">
        <p>Large market order</p>
        <div class="button-row">
          <button
            type="button"
            class="action-button buy"
            @click="emit('bigOrder', 'buy', size)"
          >
            <span aria-hidden="true">↑</span>
            Buy / Long
          </button>
          <button
            type="button"
            class="action-button sell"
            @click="emit('bigOrder', 'sell', size)"
          >
            <span aria-hidden="true">↓</span>
            Sell / Short
          </button>
        </div>
      </div>

      <div class="action-group">
        <p>News impulse</p>
        <div class="button-row">
          <button type="button" class="action-button good" @click="emit('news', 'up')">
            <span aria-hidden="true">＋</span>
            Good news
          </button>
          <button type="button" class="action-button bad" @click="emit('news', 'down')">
            <span aria-hidden="true">−</span>
            Bad news
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shock-controls {
  display: grid;
  gap: var(--space-5);
}

.heading,
.button-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-3);
}

.eyebrow,
h2,
.action-group p {
  margin-top: 0;
}

.eyebrow {
  margin-bottom: var(--space-1);
  color: var(--color-text-faint);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h2 {
  margin-bottom: 0;
  font-size: 1.05rem;
}

.size-field {
  display: grid;
  gap: var(--space-1);
  color: var(--color-text-soft);
  font-size: 0.78rem;
  font-weight: 700;
}

.size-field input {
  width: 96px;
  min-height: 40px;
  padding: var(--space-2) var(--space-3);
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.action-group {
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-alt);
}

.action-group p {
  margin-bottom: var(--space-3);
  color: var(--color-text-soft);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.button-row {
  align-items: stretch;
}

.action-button {
  display: inline-flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: 44px;
  padding: var(--space-2) var(--space-3);
  font-weight: 700;
}

.action-button span {
  font-size: 1.1rem;
}

.action-button.buy,
.action-button.good {
  border-color: rgba(45, 212, 168, 0.38);
  background: var(--color-up-soft);
  color: var(--color-up);
}

.action-button.sell,
.action-button.bad {
  border-color: rgba(255, 92, 105, 0.38);
  background: var(--color-down-soft);
  color: var(--color-down);
}

.action-button:hover {
  filter: brightness(1.12);
}

@media (max-width: 760px) {
  .action-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .heading,
  .button-row {
    align-items: stretch;
    flex-direction: column;
  }

  .size-field,
  .size-field input {
    width: 100%;
  }
}
</style>