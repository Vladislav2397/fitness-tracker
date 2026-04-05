<script setup lang="ts">
import type { Workout } from '@/entities/workout'
import AppButton from '@/shared/ui/AppButton.vue'

defineProps<{
  items: Workout[]
}>()

const emit = defineEmits<{
  start: [id: string]
  remove: [id: string]
}>()
</script>

<template>
  <section class="section">
    <h2 class="title">Мои тренировки</h2>
    <p v-if="items.length === 0" class="empty">Пока нет записей. Добавьте упражнение выше.</p>
    <ul v-else class="list">
      <li v-for="w in items" :key="w.id" class="card">
        <div class="info">
          <span class="name">{{ w.name }}</span>
          <span class="meta">{{ w.sets }}×{{ w.reps }}</span>
        </div>
        <div class="actions">
          <AppButton variant="primary" class="btn-sm" @click="emit('start', w.id)">Старт</AppButton>
          <AppButton variant="ghost" class="btn-sm" @click="emit('remove', w.id)">Удалить</AppButton>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.section {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.title {
  margin: 0;
  font-size: 1.05rem;
  color: var(--color-text-muted);
}

.empty {
  margin: 0;
  padding: 1rem;
  color: var(--color-text-muted);
  background: var(--color-surface);
  border-radius: var(--radius);
  border: 1px dashed var(--color-surface-elevated);
}

.list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  background: var(--color-surface);
  border-radius: var(--radius);
  border: 1px solid var(--color-surface-elevated);
}

.info {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.name {
  font-weight: 700;
  font-size: 1.05rem;
}

.meta {
  font-size: 0.9rem;
  color: var(--color-text-muted);
}

.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.btn-sm {
  min-height: 44px;
  padding: 0.5rem 0.65rem;
  font-size: 0.9rem;
}
</style>
