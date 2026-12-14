<script setup lang="ts">
interface Props {
  modelValue: boolean
  title: string
  message: string
  confirmText?: string
}

withDefaults(defineProps<Props>(), {
  confirmText: 'Удалить',
})

const emit = defineEmits<{
  'update:modelValue': [open: boolean]
  confirm: []
}>()
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    width="440"
    max-width="calc(100vw - 24px)"
    scrollable
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card class="confirm-dialog-card">
      <v-card-title class="confirm-dialog__title">{{ title }}</v-card-title>
      <v-card-text class="confirm-dialog__message">{{ message }}</v-card-text>
      <v-divider />
      <v-card-actions class="confirm-dialog__actions">
        <v-btn
          class="confirm-dialog__cancel-button"
          variant="tonal"
          @click="emit('update:modelValue', false)"
        >
          Отмена
        </v-btn>
        <v-btn class="destructive-action-button" color="error" @click="emit('confirm')">
          {{ confirmText }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.confirm-dialog-card {
  overflow: hidden;
  border: 1px solid var(--border-color) !important;
  border-radius: 12px !important;
  background: var(--page-surface);
  color: var(--text-color);
}

.confirm-dialog__title {
  padding: 20px 24px 12px;
  color: var(--heading-color);
  font-weight: 700;
  overflow-wrap: anywhere;
}

.confirm-dialog__message {
  padding: 8px 24px 20px;
  color: var(--text-muted);
  line-height: 1.55;
}

.confirm-dialog-card :deep(.v-divider) {
  border-color: var(--border-color);
}

.confirm-dialog__actions {
  justify-content: flex-end;
  gap: 12px;
  padding: 16px;
}

.confirm-dialog__cancel-button {
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid var(--button-border);
  border-radius: 8px;
  background: var(--button-background) !important;
  color: var(--button-text) !important;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.confirm-dialog__cancel-button:hover:not(:disabled) {
  border-color: var(--button-hover-border);
  background: var(--button-hover-background) !important;
}

.confirm-dialog__cancel-button:focus-visible {
  outline: 2px solid var(--accent-color);
  outline-offset: 3px;
}

@media (max-width: 700px) {
  .confirm-dialog-card {
    max-height: 90dvh;
  }

  .confirm-dialog__title {
    padding: 16px 16px 8px;
    font-size: 1.05rem;
  }

  .confirm-dialog__message {
    padding: 8px 16px 16px;
  }

  .confirm-dialog__actions {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
    padding: 12px 16px;
  }

  .confirm-dialog__actions :deep(.v-btn) {
    width: 100%;
    margin-inline: 0;
  }
}
</style>
