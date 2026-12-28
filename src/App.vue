<script setup lang="ts">
import { ref } from 'vue'
import { useMarket } from './composables/useMarket'
import OrderBookView from './components/OrderBookView.vue'
import PriceChart from './components/PriceChart.vue'
import TradeTape from './components/TradeTape.vue'
import ControlPanel from './components/ControlPanel.vue'

const { market, running, start, stop } = useMarket()
defineProps<{ theme: 'dark' | 'light' }>()

const side = ref<'buy' | 'sell'>('buy')
const kind = ref<'limit' | 'market'>('limit')
const price = ref(100)
const qty = ref(10)

function submit() {
  if (kind.value === 'limit') {
    market.book.addLimitOrder(side.value, price.value, qty.value)
  } else {
    market.book.addMarketOrder(side.value, qty.value)
  }
}
</script>

<template>
  <main class="simulator">
    <section class="screen-heading">
      <div>
        <p class="eyebrow">Live market sandbox</p>
        <h1>Simulator</h1>
        <p class="subtitle">Run the market, inject shocks, and inspect liquidity in real time.</p>
      </div>
      <div class="run-state" :class="{ running }" role="status">
        <span class="status-dot" aria-hidden="true"></span>
        {{ running ? 'Market running' : 'Market paused' }}
      </div>
    </section>

    <section class="panel controls-panel" aria-labelledby="market-controls">
      <div class="panel-heading">
        <div>
          <p class="eyebrow">Session</p>
          <h2 id="market-controls">Market controls</h2>
        </div>
        <button
          type="button"
          class="primary-button"
          :class="{ stop: running }"
          :aria-pressed="running"
          @click="running ? stop() : start()"
        >
          {{ running ? 'Pause market' : 'Start market' }}
        </button>
      </div>

      <div class="control-grid">
        <label class="toggle">
          <input type="checkbox" v-model="market.makerOn" />
          <span>
            <strong>Market maker</strong>
            <small>Keep quotes around the last price</small>
          </span>
        </label>
        <label class="toggle">
          <input type="checkbox" v-model="market.followersOn" />
          <span>
            <strong>Trend followers</strong>
            <small>Trade in the direction of momentum</small>
          </span>
        </label>
      </div>

      <dl class="metrics">
        <div>
          <dt>Last price</dt>
          <dd>{{ market.lastPrice }}</dd>
        </div>
        <div>
          <dt>Spread</dt>
          <dd>{{ market.book.spread ?? '-' }}</dd>
        </div>
        <div>
          <dt>Stops waiting</dt>
          <dd>{{ market.stops.length }}</dd>
        </div>
        <div>
          <dt>Stops fired</dt>
          <dd>{{ market.stopsFired }}</dd>
        </div>
        <div>
          <dt>Tick</dt>
          <dd>{{ market.tickCount }}</dd>
        </div>
      </dl>
    </section>

    <section class="panel shocks-panel" aria-labelledby="shock-controls">
      <ControlPanel
        @big-order="(side, qty) => market.bigOrder(side, qty)"
        @news="(direction) => market.newsShock(direction)"
      />
    </section>

    <section class="panel chart-panel" aria-labelledby="price-chart">
      <div class="panel-heading">
        <div>
          <p class="eyebrow">Execution</p>
          <h2 id="price-chart">Price history</h2>
        </div>
        <span class="chart-caption">1-second ticks</span>
      </div>
      <PriceChart :points="market.history" :theme="theme" />
    </section>

    <div class="market-grid">
      <section class="panel" aria-labelledby="order-book">
        <div class="panel-heading compact">
          <div>
            <p class="eyebrow">Liquidity</p>
            <h2 id="order-book">Order book</h2>
          </div>
        </div>
        <OrderBookView
          :bids="market.book.bids"
          :asks="market.book.asks"
          :spread="market.book.spread"
        />
      </section>

      <section class="panel" aria-labelledby="trade-tape">
        <div class="panel-heading compact">
          <div>
            <p class="eyebrow">Flow</p>
            <h2 id="trade-tape">Trade tape</h2>
          </div>
        </div>
        <TradeTape :trades="market.book.trades" />
      </section>
    </div>

    <section class="panel order-panel" aria-labelledby="place-order">
      <div class="panel-heading compact">
        <div>
          <p class="eyebrow">Manual order</p>
          <h2 id="place-order">Place an order</h2>
        </div>
      </div>
      <form class="order-form" @submit.prevent="submit">
        <label>
          <span>Side</span>
          <select v-model="side">
            <option value="buy">Buy / Long</option>
            <option value="sell">Sell / Short</option>
          </select>
        </label>
        <label>
          <span>Order type</span>
          <select v-model="kind">
            <option value="limit">Limit</option>
            <option value="market">Market</option>
          </select>
        </label>
        <label>
          <span>Price</span>
          <input v-model.number="price" type="number" :disabled="kind === 'market'" />
        </label>
        <label>
          <span>Quantity</span>
          <input v-model.number="qty" type="number" min="1" />
        </label>
        <button type="submit" class="primary-button">Place order</button>
      </form>
    </section>
  </main>
</template>

<style scoped>
.simulator {
  display: grid;
  gap: var(--space-5);
  padding: var(--space-5);
}

.screen-heading,
.panel-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.screen-heading {
  align-items: center;
  padding: var(--space-2) 0;
}

h1,
h2,
p {
  margin-top: 0;
}

h1 {
  margin-bottom: var(--space-2);
  font-size: clamp(1.75rem, 4vw, 2.5rem);
  letter-spacing: -0.04em;
}

h2 {
  margin-bottom: 0;
  font-size: 1.05rem;
}

.eyebrow {
  margin-bottom: var(--space-1);
  color: var(--color-text-faint);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.subtitle {
  margin-bottom: 0;
  color: var(--color-text-soft);
}

.run-state {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: 999px;
  color: var(--color-text-soft);
  font-size: 0.82rem;
  font-weight: 700;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-text-faint);
}

.run-state.running {
  border-color: rgba(45, 212, 168, 0.32);
  background: var(--color-up-soft);
  color: var(--color-up);
}

.run-state.running .status-dot {
  background: var(--color-up);
  box-shadow: 0 0 0 4px rgba(45, 212, 168, 0.12);
}

.panel {
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-panel-gradient);
  box-shadow: var(--shadow-panel);
}

.panel-heading.compact {
  margin-bottom: var(--space-4);
}

.control-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
  margin-top: var(--space-5);
}

.toggle {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-alt);
  cursor: pointer;
}

.toggle input {
  width: 18px;
  height: 18px;
  margin: 2px 0 0;
  accent-color: var(--color-accent);
}

.toggle strong,
.toggle small {
  display: block;
}

.toggle small {
  margin-top: var(--space-1);
  color: var(--color-text-faint);
}

.metrics {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 1px;
  margin: var(--space-5) 0 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-border);
}

.metrics div {
  padding: var(--space-3);
  background: var(--color-bg-alt);
}

.metrics dt {
  margin-bottom: var(--space-1);
  color: var(--color-text-faint);
  font-size: 0.72rem;
  text-transform: uppercase;
}

.metrics dd {
  margin: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 1.05rem;
  font-weight: 700;
}

.primary-button {
  min-height: 40px;
  padding: var(--space-2) var(--space-4);
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
  color: var(--color-accent);
  font-weight: 700;
}

.primary-button.stop {
  border-color: rgba(255, 92, 105, 0.4);
  background: var(--color-down-soft);
  color: var(--color-down);
}

.chart-caption {
  color: var(--color-text-faint);
  font-size: 0.78rem;
}

.market-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(280px, 0.6fr);
  gap: var(--space-5);
}

.order-form {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr)) auto;
  align-items: end;
  gap: var(--space-3);
}

.order-form label {
  display: grid;
  gap: var(--space-2);
  color: var(--color-text-soft);
  font-size: 0.78rem;
  font-weight: 700;
}

.order-form input,
.order-form select {
  width: 100%;
  min-height: 40px;
  padding: var(--space-2) var(--space-3);
}

@media (max-width: 900px) {
  .metrics {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .market-grid {
    grid-template-columns: 1fr;
  }

  .order-form {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .order-form .primary-button {
    width: 100%;
  }
}

@media (max-width: 640px) {
  .simulator {
    gap: var(--space-4);
    padding: var(--space-4);
  }

  .screen-heading,
  .panel-heading {
    align-items: stretch;
    flex-direction: column;
  }

  .panel {
    padding: var(--space-4);
  }

  .control-grid,
  .metrics,
  .order-form {
    grid-template-columns: 1fr;
  }

  .run-state {
    align-self: flex-start;
  }
}
</style>