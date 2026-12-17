<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import { createCharacter, deleteCharacter, getAllCharacters } from '@/api/characters'
import CharactersListSorting from '@/components/CharactersListSorting.vue'
import { useConfirmationStore } from '@/stores/confirmation'
import { useNotificationStore } from '@/stores/notification'
import { getAvatarUrl } from '@/utils/avatar'

interface CharacterPreview {
  id: string
  characterName: string
  avatarUrl: string | null
}

const characters = ref<CharacterPreview[]>([])
const searchQuery = ref<string | null>('')
const sortOrder = ref<'name-asc' | 'name-desc'>('name-asc')
const currentPage = ref(1)
const pageSize = 8
const nameCollator = new Intl.Collator('ru', { sensitivity: 'base', numeric: true })
const router = useRouter()
const notifications = useNotificationStore()
const isLoading = ref(false)
const isCreatingCharacter = ref(false)
const error = ref('')
const confirmations = useConfirmationStore()
const { width } = useDisplay()

const normalizedSearchQuery = computed(() => (searchQuery.value ?? '').trim())
const filteredCharacters = computed(() => {
  const query = normalizedSearchQuery.value.toLocaleLowerCase('ru')

  return characters.value
    .filter((character) => character.characterName.toLocaleLowerCase('ru').includes(query))
    .sort((left, right) => {
      const direction = sortOrder.value === 'name-asc' ? 1 : -1
      return direction * nameCollator.compare(left.characterName, right.characterName)
    })
})
const pageCount = computed(() => Math.ceil(filteredCharacters.value.length / pageSize))
const visibleCharacters = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredCharacters.value.slice(start, start + pageSize)
})
const firstVisibleIndex = computed(() =>
  filteredCharacters.value.length === 0 ? 0 : (currentPage.value - 1) * pageSize + 1,
)
const lastVisibleIndex = computed(() =>
  Math.min(currentPage.value * pageSize, filteredCharacters.value.length),
)

watch([searchQuery, sortOrder], () => {
  currentPage.value = 1
})

watch(pageCount, (count) => {
  if (currentPage.value > count) currentPage.value = Math.max(count, 1)
})

onMounted(async () => {
  isLoading.value = true
  error.value = ''

  try {
    characters.value = await getAllCharacters()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Не удалось загрузить персонажей'
  } finally {
    isLoading.value = false
  }
})

async function handleCreateCharacter() {
  if (isCreatingCharacter.value) return

  isCreatingCharacter.value = true
  error.value = ''

  try {
    const newCharacter = await createCharacter()
    notifications.notifySuccess('Персонаж создан')
    await router.push({
      name: 'character',
      params: { id: newCharacter.id },
    })
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Не удалось создать персонажа'
  } finally {
    isCreatingCharacter.value = false
  }
}

async function handleDeleteCharacter(id: string) {
  const character = characters.value.find((item) => item.id === id)
  if (!character) return

  const confirmed = await confirmations.confirm({
    title: 'Удалить персонажа?',
    message: `Персонаж «${character.characterName || 'Новый персонаж'}» будет удалён без возможности восстановления.`,
  })
  if (!confirmed) return

  error.value = ''

  try {
    await deleteCharacter(id)
    characters.value = characters.value.filter((character) => character.id !== id)
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Не удалось удалить персонажа'
  }
}
</script>

<template>
  <div class="mb-4 home-page__intro">
    <h1 class="text-h4 font-weight-bold mb-2 home-page__title">Мои персонажи</h1>
    <p class="text-body-1 text-medium-emphasis home-page__subtitle">
      Твои приключения начинаются здесь.
    </p>
  </div>

  <v-alert v-if="isLoading" type="info" variant="tonal" class="mb-4">
    Загружаем персонажей...
  </v-alert>

  <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
    {{ error }}
  </v-alert>

  <v-alert
    v-else-if="!isLoading && characters.length === 0"
    type="info"
    variant="tonal"
    class="mb-4"
  >
    Персонажей пока нет.
  </v-alert>

  <CharactersListSorting
    v-if="!isLoading && characters.length > 0"
    v-model:search-query="searchQuery"
    v-model:sort-order="sortOrder"
  />

  <v-alert
    v-if="!isLoading && characters.length > 0 && filteredCharacters.length === 0"
    type="info"
    variant="tonal"
    class="mb-4"
  >
    По запросу «{{ normalizedSearchQuery }}» персонажи не найдены.
  </v-alert>

  <v-row v-if="!isLoading && visibleCharacters.length > 0" class="character-grid">
    <v-col v-for="character in visibleCharacters" :key="character.id" cols="12" sm="6" md="3">
      <v-card rounded="lg" border flat class="h-100 character-card">
        <v-img
          :src="getAvatarUrl(character.avatarUrl) || '/img/placeholderImg.webp'"
          :alt="
            character.avatarUrl
              ? `Аватар персонажа «${character.characterName || 'Без имени'}»`
              : 'Заглушка аватара персонажа'
          "
          :aspect-ratio="4 / 3"
          :eager="false"
          class="character-card__image"
        />

        <v-card-item>
          <v-card-title class="font-weight-bold character-card__title">
            {{ character.characterName }}
          </v-card-title>
        </v-card-item>

        <v-divider />

        <v-card-actions class="pa-4 character-card__actions">
          <v-btn
            variant="tonal"
            color="primary"
            prepend-icon="mdi-pencil"
            class="character-card__open-button"
            :to="{ name: 'character', params: { id: character.id } }"
          >
            Открыть лист
          </v-btn>

          <v-tooltip
            :text="`Удалить персонажа «${character.characterName}»`"
            :aria-label="`Удалить персонажа «${character.characterName}»`"
            location="bottom"
            :disabled="width <= 760"
          >
            <template #activator="{ props }">
              <v-btn
                v-bind="props"
                variant="tonal"
                color="error"
                icon="mdi-delete"
                :aria-label="`Удалить персонажа ${character.characterName}`"
                class="character-card__delete-button"
                @click="handleDeleteCharacter(character.id)"
              />
            </template>
          </v-tooltip>
        </v-card-actions>
      </v-card>
    </v-col>
  </v-row>

  <div v-if="!isLoading && filteredCharacters.length > 0" class="character-results">
    <p class="character-results__count" aria-live="polite">
      {{ firstVisibleIndex }}–{{ lastVisibleIndex }} из {{ filteredCharacters.length }}
    </p>
    <v-pagination
      v-if="pageCount > 1"
      v-model="currentPage"
      class="character-results__pagination"
      :length="pageCount"
      :total-visible="5"
      aria-label="Страницы персонажей"
      density="comfortable"
      rounded
    />
  </div>

  <v-btn
    v-if="characters.length === 0 && !isLoading"
    prepend-icon="mdi-plus"
    class="home-page__create-button"
    :loading="isCreatingCharacter"
    :disabled="isCreatingCharacter"
    @click="handleCreateCharacter"
  >
    Создать персонажа
  </v-btn>
</template>

<style scoped>
.character-results {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
}

.character-results__count {
  margin: 0;
  color: var(--text-muted);
}

.character-results__pagination {
  flex: 0 1 auto;
}

@media (max-width: 600px) {
  .character-results {
    flex-direction: column;
    align-items: stretch;
  }

  .character-results__pagination {
    align-self: center;
  }
}
</style>
