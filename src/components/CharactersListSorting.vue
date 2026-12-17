<script setup lang="ts">
type CharacterSortOrder = 'name-asc' | 'name-desc'

const searchQuery = defineModel<string | null>('searchQuery', { required: true })
const sortOrder = defineModel<CharacterSortOrder>('sortOrder', { required: true })

const sortOptions: { title: string; value: CharacterSortOrder }[] = [
  { title: 'Имя: А-Я', value: 'name-asc' },
  { title: 'Имя: Я-А', value: 'name-desc' },
]
</script>

<template>
  <div class="character-controls">
    <v-text-field
      v-model="searchQuery"
      class="character-controls__search"
      label="Поиск по имени персонажа"
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
      density="comfortable"
      clearable
      hide-details
    />
    <v-select
      v-model="sortOrder"
      class="character-controls__sort"
      :items="sortOptions"
      label="Сортировка"
      variant="outlined"
      density="comfortable"
      hide-details
    />
  </div>
</template>

<style scoped>
.character-controls {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(220px, 280px);
  gap: 12px;
  max-width: 800px;
  margin-bottom: 16px;
}

.character-controls :deep(.v-field) {
  border-radius: 12px;
  background: var(--page-surface);
  color: var(--text-color);
}

.character-controls :deep(.v-label) {
  color: var(--text-muted);
  opacity: 1;
}

.character-controls :deep(.v-field--focused .v-label) {
  color: var(--accent-color);
}

.character-controls :deep(.v-field__outline) {
  --v-field-border-opacity: 1;
  color: var(--border-color);
}

.character-controls :deep(.v-field--focused .v-field__outline),
.character-controls :deep(.v-field:hover .v-field__outline) {
  color: var(--accent-color);
}

@media (max-width: 600px) {
  .character-controls {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }
}
</style>
