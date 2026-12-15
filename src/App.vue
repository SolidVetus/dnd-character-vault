<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useDisplay } from 'vuetify'
import { createCharacter } from '@/api/characters'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { useConfirmationStore } from '@/stores/confirmation'
import { useCharacterStore } from '@/stores/useCharacterStore'
import { useNotificationStore } from '@/stores/notification'

const route = useRoute()
const router = useRouter()
const { character } = storeToRefs(useCharacterStore())
const confirmations = useConfirmationStore()
const notifications = useNotificationStore()
const { width } = useDisplay()

watch(
  () => ({
    routeName: route.name,
    routeId: route.params.id,
    loadedCharacterId: character.value?.id,
    characterName: character.value?.identity.characterName,
  }),
  ({ routeName, routeId, loadedCharacterId, characterName }) => {
    if (routeName === 'character') {
      const characterId = typeof routeId === 'string' ? routeId : ''
      const name = typeof characterName === 'string' ? characterName.trim() : ''
      const title =
        characterId && loadedCharacterId === characterId
          ? name || 'Новый персонаж'
          : 'Персонаж не найден'

      document.title = `${title}`
      return
    }

    document.title = routeName === 'not-found' ? 'Страница не найдена' : 'Character Vault'
  },
  { immediate: true },
)

const isDarkTheme = ref(localStorage.getItem('theme') === 'dark')
const isCreatingCharacter = ref(false)

const isCharacterPage = computed(() => route.name === 'character')

const themeIcon = computed(() => (isDarkTheme.value ? 'mdi-weather-sunny' : 'mdi-weather-night'))

const themeLabel = computed(() =>
  isDarkTheme.value ? 'Включить светлую тему' : 'Включить тёмную тему',
)

function toggleTheme() {
  isDarkTheme.value = !isDarkTheme.value

  localStorage.setItem('theme', isDarkTheme.value ? 'dark' : 'light')
}

async function handleCreateCharacter() {
  if (isCreatingCharacter.value) return

  isCreatingCharacter.value = true

  try {
    const newCharacter = await createCharacter()
    notifications.notifySuccess('Персонаж создан')

    await router.push({
      name: 'character',
      params: { id: newCharacter.id },
    })
  } catch (err) {
    notifications.notifyError(err instanceof Error ? err.message : 'Не удалось создать персонажа')
  } finally {
    isCreatingCharacter.value = false
  }
}
</script>

<template>
  <v-app :theme="isDarkTheme ? 'dark' : 'light'" :class="{ 'theme-dark': isDarkTheme }">
    <v-app-bar flat class="app-header">
      <v-container class="d-flex align-center app-header__content">
        <v-tooltip text="На главную" location="bottom" :disabled="width <= 760">
          <template #activator="{ props }">
            <RouterLink
              v-bind="props"
              :to="{ name: 'home' }"
              class="app-header__home-link"
              aria-label="На главную"
            >
              <v-icon icon="mdi-dice-d20" size="32" class="app-header__icon mr-3" />

              <v-toolbar-title class="font-weight-bold app-header__title">
                Character Vault
              </v-toolbar-title>
            </RouterLink>
          </template>
        </v-tooltip>

        <v-spacer />

        <v-btn
          v-if="isCharacterPage"
          prepend-icon="mdi-view-list"
          class="app-header__create-button app-header__desktop-action mr-2"
          :to="{ name: 'home' }"
        >
          Список персонажей
        </v-btn>

        <v-btn
          v-if="isCharacterPage"
          icon="mdi-view-list"
          class="app-header__create-button app-header__mobile-action app-header__mobile-list-action"
          :to="{ name: 'home' }"
          aria-label="Список персонажей"
        />

        <v-btn
          prepend-icon="mdi-plus"
          class="app-header__create-button app-header__desktop-action"
          :loading="isCreatingCharacter"
          :disabled="isCreatingCharacter"
          @click="handleCreateCharacter"
        >
          Создать персонажа
        </v-btn>

        <v-btn
          icon="mdi-plus"
          class="app-header__create-button app-header__mobile-action"
          :aria-label="isCreatingCharacter ? 'Создаём персонажа' : 'Создать персонажа'"
          :loading="isCreatingCharacter"
          :disabled="isCreatingCharacter"
          @click="handleCreateCharacter"
        />

        <v-tooltip :text="themeLabel" location="bottom" :disabled="width <= 760">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon
              variant="text"
              class="theme-toggle ml-2"
              :aria-label="themeLabel"
              @click="toggleTheme"
            >
              <v-icon :icon="themeIcon" />
            </v-btn>
          </template>
        </v-tooltip>
      </v-container>
    </v-app-bar>

    <v-main>
      <v-container class="home-page">
        <RouterView />
      </v-container>
    </v-main>

    <v-snackbar-queue
      v-model="notifications.queue"
      location="top center"
      :total-visible="3"
      :timeout="5000"
      closable
      close-text="Закрыть"
    />

    <ConfirmDialog
      :model-value="confirmations.request !== null"
      :title="confirmations.request?.title ?? ''"
      :message="confirmations.request?.message ?? ''"
      :confirm-text="confirmations.request?.confirmText ?? 'Удалить'"
      @update:model-value="(open) => !open && confirmations.respond(false)"
      @confirm="confirmations.respond(true)"
    />
  </v-app>
</template>

<style>
:root {
  color-scheme: light;
  --page-background: #f7f0e5;
  --page-surface: #fffaf3;
  --border-color: #d8cbbb;
  --heading-color: #3e2723;
  --text-color: #3e2723;
  --text-muted: #78675d;
  --accent-color: #bf360c;

  --button-border: #6f2b22;
  --button-background: #bf360c;
  --button-text: #fffdf8;
  --button-hover-border: #e64a19;
  --button-hover-background: #e64a19;

  --card-hover-border: #bf360c;
  --image-background: #f1e7d8;

  --delete-border: #d8b9ad;
  --delete-background: #fff4ef;
  --delete-text: #9f2d20;
  --delete-hover-border: #9f2d20;
  --delete-hover-background: #fbe2d8;
  --destructive-button-background: #b42318;
  --destructive-button-border: #8f1b13;
  --destructive-button-hover: #8f1b13;
  --destructive-button-text: #ffffff;

  --theme-toggle-color: #3e2723;
  --dice-icon-color: #bf360c;
}

:root:has(.v-application.theme-dark) {
  color-scheme: dark;
  --page-background: #1f1c25;
  --page-surface: #342f3e;
  --border-color: #6d5f7d;
  --heading-color: #cea87b;
  --text-color: #eae3d8;
  --text-muted: #eae3d8;
  --accent-color: #cea87b;

  --button-border: #6d5f7d;
  --button-background: #6d5f7d;
  --button-text: #ffffff;
  --button-hover-border: #5c3a9f;
  --button-hover-background: #5b4e69;

  --card-hover-border: #5c3a9f;
  --image-background: #1d172a;

  --delete-border: #6d5f7d;
  --delete-background: #292431;
  --delete-text: #eae3d8;
  --delete-hover-border: #5c3a9f;
  --delete-hover-background: #5b4e69;
  --destructive-button-background: #d92d20;
  --destructive-button-border: #f04438;
  --destructive-button-hover: #b42318;
  --destructive-button-text: #ffffff;

  --theme-toggle-color: #cea87b;
  --dice-icon-color: #64b5f6;
}

html,
body,
#app,
.v-application,
.v-application__wrap {
  min-height: 100%;
}

html,
body,
#app,
.v-application,
.v-application__wrap,
.v-main {
  background: var(--page-background) !important;
  color: var(--text-color);
}

html,
body,
#app,
.v-application,
.v-application__wrap,
.v-main,
.app-header,
.home-page,
.character-card,
.character-card__image,
.character-card__title,
.app-header__title,
.app-header__icon,
.home-page__title,
.home-page__subtitle,
.character-card__open-button,
.character-card__delete-button,
.theme-toggle {
  transition:
    background-color 0.3s ease-out,
    color 0.3s ease-out,
    border-color 0.3s ease-out;
}

.app-header {
  background: var(--page-surface);
  border-bottom: 1px solid var(--border-color);
  color: var(--text-color);
}

.app-header__content {
  max-width: 1680px;
  padding-inline: 16px;
}

.app-header__icon {
  color: var(--dice-icon-color);
}

.app-header__home-link {
  display: inline-flex;
  align-items: center;
  color: inherit;
  text-decoration: none;
}

.app-header__title {
  color: var(--heading-color);
  letter-spacing: 0.01em;
  transition: filter 0.2s ease-out;
}

.app-header__home-link:hover .app-header__title,
.app-header__home-link:focus-visible .app-header__title {
  filter: drop-shadow(0 0 3px color-mix(in srgb, var(--accent-color) 65%, transparent))
    drop-shadow(0 0 8px color-mix(in srgb, var(--accent-color) 35%, transparent));
}

.app-header__create-button,
.home-page__create-button {
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid var(--button-border);
  border-radius: 8px;
  background: var(--button-background) !important;
  color: var(--button-text) !important;
  font-weight: 600;
  letter-spacing: 0.017857em;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.app-header__create-button:hover,
.home-page__create-button:hover {
  border-color: var(--button-hover-border);
  background: var(--button-hover-background) !important;
}

.home-page {
  max-width: 1680px;
  color: var(--text-color);
}

.home-page__title {
  color: var(--heading-color);
}

.home-page__subtitle {
  color: var(--text-muted) !important;
}

.character-grid {
  row-gap: 16px;
}

.character-card {
  overflow: hidden;
  border: 1px solid var(--border-color) !important;
  border-radius: 12px !important;
  background: var(--page-surface);
  color: var(--text-color);
  transition:
    border-color 0.15s ease,
    transform 0.15s ease;
}

.character-card:hover {
  border-color: var(--card-hover-border) !important;
  transform: translateY(-2px);
}

.character-card__image {
  background: var(--image-background);
}

.character-card__title {
  color: var(--heading-color);
  overflow-wrap: anywhere;
}

.character-card__actions {
  gap: 12px;
}

.character-card__open-button {
  flex: 1 1 auto;
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid var(--button-border);
  border-radius: 8px;
  background: var(--button-background) !important;
  color: var(--button-text) !important;
  font-weight: 600;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.character-card__open-button:hover {
  border-color: var(--button-hover-border);
  background: var(--button-hover-background) !important;
}

.destructive-action-button {
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid var(--destructive-button-border) !important;
  border-radius: 8px;
  background: var(--destructive-button-background) !important;
  color: var(--destructive-button-text) !important;
  font-weight: 600;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.destructive-action-button:hover:not(:disabled) {
  border-color: var(--destructive-button-hover) !important;
  background: var(--destructive-button-hover) !important;
}

.destructive-action-button:focus-visible {
  outline: 2px solid var(--destructive-button-background);
  outline-offset: 3px;
}

.character-card__delete-button {
  border: 1px solid var(--delete-border);
  border-radius: 8px;
  max-height: 40px;
  max-width: 40px;
  background: var(--delete-background);
  color: var(--delete-text);
}

.character-card__delete-button:hover {
  border-color: var(--delete-hover-border);
  background: var(--delete-hover-background);
}

.theme-toggle {
  flex: 0 0 auto;
  color: var(--theme-toggle-color);
}

.app-header__mobile-action {
  display: none;
}

@media (max-width: 700px) {
  .app-header__content {
    padding-inline: 0;
  }

  .app-header__icon {
    width: 28px;
    height: 28px;
    margin-inline-end: 8px !important;
  }

  .app-header__title {
    font-size: 0.875rem;
    white-space: nowrap;
  }

  .app-header__create-button {
    width: 40px;
    min-width: 40px;
    height: 40px;
    padding: 0;
    margin-inline: 0 !important;
  }

  .app-header__mobile-list-action {
    margin-inline-end: 8px !important;
  }

  .app-header__mobile-action {
    display: inline-flex;
  }

  .app-header__desktop-action {
    display: none;
  }

  .theme-toggle {
    width: 40px;
    min-width: 40px;
    height: 40px;
    padding: 0;
    margin-inline-start: 4px !important;
  }
}

@media (max-width: 360px) {
  .app-header__icon {
    width: 24px;
    height: 24px;
    margin-inline-end: 6px !important;
  }

  .app-header__title {
    font-size: 0.8125rem;
  }
}
</style>
