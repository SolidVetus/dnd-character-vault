import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface ConfirmationRequest {
  title: string
  message: string
  confirmText?: string
}

export const useConfirmationStore = defineStore('confirmation', () => {
  const request = ref<ConfirmationRequest | null>(null)
  let resolvePending: ((confirmed: boolean) => void) | null = null

  function confirm(options: ConfirmationRequest): Promise<boolean> {
    if (resolvePending) return Promise.resolve(false)

    return new Promise((resolve) => {
      resolvePending = resolve
      request.value = options
    })
  }

  function respond(confirmed: boolean) {
    const resolve = resolvePending
    resolvePending = null
    request.value = null
    resolve?.(confirmed)
  }

  return { request, confirm, respond }
})
