<template>
  <section class="text-center py-16">
    <v-icon icon="mdi-map-marker-question-outline" size="64" class="not-found__icon mb-4" />
    <p class="text-overline text-medium-emphasis mb-2">ОШИБКА 404</p>
    <h1 class="text-h4 font-weight-bold mb-3">Страница не найдена</h1>
    <p class="text-body-1 text-medium-emphasis mb-6">
      Похоже, такой страницы нет или ссылка устарела.
    </p>
    <v-btn
      :to="{ name: 'home' }"
      prepend-icon="mdi-home"
      variant="tonal"
      class="character-card__open-button"
    >
      На главную
    </v-btn>
  </section>
</template>

<style scoped>
.not-found__icon {
  color: var(--delete-text);
}
</style>
