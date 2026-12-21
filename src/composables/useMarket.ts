import { reactive, ref, onUnmounted } from 'vue'
import { Market } from '../engine/market'

export function useMarket() {
  const market = reactive(new Market())
  const running = ref(false)
  let timer: number | undefined

  function start() {
    if (running.value) return
    running.value = true
    timer = window.setInterval(() => market.tick(), 500)
  }

  function stop() {
    running.value = false
    window.clearInterval(timer)
  }

   onUnmounted(stop) // never leave a timer running after the component is gone

  return { market, running, start, stop }
}