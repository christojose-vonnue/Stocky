import { ref, watch } from 'vue'
import type { Attempt } from '../trainer/types'

const KEY = 'stocky-attempts'

function load(): Attempt[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(data) ? data.filter((a) => typeof a?.correct === 'boolean') : []
  } catch {
    return []
  }
}

export function useAttempts() {
  const attempts = ref<Attempt[]>(load())
  watch(attempts, (value) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(value))
    } catch (error) {
      console.error(error)
    }
  }, { deep: true })
  return { attempts }
}