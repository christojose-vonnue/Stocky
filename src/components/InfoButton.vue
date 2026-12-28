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
  <button
    type="button"
    class="guide-button"
    title="Pattern guide"
    :aria-expanded="open"
    aria-controls="pattern-guide"
    @click="open = !open"
  >
    <span aria-hidden="true">ⓘ</span>
    Patterns
  </button>

  <Teleport to="body">
    <div v-if="open" class="drawer-backdrop" @click.self="open = false">
      <aside id="pattern-guide" class="drawer" aria-label="Pattern guide">
        <header>
          <div>
            <p class="eyebrow">Reference</p>
            <h2>Pattern guide</h2>
          </div>
          <button type="button" class="close-button" aria-label="Close pattern guide" @click="open = false">
            ×
          </button>
        </header>

        <div class="drawer-content">
          <section v-for="s in sections" :key="s.title">
            <h3>{{ s.title }}</h3>
            <article v-for="g in s.guides" :key="g.name" class="guide-row">
              <PatternSketch :guide="g" />
              <div>
                <strong>{{ g.name }}</strong>
                <p>{{ g.note }}</p>
              </div>
            </article>
          </section>
        </div>
      </aside>
    </div>
  </Teleport>
</template>

<style scoped>
.guide-button {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 40px;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  background: var(--color-panel);
  color: var(--color-text-soft);
  font-weight: 700;
}

.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  justify-content: flex-end;
  background: rgba(0, 0, 0, 0.68);
  backdrop-filter: blur(5px);
}

.drawer {
  width: min(440px, calc(100vw - 24px));
  height: 100%;
  overflow: hidden;
  border-left: 1px solid var(--color-border-strong);
  background: var(--color-bg-alt);
  box-shadow: -20px 0 50px rgba(0, 0, 0, 0.42);
}

.drawer header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-5);
  border-bottom: 1px solid var(--color-border);
}

.eyebrow,
.drawer h2,
.drawer h3,
.guide-row p {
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

.drawer h2 {
  margin-bottom: 0;
  font-size: 1.25rem;
}

.close-button {
  width: 40px;
  height: 40px;
  padding: 0;
  color: var(--color-text-soft);
  font-size: 1.5rem;
}

.drawer-content {
  height: calc(100% - 91px);
  padding: var(--space-5);
  overflow-y: auto;
}

.drawer h3 {
  margin-bottom: var(--space-3);
  color: var(--color-text-faint);
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.guide-row {
  display: grid;
  grid-template-columns: 96px 1fr;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4) 0;
  border-bottom: 1px solid var(--color-border);
}

.guide-row strong {
  color: var(--color-text);
}

.guide-row p {
  margin-bottom: 0;
  color: var(--color-text-soft);
  font-size: 0.82rem;
  line-height: 1.5;
}

@media (max-width: 480px) {
  .drawer {
    width: 100%;
  }

  .guide-row {
    grid-template-columns: 82px 1fr;
  }
}
</style>