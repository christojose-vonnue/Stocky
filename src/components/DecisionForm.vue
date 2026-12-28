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
  <form class="decision-form" @submit.prevent="lockIn">
    <div class="heading">
      <p class="eyebrow">Your call</p>
      <h2>Next 60 minutes</h2>
      <p>Choose the likely direction, then explain what you see.</p>
    </div>

    <fieldset>
      <legend>Direction</legend>
      <div class="direction-grid">
        <label
          v-for="d in directions"
          :key="d"
          class="direction-choice"
          :class="[d, { selected: direction === d }]"
        >
          <input v-model="direction" type="radio" :value="d" />
          <span class="symbol" aria-hidden="true">
            {{ d === 'up' ? '↑' : d === 'down' ? '↓' : '→' }}
          </span>
          <span>
            <strong>{{ d === 'up' ? 'Up / Long' : d === 'down' ? 'Down / Short' : 'Sideways' }}</strong>
            <small>{{ d === 'up' ? 'Higher' : d === 'down' ? 'Lower' : 'Range-bound' }}</small>
          </span>
        </label>
      </div>
    </fieldset>

    <div class="field-grid">
      <label>
        <span>Confidence</span>
        <select v-model="confidence">
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </label>
      <label>
        <span>Pattern</span>
        <select v-model="pattern">
          <option value="" disabled>Choose one</option>
          <option value="breakout">Opening-range breakout</option>
          <option value="vwap">VWAP reclaim or rejection</option>
          <option value="pullback">Trend pullback</option>
          <option value="range">Range bounce</option>
          <option value="reversal">Reversal</option>
        </select>
      </label>
    </div>

    <label class="reason-field">
      <span>Reason</span>
      <textarea
        v-model="reason"
        rows="4"
        placeholder="What level, candle, or pattern supports your call?"
      ></textarea>
    </label>

    <button type="submit" class="lock-button" :disabled="!ready">
      Lock in decision
    </button>
    <p v-if="!ready" class="hint">Complete all fields to lock in your call.</p>
  </form>
</template>

<style scoped>
.decision-form {
  display: grid;
  gap: var(--space-5);
}

.heading h2,
.heading p,
.hint {
  margin-top: 0;
}

.heading h2 {
  margin-bottom: var(--space-2);
  font-size: 1.25rem;
}

.heading p {
  margin-bottom: 0;
  color: var(--color-text-soft);
  line-height: 1.55;
}

.eyebrow {
  margin-bottom: var(--space-1);
  color: var(--color-text-faint);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

fieldset {
  margin: 0;
  padding: 0;
  border: 0;
}

legend,
.field-grid label > span,
.reason-field > span {
  margin-bottom: var(--space-2);
  color: var(--color-text-soft);
  font-size: 0.78rem;
  font-weight: 700;
}

.direction-grid {
  display: grid;
  gap: var(--space-2);
}

.direction-choice {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-alt);
  cursor: pointer;
}

.direction-choice:hover {
  border-color: var(--color-border-strong);
}

.direction-choice input {
  width: 16px;
  height: 16px;
  accent-color: var(--color-accent);
}

.direction-choice .symbol {
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border-radius: var(--radius-sm);
  background: var(--color-panel-hover);
  font-size: 1.25rem;
  font-weight: 700;
}

.direction-choice strong,
.direction-choice small {
  display: block;
}

.direction-choice small {
  margin-top: var(--space-1);
  color: var(--color-text-faint);
}

.direction-choice.up {
  color: var(--color-up);
}

.direction-choice.down {
  color: var(--color-down);
}

.direction-choice.sideways {
  color: var(--color-text-soft);
}

.direction-choice.up.selected {
  border-color: rgba(45, 212, 168, 0.45);
  background: var(--color-up-soft);
}

.direction-choice.down.selected {
  border-color: rgba(255, 92, 105, 0.45);
  background: var(--color-down-soft);
}

.direction-choice.sideways.selected {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}

.field-grid label,
.reason-field {
  display: grid;
}

.field-grid select,
.reason-field textarea {
  width: 100%;
  padding: var(--space-2) var(--space-3);
}

.field-grid select {
  min-height: 40px;
}

.reason-field textarea {
  resize: vertical;
  line-height: 1.5;
}

.lock-button {
  min-height: 44px;
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
  color: var(--color-accent);
  font-weight: 700;
}

.hint {
  margin-bottom: 0;
  color: var(--color-text-faint);
  font-size: 0.78rem;
  text-align: center;
}

@media (max-width: 480px) {
  .field-grid {
    grid-template-columns: 1fr;
  }
}
</style>