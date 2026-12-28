<script setup lang="ts">
import { ref } from 'vue'
import Simulator from './App.vue'
import TrainerView from './components/TrainerView.vue'

const tab = ref<'sim' | 'trainer'>('sim')
const theme = ref<'dark' | 'light'>('dark')
</script>

<template>
  <div class="app-shell" :data-theme="theme">
    <header class="topbar">
      <div class="brand" aria-label="Stocky">
        <span class="brand-mark">S</span>
        <span>Stocky</span>
      </div>
      <div class="header-actions">
        <nav class="tabs" aria-label="Workspace">
          <button
            type="button"
            class="tab"
            :class="{ active: tab === 'sim' }"
            :aria-pressed="tab === 'sim'"
            @click="tab = 'sim'"
          >
            Simulator
          </button>
          <button
            type="button"
            class="tab"
            :class="{ active: tab === 'trainer' }"
            :aria-pressed="tab === 'trainer'"
            @click="tab = 'trainer'"
          >
            Trainer
          </button>
        </nav>
        <button
          type="button"
          class="theme-toggle"
          :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
          :aria-pressed="theme === 'light'"
          @click="theme = theme === 'dark' ? 'light' : 'dark'"
        >
          <span aria-hidden="true">{{ theme === 'dark' ? '☀' : '☾' }}</span>
        </button>
      </div>
    </header>

    <div class="workspace">
      <Simulator v-if="tab === 'sim'" :theme="theme" />
      <TrainerView v-else :theme="theme" />
    </div>
  </div>
</template>

<style src="./styles.css"></style>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: var(--color-app-bg);
  color: var(--color-text);
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  min-height: 64px;
  padding: var(--space-3) var(--space-5);
  border-bottom: 1px solid var(--color-border);
  background: var(--color-topbar);
  backdrop-filter: blur(16px);
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.brand-mark {
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  border: 1px solid var(--color-accent);
  border-radius: var(--radius-sm);
  background: var(--color-accent-soft);
  color: var(--color-accent);
  font-size: 0.85rem;
}

.tabs {
  display: flex;
  gap: var(--space-1);
  padding: var(--space-1);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-alt);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.theme-toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 40px;
  padding: var(--space-2) var(--space-3);
  border-color: var(--color-border-strong);
  background: var(--color-panel);
  color: var(--color-text-soft);
  font-weight: 700;
}

.tab {
  min-height: 36px;
  padding: var(--space-2) var(--space-4);
  border: 0;
  background: transparent;
  color: var(--color-text-soft);
  font-weight: 600;
}

.tab:hover {
  background: var(--color-panel-hover);
  color: var(--color-text);
}

.tab.active {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.workspace {
  width: min(1560px, 100%);
  margin-inline: auto;
}

@media (max-width: 640px) {
  .topbar {
    align-items: stretch;
    flex-direction: column;
    padding: var(--space-3) var(--space-4);
  }

  .header-actions {
    width: 100%;
  }

  .tabs {
    width: 100%;
  }

  .tab {
    flex: 1;
  }

  .theme-toggle {
    justify-content: center;
  }
}
</style>