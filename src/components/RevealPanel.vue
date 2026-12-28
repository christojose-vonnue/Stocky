<script setup lang="ts">
import type { Attempt } from '../trainer/types'

defineProps<{ attempt: Attempt; total: number }>()
</script>

<template>
  <div class="reveal">
    <div class="result" :class="attempt.correct ? 'correct' : 'wrong'">
      <span class="result-icon" aria-hidden="true">{{ attempt.correct ? '✓' : '×' }}</span>
      <div>
        <p class="eyebrow">Round revealed</p>
        <h2>{{ attempt.correct ? 'Correct call' : 'Wrong call' }}</h2>
      </div>
    </div>

    <dl class="comparison">
      <div>
        <dt>Your call</dt>
        <dd>{{ attempt.direction }}</dd>
      </div>
      <div>
        <dt>Actual outcome</dt>
        <dd :class="attempt.outcome">{{ attempt.outcome }}</dd>
      </div>
      <div>
        <dt>Move</dt>
        <dd>{{ attempt.movePct.toFixed(2) }}%</dd>
      </div>
    </dl>

    <div class="detail">
      <p class="label">Reveal</p>
      <p class="symbol-date">{{ attempt.symbol }} <span>·</span> {{ attempt.date }}</p>
    </div>

    <div class="detail reason">
      <p class="label">Your reason</p>
      <blockquote>“{{ attempt.reason }}”</blockquote>
    </div>

    <p class="saved">Saved attempts <strong>{{ total }}</strong></p>
  </div>
</template>

<style scoped>
.reveal {
  display: grid;
  gap: var(--space-5);
}

.result {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.result.correct {
  border-color: rgba(45, 212, 168, 0.4);
  background: var(--color-up-soft);
  color: var(--color-up);
}

.result.wrong {
  border-color: rgba(255, 92, 105, 0.4);
  background: var(--color-down-soft);
  color: var(--color-down);
}

.result-icon {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border: 1px solid currentColor;
  border-radius: 50%;
  font-size: 1.35rem;
  font-weight: 700;
}

.eyebrow,
h2,
.detail p,
.saved {
  margin-top: 0;
}

.eyebrow {
  margin-bottom: var(--space-1);
  color: currentColor;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h2 {
  margin-bottom: 0;
  color: var(--color-text);
  font-size: 1.25rem;
}

.comparison {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1px;
  margin: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-border);
}

.comparison div {
  padding: var(--space-3);
  background: var(--color-bg-alt);
}

.comparison dt,
.label {
  margin-bottom: var(--space-1);
  color: var(--color-text-faint);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.comparison dd {
  margin: 0;
  color: var(--color-text);
  font-size: 0.95rem;
  font-weight: 700;
  text-transform: capitalize;
}

.comparison dd.up {
  color: var(--color-up);
}

.comparison dd.down {
  color: var(--color-down);
}

.detail {
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.symbol-date {
  margin-bottom: 0;
  color: var(--color-text);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-weight: 700;
}

.symbol-date span {
  color: var(--color-text-faint);
}

.reason blockquote {
  margin: 0;
  color: var(--color-text-soft);
  line-height: 1.55;
}

.saved {
  margin-bottom: 0;
  color: var(--color-text-faint);
  font-size: 0.78rem;
  text-align: center;
}

.saved strong {
  color: var(--color-text);
}

@media (max-width: 480px) {
  .comparison {
    grid-template-columns: 1fr;
  }
}
</style>