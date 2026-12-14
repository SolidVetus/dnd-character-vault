import { computed, ref, watch, type Ref } from 'vue'
import { useConfirmationStore } from '@/stores/confirmation'

type DialogState = Record<string, unknown>

export function useUnsavedChangesDialog<T extends DialogState>(
  modelValue: Readonly<Ref<boolean>>,
  emitUpdate: (open: boolean) => void,
  getState: () => T,
  busy: Readonly<Ref<boolean>>,
  restoreState: (state: T) => void,
) {
  const confirmations = useConfirmationStore()
  const savedSnapshot = ref<string | null>(null)
  let confirmingClose = false
  const snapshot = (state: T = getState()) => JSON.stringify(state)

  watch(
    modelValue,
    (open) => {
      if (open) savedSnapshot.value = snapshot()
    },
    { immediate: true, flush: 'post' },
  )

  const hasUnsavedChanges = computed(() => {
    return modelValue.value && savedSnapshot.value !== null && snapshot() !== savedSnapshot.value
  })

  function markSaved() {
    savedSnapshot.value = snapshot()
  }

  function markSavedFields(fields: readonly (keyof T)[]) {
    const updatedState = JSON.parse(savedSnapshot.value ?? snapshot()) as T
    const currentState = getState()

    for (const field of fields) {
      Object.assign(updatedState, { [field]: currentState[field] })
    }

    savedSnapshot.value = snapshot(updatedState)
  }

  async function closeDialog() {
    if (confirmingClose || (busy.value && hasUnsavedChanges.value)) return

    if (hasUnsavedChanges.value) {
      confirmingClose = true

      try {
        const confirmed = await confirmations.confirm({
          title: 'Закрыть без сохранения?',
          message: 'Есть несохранённые изменения. Если закрыть окно, они будут потеряны.',
          confirmText: 'Закрыть без сохранения',
        })
        if (!confirmed) return
        if (savedSnapshot.value !== null) {
          restoreState(JSON.parse(savedSnapshot.value) as T)
        }
      } finally {
        confirmingClose = false
      }
    }

    emitUpdate(false)
  }

  const dialogOpen = computed({
    get: () => modelValue.value,
    set: (open) => {
      if (open) emitUpdate(true)
      else void closeDialog()
    },
  })

  return { dialogOpen, closeDialog, markSaved, markSavedFields }
}
