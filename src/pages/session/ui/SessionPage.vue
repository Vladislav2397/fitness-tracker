<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loadSoundEnabled, saveSoundEnabled } from '@/shared/lib/sound-prefs'
import { useWorkouts } from '@/shared/lib/use-workouts'
import SessionPlayerWidget from '@/widgets/session-player/ui/SessionPlayerWidget.vue'

const route = useRoute()
const router = useRouter()
const { getById } = useWorkouts()

const soundEnabled = ref(loadSoundEnabled())

watch(soundEnabled, (v) => {
  saveSoundEnabled(v)
})

const workout = computed(() => {
  const id = typeof route.params.id === 'string' ? route.params.id : ''
  if (!id) return undefined
  return getById(id)
})

watch(
  () => route.params.id,
  () => {
    const id = typeof route.params.id === 'string' ? route.params.id : ''
    if (!id || !getById(id)) {
      void router.replace({ name: 'home' })
    }
  },
  { immediate: true },
)
</script>

<template>
  <div class="page">
    <nav class="nav">
      <button type="button" class="back" @click="router.push({ name: 'home' })">← Назад</button>
    </nav>
    <SessionPlayerWidget v-if="workout" :workout="workout" v-model:sound-enabled="soundEnabled" />
  </div>
</template>

<style scoped>
.page {
  min-height: 100dvh;
  padding: calc(var(--safe-top) + 0.5rem) calc(var(--safe-right) + 1rem) calc(var(--safe-bottom) + 1.25rem)
    calc(var(--safe-left) + 1rem);
}

.nav {
  margin-bottom: 0.5rem;
}

.back {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0.25rem 0;
  border: none;
  background: none;
  color: var(--color-accent);
  font-weight: 600;
  cursor: pointer;
}

.back:focus-visible {
  outline: 2px solid var(--color-accent-dim);
  outline-offset: 2px;
  border-radius: 4px;
}
</style>
