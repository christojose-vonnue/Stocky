import { onMounted, ref, shallowRef } from 'vue'
import type { Round } from '../trainer/deck'
import type { Decision } from '../trainer/types'

export type TrainerState = 'loading' | 'deciding' | 'revealed' | 'error'

export function useTrainer(loadRound: () => Promise<Round>) {
  const state = ref<TrainerState>('loading')
  const round = shallowRef<Round | null>(null)
  const decision = ref<Decision | null>(null)

  async function newRound() {
    state.value = 'loading'
    round.value = null
    decision.value = null
    try {
      round.value = await loadRound()
      state.value = 'deciding'
    } catch (error) {
      console.error(error)
      state.value = 'error'
    }
  }

  function submit(call: Decision) {
    if (state.value !== 'deciding') return
    decision.value = call
    state.value = 'revealed'
  }

  onMounted(newRound)

  return { state, round, decision, newRound, submit }
}